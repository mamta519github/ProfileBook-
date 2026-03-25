import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user';
import { PostService } from '../../../services/post';
import { AuthService } from '../../../services/auth.service';
import { ReportService } from '../../../services/report';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class Profile implements OnInit {
  user: any = null;
  posts: any[] = [];
  isOwnProfile = false;
  currentUserId = 0;
  reportReason = '';
  showReportForm = false;
  successMessage = '';
  errorMessage = '';
  selectedFile: File | null = null;

  constructor(
    private route: ActivatedRoute,
    private userService: UserService,
    private postService: PostService,
    private authService: AuthService,
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.currentUserId = this.authService.getUserId();
    this.route.params.subscribe(params => {
      const userId = parseInt(params['id']);
      this.isOwnProfile = userId === this.currentUserId;
      this.loadUser(userId);
      this.loadPosts(userId);
    });
  }

  loadUser(id: number) {
    this.userService.getUser(id).subscribe({
      next: (user) => { this.user = user; this.cdr.detectChanges(); },
      error: () => { this.errorMessage = 'User not found.'; this.cdr.detectChanges(); }
    });
  }

  loadPosts(id: number) {
    this.postService.getPostsByUser(id).subscribe({
      next: (posts) => { this.posts = posts; this.cdr.detectChanges(); },
      error: () => {}
    });
  }

  onFileSelected(event: any) { this.selectedFile = event.target.files[0]; }

  uploadProfilePicture() {
    if (!this.selectedFile) return;
    this.userService.uploadProfilePicture(this.currentUserId, this.selectedFile).subscribe({
      next: (res) => {
        this.successMessage = 'Profile picture updated!';
        this.user.profileImage = res.profileImage;
        localStorage.setItem('profileImage', res.profileImage);
        this.cdr.detectChanges();
      },
      error: () => { this.errorMessage = 'Upload failed.'; this.cdr.detectChanges(); }
    });
  }

  submitReport() {
    if (!this.reportReason.trim()) return;
    this.reportService.reportUser(this.user.userId, this.reportReason).subscribe({
      next: () => {
        this.successMessage = 'User reported successfully.';
        this.showReportForm = false;
        this.reportReason = '';
        this.cdr.detectChanges();
      },
      error: (err) => { this.errorMessage = err.error?.message || 'Report failed.'; this.cdr.detectChanges(); }
    });
  }

  getImageUrl(path: string) { return path ? `https://localhost:7185${path}` : null; }
}