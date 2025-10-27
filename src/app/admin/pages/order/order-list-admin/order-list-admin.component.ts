import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-list-admin.component.html',
  styleUrls: ['./order-list-admin.component.scss']
})
export class OrderListAdminComponent {
  orders = signal<Order[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(private readonly orderService: OrderService) {
    this.orders = this.orderService.orders;
    this.loading = this.orderService.loading;
    this.error = this.orderService.error;

    this.orderService.loadOrders();
  }

  deleteOrder(id: number): void {
    if (!confirm('Weet je zeker dat je deze bestelling wilt verwijderen?')) return;
    this.orderService.deleteOrder(id);
  }
}
