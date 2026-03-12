import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products implements OnInit {
  products: any[] = [];
  filtered: any[] = [];
  categories: any[] = [];

  keyword = '';
  selectedCategory = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  toast = '';

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts() {
    this.productService.getProducts().subscribe(data => {
      this.products = data;
      this.filtered = data;
      this.cdr.detectChanges();
    });
  }

  // Q9: Load danh sách category từ API
  loadCategories() {
    this.productService.getCategories().subscribe({
      next: (data) => {
        // Nếu API categories rỗng, tự build từ products (dùng field style)
        if (data && data.length > 0) {
          this.categories = data;
        } else {
          this.buildCategoriesFromProducts();
        }
        this.cdr.detectChanges();
      },
      error: () => this.buildCategoriesFromProducts()
    });
  }

  // Fallback: build categories từ field style của products
  buildCategoriesFromProducts() {
    const styles = [...new Set(this.products.map(p => p.style).filter(Boolean))];
    this.categories = styles.map(s => ({ name: s }));
    this.cdr.detectChanges();
  }

  // Q8 + Q9: Search theo keyword, category và price
  search() {
    const minP = this.minPrice !== null && this.minPrice !== undefined ? Number(this.minPrice) : undefined;
    const maxP = this.maxPrice !== null && this.maxPrice !== undefined ? Number(this.maxPrice) : undefined;

    this.productService.getProducts(minP, maxP).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.filtered = this.applyClientFilter(data, minP, maxP);
          this.cdr.detectChanges();
        });
      },
      error: () => {
        // API lỗi → filter hoàn toàn client-side
        this.ngZone.run(() => {
          this.filtered = this.applyClientFilter(this.products, minP, maxP);
          this.cdr.detectChanges();
        });
      }
    });
  }

  private applyClientFilter(data: any[], minP?: number, maxP?: number): any[] {
    const kw  = this.keyword.trim().toLowerCase();
    const cat = this.selectedCategory.trim().toLowerCase();

    return data.filter(p => {
      const price = Number(p.price);

      const matchKeyword = !kw ||
        p.fashion_subject?.toLowerCase().includes(kw) ||
        p.style?.toLowerCase().includes(kw);

      const matchCategory = !cat ||
        p.style?.toLowerCase() === cat;

      // Price filter — client-side đảm bảo luôn đúng
      const matchMin = minP === undefined || price >= minP;
      const matchMax = maxP === undefined || price <= maxP;

      return matchKeyword && matchCategory && matchMin && matchMax;
    });
  }

  searchByPrice() { this.search(); }

  clearSearch() {
    this.keyword = '';
    this.selectedCategory = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.filtered = [...this.products];
    this.cdr.detectChanges();
  }

  addToOrder(product: any) {
    if (!this.auth.isLoggedIn()) {
      this.showToast('Please login to add items to order!');
      return;
    }
    this.orderService.addToOrder(product, 1);
    this.showToast((product.fashion_subject || product.name) + ' added to order!');
  }

  showToast(msg: string) {
    this.toast = msg;
    setTimeout(() => this.toast = '', 3000);
  }
}