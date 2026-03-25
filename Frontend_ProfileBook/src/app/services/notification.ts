import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getMyNotifications() {
    return this.http.get<any[]>(`${this.apiUrl}/notification`);
  }

  getUnreadCount() {
    return this.http.get<any>(`${this.apiUrl}/notification/unread-count`);
  }

  markRead(id: number) {
    return this.http.put<any>(`${this.apiUrl}/notification/${id}/read`, {});
  }

  markAllRead() {
    return this.http.put<any>(`${this.apiUrl}/notification/read-all`, {});
  }

  deleteNotification(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/notification/${id}`);
  }
}