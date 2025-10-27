import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';

@Component({
  selector: 'app-customer-order-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-list.component.html',
  styleUrls: ['./order-list.component.scss']
})
export class CustomerOrderListComponent {
  orders;
  loading;
  error;

  constructor(private readonly orderService: OrderService) {
    this.orders = this.orderService.orders;
    this.loading = this.orderService.loading;
    this.error = this.orderService.error;

    this.orderService.loadOrders();
  }

  deleteOrder(id: number): void {
    if (!confirm('Weet je zeker dat je deze bestelling wilt verwijderen?')) return;
    void this.orderService.deleteOrder(id);
  }
}
