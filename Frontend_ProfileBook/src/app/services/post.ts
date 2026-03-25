import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PostService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getApprovedPosts() {
    return this.http.get<any[]>(`${this.apiUrl}/post`);
  }

  getAllPosts() {
    return this.http.get<any[]>(`${this.apiUrl}/post/all`);
  }

  getPendingPosts() {
    return this.http.get<any[]>(`${this.apiUrl}/post/pending`);
  }

  getPostsByUser(userId: number) {
    return this.http.get<any[]>(`${this.apiUrl}/post/user/${userId}`);
  }

  createPost(content: string, file?: File) {
    const formData = new FormData();
    formData.append('content', content);
    if (file) formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/post`, formData);
  }

  approvePost(id: number) {
    return this.http.put<any>(`${this.apiUrl}/post/${id}/approve`, {});
  }

  rejectPost(id: number) {
    return this.http.put<any>(`${this.apiUrl}/post/${id}/reject`, {});
  }

  deletePost(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/post/${id}`);
  }

  likePost(id: number) {
    return this.http.post<any>(`${this.apiUrl}/post/${id}/like`, {});
  }

  addComment(id: number, commentText: string) {
    return this.http.post<any>(`${this.apiUrl}/post/${id}/comment`, { commentText });
  }

  deleteComment(commentId: number) {
    return this.http.delete<any>(`${this.apiUrl}/post/comment/${commentId}`);
  }
}