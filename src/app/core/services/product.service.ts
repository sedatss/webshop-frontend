import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product.model';
import {environment} from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiUrl = `${environment.apiUrl}/products`;

  products = signal<Product[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  count = computed(() => this.products().length);

  constructor(private readonly http: HttpClient) {}

  async loadProducts(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Product[]>(this.apiUrl));
      this.products.set(data);
    } catch (err) {
      this.error.set('Failed picking up products');
    } finally {
      this.loading.set(false);
    }
  }

  getProductById(id: number): Product | undefined {
    return this.products().find(p => p.productId === id);
  }

  async addProduct(product: Partial<Product>): Promise<void> {
    try {
      const created = await firstValueFrom(this.http.post<Product>(this.apiUrl, product));
      this.products.update(list => [...list, created]);
    } catch (err) {
      this.error.set('Failed adding products');
    }
  }

  async updateProduct(product: Product): Promise<void> {
    try {
      const updated = await firstValueFrom(
        this.http.put<Product>(`${this.apiUrl}/${product.productId}`, product)
      );
      this.products.update(list =>
        list.map(p => (p.productId === updated.productId ? updated : p))
      );
    } catch (err) {

      this.error.set('Failed editing product');
    }
  }

  async deleteProduct(id: number): Promise<void> {
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
      this.products.update(list => list.filter(p => p.productId !== id));
    } catch (err) {
      this.error.set('Failed deleting product');
    }
  }

  async fetchProductById(id: number): Promise<Product | undefined> {
    try {
      const product = await firstValueFrom(this.http.get<Product>(`${this.apiUrl}/${id}`));

      if (!this.products().some(p => p.productId === product.productId)) {
        this.products.update(list => [...list, product]);
      }
      return product;
    } catch (err) {
      this.error.set('Failed fetching product');
      return undefined;
    }
  }
}
