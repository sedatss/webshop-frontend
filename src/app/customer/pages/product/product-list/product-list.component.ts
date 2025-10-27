import { Component, signal, computed } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../../../core/services/cart.service';
import { ProductService } from '../../../../core/services/product.service';
import { CategoryService } from '../../../../core/services/category.service';
import { Product } from '../../../../core/models/product.model';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, NgOptimizedImage],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss'],
})
export class ProductListComponent {
  products;
  loading;
  error;

  categories;
  catLoading;
  catError;

  cartItems;

  selectedCategory = signal<'ALL' | number>('ALL');

  filteredProducts = computed(() => {
    const cat = this.selectedCategory();
    const products = this.products();

    if (cat === 'ALL') return products;
    return products.filter(p => p.category?.categoryId === cat);
  });


  protected readonly environment = environment;

  constructor(
    private readonly productService: ProductService,
    private readonly categoryService: CategoryService,
    private readonly cartService: CartService
  ) {
    this.products   = this.productService.products;
    this.loading    = this.productService.loading;
    this.error      = this.productService.error;

    this.categories = this.categoryService.categories;
    this.catLoading = this.categoryService.loading;
    this.catError   = this.categoryService.error;

    this.cartItems  = this.cartService.items;


  }

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.productService.loadProducts(),
      this.categoryService.loadCategories(),
    ]);
  }

  selectCategory(catValue: string): void {
    if (catValue === 'ALL') this.selectedCategory.set('ALL');
    else this.selectedCategory.set(Number(catValue));
  }

  isInCart(productId: number): boolean {
    return this.cartItems().some(i => i.product.productId === productId);
  }

  addToCart(product: Product): void {
    if (!this.isInCart(product.productId)) {
      this.cartService.addToCart(product);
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
