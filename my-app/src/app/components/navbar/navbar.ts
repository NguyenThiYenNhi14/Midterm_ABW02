import { Component, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar implements OnDestroy {
  orderDropdownOpen = false;
  orderCount = 0;

  private closeTimer: any = null;
  private orderSub: Subscription;

  constructor(
    public auth: AuthService,
    private router: Router,
    private orderService: OrderService
  ) {
    this.orderSub = this.orderService.getOrder().subscribe(items => {
      this.orderCount = items.reduce((sum, i) => sum + i.quantity, 0);
    });
  }

  ngOnDestroy() {
    this.orderSub?.unsubscribe();
    if (this.closeTimer) clearTimeout(this.closeTimer);
  }

  toggleOrderDropdown() {
    if (this.closeTimer) clearTimeout(this.closeTimer);
    this.orderDropdownOpen = true;
  }

  closeDropdown() {
    this.closeTimer = setTimeout(() => {
      this.orderDropdownOpen = false;
    }, 250);
  }

  keepOpen() {
    if (this.closeTimer) clearTimeout(this.closeTimer);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}