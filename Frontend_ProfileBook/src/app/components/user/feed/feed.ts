import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PostService } from '../../../services/post';
import { AuthService } from '../../../services/auth.service';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Navbar],
  templateUrl: './feed.html',
  styleUrl: './feed.scss'
})
export class Feed implements OnInit {
  posts: any[] = [];
  loading = false;
  commentText: { [postId: number]: string } = {};
  showComments: { [postId: number]: boolean } = {};
  currentUserId = 0;

  constructor(
    private postService: PostService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.currentUserId = this.authService.getUserId();
    this.loadPosts();
  }

  loadPosts() {
    this.loading = true;
    this.postService.getApprovedPosts().subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  likePost(postId: number) {
    this.postService.likePost(postId).subscribe({
      next: (res) => {
        const post = this.posts.find(p => p.postId === postId);
        if (post) {
          post.likeCount += res.liked ? 1 : -1;
        }
      }
    });
  }

  toggleComments(postId: number) {
    this.showComments[postId] = !this.showComments[postId];
  }

  submitComment(postId: number) {
    const text = this.commentText[postId];
    if (!text?.trim()) return;
    this.postService.addComment(postId, text).subscribe({
      next: () => {
        this.commentText[postId] = '';
        this.loadPosts();
      }
    });
  }

  deleteComment(commentId: number) {
    this.postService.deleteComment(commentId).subscribe({
      next: () => this.loadPosts()
    });
  }

  getImageUrl(path: string) {
    if (!path) return null;
    return `https://localhost:7185${path}`;
  }
}