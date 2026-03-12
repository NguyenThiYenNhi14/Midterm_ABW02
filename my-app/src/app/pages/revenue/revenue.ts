import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RevenueService } from '../../services/revenue';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './revenue.html',
  styleUrl: './revenue.css'
})
export class Revenue implements OnInit {
  revenueData: any[] = [];
  allMonths: any[] = [];  // 12 tháng đầy đủ cho chart
  selectedYear: number = new Date().getFullYear();
  years: number[] = [];
  totalRevenue = 0;
  avgRevenue = 0;
  loading = false;
  isEmployee = false;

  private cache = new Map<number, any[]>();

  monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  constructor(
    private revenueService: RevenueService,
    private auth: AuthService
  ) {}

  ngOnInit() {
    this.isEmployee = this.auth.isLoggedIn() && this.auth.isEmployee();

    const currentYear = new Date().getFullYear();
    for (let y = 2023; y <= currentYear; y++) this.years.push(y);
    this.selectedYear = currentYear;

    if (this.isEmployee) this.loadRevenue();
  }

  loadRevenue() {
    // ✅ Nếu đã có cache thì dùng luôn, không gọi API
    if (this.cache.has(this.selectedYear)) {
      this.processData(this.cache.get(this.selectedYear)!);
      return;
    }

    this.loading = true;
    this.revenueService.getRevenue(this.selectedYear).subscribe({
      next: (data) => {
        this.cache.set(this.selectedYear, data); // lưu cache
        this.processData(data);
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  // ✅ Tách xử lý data ra riêng để dùng cho cả cache lẫn API
  private processData(data: any[]) {
    this.revenueData = data;
    this.totalRevenue = data.reduce((sum, d) => sum + d.total, 0);
    this.avgRevenue = data.length ? this.totalRevenue / data.length : 0;
    this.buildAllMonths(data);
  }

  buildAllMonths(data: any[]) {
    this.allMonths = this.monthNames.map((name, i) => {
      const found = data.find(d => d._id.month === i + 1);
      return { month: name, total: found ? found.total : 0 };
    });
  }

  getMonthName(month: number) { return this.monthNames[month - 1]; }

  getMaxRevenue() {
    return Math.max(...this.allMonths.map(d => d.total), 1);
  }

  getBarHeight(total: number) {
    return Math.max((total / this.getMaxRevenue()) * 160, total > 0 ? 4 : 0);
  }

  getShare(total: number) {
    return this.totalRevenue > 0 ? (total / this.totalRevenue) * 100 : 0;
  }
}