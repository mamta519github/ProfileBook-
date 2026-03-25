import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user';
import { PostService } from '../../../services/post';
import { ReportService } from '../../../services/report';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  totalUsers = 0;
  pendingPosts = 0;
  totalReports = 0;

  constructor(
    private userService: UserService,
    private postService: PostService,
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.userService.getAllUsers().subscribe({
      next: (u) => {
        this.totalUsers = u.length;
        this.cdr.detectChanges();
      }
    });
    this.postService.getPendingPosts().subscribe({
      next: (p) => {
        this.pendingPosts = p.length;
        this.cdr.detectChanges();
      }
    });
    this.reportService.getAllReports().subscribe({
      next: (r) => {
        this.totalReports = r.length;
        this.cdr.detectChanges();
      }
    });
  }
}
