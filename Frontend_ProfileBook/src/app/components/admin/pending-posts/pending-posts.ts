import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../../services/post';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-pending-posts',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './pending-posts.html',
  styleUrl: './pending-posts.scss'
})
export class PendingPosts implements OnInit {
  posts: any[] = [];
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private postService: PostService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadPosts();
  }

  loadPosts() {
    this.loading = true;
    this.cdr.detectChanges();
    this.postService.getPendingPosts().subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Failed to load posts.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  approvePost(id: number) {
    this.postService.approvePost(id).subscribe({
      next: () => {
        this.successMessage = 'Post approved!';
        this.errorMessage = '';
        this.loadPosts();
      },
      error: (err) => {
        this.errorMessage = 'Failed to approve post.';
        this.cdr.detectChanges();
      }
    });
  }

  rejectPost(id: number) {
    this.postService.rejectPost(id).subscribe({
      next: () => {
        this.successMessage = 'Post rejected.';
        this.errorMessage = '';
        this.loadPosts();
      },
      error: (err) => {
        this.errorMessage = 'Failed to reject post.';
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(path: string) {
    if (!path) return null;
    return `https://localhost:7185${path}`;
  }
}