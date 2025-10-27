import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Order } from '../../../../core/models/order.model';
import { OrderService } from '../../../../core/services/order.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent {
  order = signal<Order | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly orderService: OrderService
  ) {
    void this.loadOrder();
  }

  private async loadOrder(): Promise<void> {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : null;

    if (!id) {
      this.error.set('Ongeldig order ID.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await this.orderService.fetchOrderById(id);
      this.order.set(data);
    } catch (err) {
      console.error('Fout bij ophalen van bestelling:', err);
      this.error.set('Kon bestelling niet laden.');
    } finally {
      this.loading.set(false);
    }
  }
}
