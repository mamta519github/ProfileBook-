import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PostService } from '../../../services/post';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-all-posts',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './all-posts.html',
  styleUrl: './all-posts.scss'
})
export class AllPosts implements OnInit {
  posts: any[] = [];
  loading = false;
  successMessage = '';

  constructor(private postService: PostService) {}

  ngOnInit() {
    this.loadPosts();
  }

  loadPosts() {
    this.loading = true;
    this.postService.getAllPosts().subscribe({
      next: (posts) => {
        this.posts = posts;
        this.loading = false;
      }
    });
  }

  deletePost(id: number) {
    if (!confirm('Delete this post?')) return;
    this.postService.deletePost(id).subscribe({
      next: () => {
        this.successMessage = 'Post deleted.';
        this.loadPosts();
      }
    });
  }

  getImageUrl(path: string) {
    if (!path) return null;
    return `https://localhost:7185${path}`;
  }
}