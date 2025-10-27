import { Injectable, signal, computed, effect } from '@angular/core';
import { CartItem } from '../models/cart-item.model';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'cart_items';

  items = signal<CartItem[]>(this.loadFromStorage());

  total = computed(() =>
    this.items().reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    )
  );

  constructor() {
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items()));
    });
  }

  addToCart(product: Product): void {
    this.items.update((items) => {
      const existing = items.find((i) => i.product.productId === product.productId);
      if (existing) {
        return items.map((i) =>
          i.product.productId === product.productId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      } else {
        return [...items, { product, quantity: 1 }];
      }
    });
  }

  removeFromCart(productId: number): void {
    this.items.update((items) =>
      items.filter((i) => i.product.productId !== productId)
    );
  }

  clearCart(): void {
    this.items.set([]);
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity < 1) return; // voorkom 0 of negatief

    this.items.update((items) =>
      items.map((i) =>
        i.product.productId === productId ? { ...i, quantity } : i
      )
    );
  }

  isInCart(productId: number): boolean {
    return this.items().some((i) => i.product.productId === productId);
  }

  private loadFromStorage(): CartItem[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }
}
