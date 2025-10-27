import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import {Category} from '../models/category.model';


@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly apiUrl = `${environment.apiUrl}/categories`;

  categories = signal<Category[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private readonly http: HttpClient) {}

  async loadCategories(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const result = await firstValueFrom(
        this.http.get<Category[]>(this.apiUrl)
      );
      this.categories.set(result);
    } catch (err) {
      this.error.set('Error while loading categories');
    } finally {
      this.loading.set(false);
    }
  }

  async addCategory(name: string): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const newCategory = await firstValueFrom(
        this.http.post<Category>(this.apiUrl, { name })
      );
      this.categories.update(list => [...list, newCategory]);
    } catch (err) {
      this.error.set('Failed to add category');
    } finally {
      this.loading.set(false);
    }
  }

  async deleteCategory(categoryId: number): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/${categoryId}`));
      this.categories.update(list => list.filter(c => c.categoryId !== categoryId));
    } catch (err) {
      this.error.set('Failed to delete category');
    } finally {
      this.loading.set(false);
    }
  }
}
