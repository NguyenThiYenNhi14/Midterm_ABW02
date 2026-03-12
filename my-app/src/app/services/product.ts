import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = 'http://localhost:3000/api';

  constructor(private http: HttpClient, private auth: AuthService) {}

  getHeaders() {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.getToken()}` });
  }

  getProducts(minPrice?: number, maxPrice?: number) {
    let url = `${this.api}/products`;
    const params: string[] = [];
    if (minPrice !== undefined) params.push(`minPrice=${minPrice}`);
    if (maxPrice !== undefined) params.push(`maxPrice=${maxPrice}`);
    if (params.length) url += '?' + params.join('&');
    return this.http.get<any[]>(url);
  }

  getCategories() {
    return this.http.get<any[]>(`${this.api}/categories`);
  }
}