import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CartService } from './cart.service';
import {environment} from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  token = signal<string | null>(localStorage.getItem('token'));
  role = signal<string | null>(localStorage.getItem('role'));
  username = signal<string | null>(localStorage.getItem('username'));

  constructor(
    private http: HttpClient,
    private router: Router,
    private cartService: CartService
  ) {}

  authHeader() {
    const token = this.token();
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }

  async login(username: string, password: string, redirectTo: string = '/'): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; role: string; username: string }>(
          `${this.apiUrl}/login`,
          { username, password },
          { headers: { 'Content-Type': 'application/json' } }
        )
      );

      this.storeUserSession(res);

      this.token.set(res.token);
      this.role.set(res.role);
      this.username.set(res.username);

      await this.router.navigate([redirectTo]);
    } catch (err: any) {
      console.error('Login mislukt:', err);
      const status = err?.status ?? 0;
      if (status === 401) throw new Error('Invalid username or password.');
      else throw new Error('Server error while logging in.');
    }
  }

  async register(username: string, password: string): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ token: string; role: string; username: string }>(
          `${this.apiUrl}/register`,
          { username, password },
          { headers: { 'Content-Type': 'application/json' } }
        )
      );

      this.storeUserSession(res);

      this.token.set(res.token);
      this.role.set(res.role);
      this.username.set(res.username);

      await this.router.navigate(['/']);
    } catch (err: any) {
      throw new Error(err?.error?.error || 'registration failed.');
    }
  }

  logout(reason?: 'expired' | 'manual'): void {
    localStorage.clear();
    this.token.set(null);
    this.role.set(null);
    this.username.set(null);
    this.cartService.clearCart();

    if (reason === 'expired') {
      void this.router.navigate(['/login'], { queryParams: { expired: 'true' } });
    } else {
      void this.router.navigate(['/login']);
    }
  }


  isLoggedIn(): boolean {
    return !!this.token();
  }

  private storeUserSession(res: { token: string; role: string; username: string }): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('role', res.role);
    localStorage.setItem('username', res.username);

    this.token.set(res.token);
    this.role.set(res.role);
    this.username.set(res.username);
  }
}
