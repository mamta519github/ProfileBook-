import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAllUsers() {
    return this.http.get<any[]>(`${this.apiUrl}/user`);
  }

  getUser(id: number) {
    return this.http.get<any>(`${this.apiUrl}/user/${id}`);
  }

  updateUser(id: number, data: any) {
    return this.http.put<any>(`${this.apiUrl}/user/${id}`, data);
  }

  deleteUser(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/user/${id}`);
  }

  banUser(id: number) {
    return this.http.put<any>(`${this.apiUrl}/user/${id}/ban`, {});
  }

  unbanUser(id: number) {
    return this.http.put<any>(`${this.apiUrl}/user/${id}/unban`, {});
  }

  searchUsers(query: string) {
    return this.http.get<any[]>(`${this.apiUrl}/user/search?query=${query}`);
  }

  uploadProfilePicture(userId: number, file: File) {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/user/upload-profile-picture`, formData);
  }

  adminCreateUser(data: any) {
    return this.http.post<any>(`${this.apiUrl}/user/admin/create`, data);
  }
}