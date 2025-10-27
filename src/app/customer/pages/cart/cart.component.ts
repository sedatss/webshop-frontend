import { Component, Signal, WritableSignal, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartItem } from '../../../core/models/cart-item.model';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { AuthService } from '../../../core/services/auth.service';
import {Router, RouterLink} from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent {
  items!: WritableSignal<CartItem[]>;
  total!: Signal<number>;
  loading = signal(false);
  message = signal<string | null>(null);

  constructor(
    private readonly cartService: CartService,
    private readonly orderService: OrderService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.items = this.cartService.items;
    this.total = this.cartService.total;

  }

  updateQuantity(productId: number, newQuantity: number): void {
    this.cartService.updateQuantity(productId, newQuantity);
  }

  remove(productId: number): void {
    this.cartService.removeFromCart(productId);
  }

  clear(): void {
    this.cartService.clearCart();
  }

  async placeOrder(): Promise<void> {
    if (this.items().length === 0) {
      this.message.set('Je winkelmand is leeg.');
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.message.set('Log in om je bestelling te plaatsen.');
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1500);
      return;
    }

    const order = {
      total: this.total(),
      items: this.items().map((item) => ({
        product: { productId: item.product.productId },
        quantity: item.quantity,
        price: item.product.price
      }))
    };

    this.loading.set(true);
    this.message.set(null);

    try {
      await this.orderService.placeOrder(order);
      this.message.set('Bestelling succesvol geplaatst!');
      this.cartService.clearCart();
      setTimeout(() => this.message.set(null), 4000);
    } catch (err) {
      console.error('Fout bij plaatsen bestelling:', err);
      this.message.set('Er is iets misgegaan bij het plaatsen van je bestelling.');
      setTimeout(() => this.message.set(null), 4000);
    } finally {
      this.loading.set(false);
    }
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
}
