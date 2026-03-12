import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class RevenueService {
  private api = 'http://localhost:3000/api';

  constructor(private http: HttpClient, private auth: AuthService) {}

  getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getRevenue(year?: number) {
    let url = `${this.api}/revenue`;
    if (year) url += `?year=${year}`;
    return this.http.get<any[]>(url, { headers: this.getHeaders() });
  }

  getVipCustomers(top: number = 5) {
    return this.http.get<any[]>(`${this.api}/vip-customers?top=${top}`, { headers: this.getHeaders() });
  }
}