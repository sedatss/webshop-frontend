import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../core/models/product.model';

@Component({
  selector: 'app-product-list-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-list-admin.component.html',
  styleUrls: ['./product-list-admin.component.scss']
})
export class ProductListAdminComponent {
  products = signal<Product[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  sortBy = signal<'id' | 'name' | 'price' | 'stock' | 'category'>('id');
  sortDirection = signal<'asc' | 'desc'>('asc');

  sortedProducts = computed(() => {
    const list = [...this.products()];
    const dir = this.sortDirection() === 'asc' ? 1 : -1;

    return list.sort((a, b) => {
      switch (this.sortBy()) {
        case 'name':
          return a.name.localeCompare(b.name) * dir;
        case 'price':
          return (a.price - b.price) * dir;
        case 'stock':
          return (a.stockAmount - b.stockAmount) * dir;
        case 'category':
          const catA = a.category?.name ?? '';
          const catB = b.category?.name ?? '';
          return catA.localeCompare(catB) * dir;
        default:
          return (a.productId - b.productId) * dir;
      }
    });
  });

  constructor(private readonly productService: ProductService) {
    this.products = this.productService.products;
    this.loading = this.productService.loading;
    this.error = this.productService.error;

    void this.productService.loadProducts();
  }

  toggleSort(column: 'id' | 'name' | 'price' | 'stock' | 'category'): void {
    if (this.sortBy() === column) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortBy.set(column);
      this.sortDirection.set('asc');
    }
  }

  deleteProduct(id: number): void {
    if (!confirm('Weet je zeker dat je dit product wilt verwijderen?')) return;
    void this.productService.deleteProduct(id);
  }
}
