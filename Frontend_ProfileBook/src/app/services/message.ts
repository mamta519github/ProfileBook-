import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getMyMessages() {
    return this.http.get<any[]>(`${this.apiUrl}/message`);
  }

  getConversation(otherUserId: number) {
    return this.http.get<any[]>(`${this.apiUrl}/message/conversation/${otherUserId}`);
  }

  sendMessage(receiverId: number, messageContent: string) {
    return this.http.post<any>(`${this.apiUrl}/message`, { receiverId, messageContent });
  }

  deleteMessage(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/message/${id}`);
  }

  getAllMessages() {
    return this.http.get<any[]>(`${this.apiUrl}/message/admin/all`);
  }
}