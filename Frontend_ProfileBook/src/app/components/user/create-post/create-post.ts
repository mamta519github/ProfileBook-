import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../../services/post';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './create-post.html',
  styleUrl: './create-post.scss'
})
export class CreatePost {
  content = '';
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  loading = false;
  successMessage = '';
  errorMessage = '';

  constructor(private postService: PostService, private router: Router) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.previewUrl = e.target.result;
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    this.errorMessage = '';
    this.successMessage = '';
    if (!this.content.trim()) {
      this.errorMessage = 'Post content is required.';
      return;
    }
    this.loading = true;
    this.postService.createPost(this.content, this.selectedFile || undefined).subscribe({
      next: () => {
        this.successMessage = 'Post submitted for approval!';
        this.content = '';
        this.selectedFile = null;
        this.previewUrl = null;
        this.loading = false;
        setTimeout(() => this.router.navigate(['/feed']), 2000);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to create post.';
        this.loading = false;
      }
    });
  }
}