import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../../services/report';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './reports.html',
  styleUrl: './reports.scss'
})
export class Reports implements OnInit {
  reports: any[] = [];
  loading = false;
  successMessage = '';

  constructor(private reportService: ReportService) {}

  ngOnInit() {
    this.loadReports();
  }

  loadReports() {
    this.loading = true;
    this.reportService.getAllReports().subscribe({
      next: (reports) => {
        this.reports = reports;
        this.loading = false;
      }
    });
  }

  resolveReport(id: number, banUser: boolean) {
    this.reportService.resolveReport(id, 'Resolved', banUser).subscribe({
      next: () => {
        this.successMessage = banUser
          ? 'Report resolved and user banned.'
          : 'Report resolved.';
        this.loadReports();
      }
    });
  }

  deleteReport(id: number) {
    this.reportService.deleteReport(id).subscribe({
      next: () => {
        this.successMessage = 'Report deleted.';
        this.loadReports();
      }
    });
  }
}