import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { OrderService } from '../../../../core/services/order.service';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-admin-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-detail-admin.component.html',
  styleUrls: ['./order-detail-admin.component.scss']
})
export class OrderDetailAdminComponent {
  order = signal<Order | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly orderService: OrderService
  ) {
    this.init();
  }

  private async init(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;

    if (!id) {
      this.error.set('Invalid ID.');
      this.loading.set(false);
      return;
    }

    await this.loadOrder(id);
  }

  private async loadOrder(id: number): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const orderData = await this.orderService.fetchOrderById(id);
      this.order.set(orderData);
    } catch (err) {
      this.error.set('Error while loading order.');
    } finally {
      this.loading.set(false);
    }
  }
}
