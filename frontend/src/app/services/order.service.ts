import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/order.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = 'http://localhost:3000/api/orders';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  /** Get all orders */
  getOrders(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.getAuthHeaders() });
  }

  /** Get an order by ID */
  getOrder(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  /** Create a new order */
  createOrder(order: Order): Observable<any> {
    return this.http.post(this.apiUrl, order, {
      headers: this.getAuthHeaders(),
    });
  }

  /** Update an order */
  updateOrder(id: string, order: Order): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, order, {
      headers: this.getAuthHeaders(),
    });
  }

  /** Delete an order */
  deleteOrder(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }
}
