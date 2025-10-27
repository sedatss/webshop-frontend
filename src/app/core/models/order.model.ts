import {OrderItem} from './order-item.model';

export interface Order {
  orderId: number;
  user: {
    id: number;
    username: string;
    email?: string;
  };
  total: number;
  items: OrderItem[];
  orderDate?: string;
}
