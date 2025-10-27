import { Component, signal } from '@angular/core';
import {CommonModule, NgOptimizedImage} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../core/models/product.model';
import {environment} from '../../../../../environments/environment';
import {Category} from '../../../../core/models/category.model';
import {CategoryService} from '../../../../core/services/category.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgOptimizedImage],
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.scss']
})
export class ProductFormComponent {
  product = signal<Partial<Product>>({
    name: '',
    price: 0,
    description: '',
    stockAmount: 0,
    imageUrl: '',
    category: null
  });

  loading = signal(false);
  message = signal<string | null>(null);
  categories = signal<Category[]>([]);

  protected readonly environment = environment;

  constructor(
    private readonly productService: ProductService,
    private readonly categoryService: CategoryService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.categories = this.categoryService.categories;

    this.loadCategories();
    this.loadProductIfEditing();
  }

  compareCategory = (a: any, b: any): boolean => a && b && a.id === b.id;

  async loadCategories(): Promise<void> {
    await this.categoryService.loadCategories();
  }

  async loadProductIfEditing(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    const existing =
      this.productService.getProductById(id) ||
      (await this.productService.fetchProductById(id));

    if (existing) {
      this.product.set(existing);
    }
  }

  async saveProduct(): Promise<void> {
    this.loading.set(true);
    this.message.set(null);

    const img = this.product().imageUrl;

    if (img && !this.isExternalUrl(img) && !img.endsWith('.jpg') && !img.endsWith('.png')) {
      this.message.set('Ongeldige afbeelding-URL');
      return;
    }

    try {
      if (this.product().productId) {
        await this.productService.updateProduct(this.product() as Product);
        this.message.set('Product aangepast');
      } else {
        await this.productService.addProduct(this.product());
        this.message.set('Product toegevoegd');
      }

      setTimeout(() => this.router.navigate(['/admin/products']), 1000);

      this.product.set({
        name: '',
        price: 0,
        description: '',
        stockAmount: 0,
        imageUrl: '',
        category: null
      });
    } catch (err) {
      console.error(err);
      this.message.set('Fout bij opslaan product');
    } finally {
      this.loading.set(false);
    }
  }

  isExternalUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }



}
