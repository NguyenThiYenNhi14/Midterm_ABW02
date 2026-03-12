import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private api = 'http://localhost:3000/api';
  orderItems = new BehaviorSubject<any[]>([]);

  constructor(private http: HttpClient, private auth: AuthService) {}

  getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getOrder() { return this.orderItems.asObservable(); }

  addToOrder(product: any, quantity: number = 1) {
    const current = this.orderItems.value;
    const existing = current.find(i => i._id === product._id);
    if (existing) {
      existing.quantity += quantity;
      this.orderItems.next([...current]);
    } else {
      this.orderItems.next([...current, { ...product, quantity }]);
    }
  }

  updateQuantity(productId: string, quantity: number) {
    const current = this.orderItems.value.map(i =>
      i._id === productId ? { ...i, quantity } : i
    ).filter(i => i.quantity > 0);
    this.orderItems.next(current);
  }

  removeFromOrder(productId: string) {
    this.orderItems.next(this.orderItems.value.filter(i => i._id !== productId));
  }

  clearOrder() { this.orderItems.next([]); }

  getTotal() {
    return this.orderItems.value.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }

  checkout(customerId: string) {
    const items = this.orderItems.value;
    const totalAmount = this.getTotal();
    const headers = this.getHeaders();
    return new Promise(async (resolve, reject) => {
      try {
        const order: any = await this.http.post(`${this.api}/orders`,
          { customerId, totalAmount, status: 'paid' }, { headers }).toPromise();
        for (const item of items) {
          await this.http.post(`${this.api}/orderdetails`,
            { orderId: order._id, productId: item._id, quantity: item.quantity, price: item.price },
            { headers }).toPromise();
        }
        this.clearOrder();
        resolve(order);
      } catch (err) { reject(err); }
    });
  }
}