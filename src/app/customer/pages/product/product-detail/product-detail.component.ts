import { Component, signal, effect, WritableSignal } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { CartService } from '../../../../core/services/cart.service';
import { ProductService } from '../../../../core/services/product.service';
import { Product } from '../../../../core/models/product.model';
import { CartItem } from '../../../../core/models/cart-item.model';
import {environment} from '../../../../../environments/environment';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, NgOptimizedImage],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent {
  product = signal<Product | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  cartItems: WritableSignal<CartItem[]>;

  imageBaseUrl = environment.imageBaseUrl;

  protected readonly environment = environment;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly productService: ProductService,
    private readonly cartService: CartService
  ) {
    this.cartItems = this.cartService.items;

    effect(() => {
      void this.loadProduct();
    });
  }

  private async loadProduct(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.loading.set(true);
    this.error.set(null);

    const cached = this.productService.getProductById(id);
    if (cached) {
      this.product.set(cached);
      this.loading.set(false);
      return;
    }

    try {
      const fetched = await this.productService.fetchProductById(id);
      if (fetched) {
        this.product.set(fetched);
      } else {
        this.error.set('Product niet gevonden');
      }
    } catch (err) {
      console.error('Fout bij ophalen product:', err);
      this.error.set('Er ging iets mis bij het laden van het product.');
    } finally {
      this.loading.set(false);
    }
  }

  isInCart(productId?: number): boolean {
    return productId
      ? this.cartItems().some(i => i.product.productId === productId)
      : false;
  }

  addToCart(product: Product | null): void {
    if (product && !this.isInCart(product.productId)) {
      this.cartService.addToCart(product);
    }
  }

  isExternalUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:'; // alleen veilige https-URLs
    } catch {
      return false;
    }
  }


}
