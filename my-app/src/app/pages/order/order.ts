import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-order',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './order.html',
  styleUrl: './order.css'
})
export class Order implements OnInit {
  orderItems: any[] = [];
  total = 0;
  totalQty = 0;
  toast = '';
  toastType = 'success';

  isCheckingOut = false;
  showConfirm = false;
  orderSuccess = false;
  orderId = '';

  constructor(
    public orderService: OrderService,
    public auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.orderService.getOrder().subscribe(items => {
      this.orderItems = items;
      this.total = this.orderService.getTotal();
      this.totalQty = items.reduce((s, i) => s + i.quantity, 0);
      this.cdr.detectChanges();
    });
  }

  updateQty(productId: string, qty: number) {
    if (qty < 1) return;
    this.orderService.updateQuantity(productId, qty);
  }

  onQtyInput(productId: string, event: any) {
    const qty = parseInt(event.target.value, 10);
    if (isNaN(qty) || qty < 1) {
      event.target.value = 1;
      this.orderService.updateQuantity(productId, 1);
    } else {
      this.orderService.updateQuantity(productId, qty);
    }
  }

  remove(productId: string) {
    this.orderService.removeFromOrder(productId);
    this.showToast('Item removed from order', 'info');
  }

  clearAll() {
    if (this.orderItems.length === 0) return;
    this.orderService.clearOrder();
    this.showToast('Order cleared', 'info');
  }

  confirmCheckout() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    this.showConfirm = true;
  }

  async doCheckout() {
    this.showConfirm = false;
    this.isCheckingOut = true;
    try {
      const user = this.auth.getUser();
      const order: any = await this.orderService.checkout(user.id);
      this.orderId = order?._id || '—';
      this.orderSuccess = true;
      this.cdr.detectChanges();
    } catch {
      this.showToast('Checkout failed. Please try again.', 'error');
    } finally {
      this.isCheckingOut = false;
      this.cdr.detectChanges();
    }
  }

  showToast(msg: string, type: string = 'success') {
    this.toast = msg;
    this.toastType = type;
    setTimeout(() => { this.toast = ''; this.cdr.detectChanges(); }, 3000);
  }
}