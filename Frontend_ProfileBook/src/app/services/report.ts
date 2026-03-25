import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAllReports() {
    return this.http.get<any[]>(`${this.apiUrl}/report`);
  }

  reportUser(reportedUserId: number, reason: string) {
    return this.http.post<any>(`${this.apiUrl}/report`, { reportedUserId, reason });
  }

  resolveReport(id: number, action: string, banUser: boolean) {
    return this.http.put<any>(`${this.apiUrl}/report/${id}/resolve`, { action, banUser });
  }

  deleteReport(id: number) {
    return this.http.delete<any>(`${this.apiUrl}/report/${id}`);
  }
}