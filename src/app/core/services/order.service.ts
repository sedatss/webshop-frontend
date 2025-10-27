import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { Order } from '../models/order.model';
import {environment} from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiUrl = `${environment.apiUrl}/orders`;

  orders = signal<Order[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  async placeOrder(order: any): Promise<Order> {
    const options = this.auth.authHeader();
    return firstValueFrom(this.http.post<Order>(this.apiUrl, order, options));
  }

  loadOrders(): void {

    this.loading.set(true);
    this.error.set(null);

    const role = localStorage.getItem('role'); // <-- direct lezen!
    const url = role === 'ADMIN'
      ? this.apiUrl
      : `${this.apiUrl}/my`;

    const options = this.auth.authHeader();

    this.http.get<Order[]>(url, options).subscribe({
      next: (data) => {
        this.orders.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed picking up orders');
        this.loading.set(false);
      }
    });
  }

  async fetchOrderById(id: number): Promise<Order> {
    const options = this.auth.authHeader();
    return firstValueFrom(this.http.get<Order>(`${this.apiUrl}/${id}`, options));
  }

  async deleteOrder(id: number): Promise<void> {
    const options = this.auth.authHeader();
    await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`, options));
    this.orders.update((list) => list.filter((o) => o.orderId !== id));
  }

  async fetchOrdersByUser(userId: number): Promise<Order[]> {
    const options = this.auth.authHeader();
    return firstValueFrom(this.http.get<Order[]>(`${this.apiUrl}/user/${userId}`, options));
  }
}
