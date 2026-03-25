import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GroupService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getGroups() {
    return this.http.get<any[]>(`${this.apiUrl}/group`);
  }

  getGroup(id: number) {
    return this.http.get<any>(`${this.apiUrl}/group/${id}`);
  }

  createGroup(groupName: string) {
    return this.http.post<any>(`${this.apiUrl}/group`, { groupName });
  }

  updateGroup(id: number, groupName: string) {
    return this.http.put<any>(`${this.apiUrl}/group/${id}`, { groupName });
  }

  deleteGroup(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/group/${id}`);
  }

  addUser(groupId: number, userId: number) {
    return this.http.post<any>(`${this.apiUrl}/group/${groupId}/add-user/${userId}`, {});
  }

  removeUser(groupId: number, userId: number) {
    return this.http.delete<any>(`${this.apiUrl}/group/${groupId}/remove-user/${userId}`);
  }
}