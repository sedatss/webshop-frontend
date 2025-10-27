import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  cartCount = computed(() =>
    this.cartService.items().reduce((sum, i) => sum + i.quantity, 0)
  );

  constructor(
    private readonly cartService: CartService,
    private readonly authService: AuthService
  ) {}

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get role(): string | null {
    return this.authService.role();
  }

  logout(): void {
    this.authService.logout();
  }
}
