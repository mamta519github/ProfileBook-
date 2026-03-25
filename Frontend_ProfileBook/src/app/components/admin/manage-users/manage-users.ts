import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../services/user';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './manage-users.html',
  styleUrl: './manage-users.scss'
})
export class ManageUsers implements OnInit {
  users: any[] = [];
  successMessage = '';
  errorMessage = '';
  showCreateForm = false;

  newUser = {
    username: '',
    email: '',
    password: '',
    role: 'User'
  };

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Failed to load users.';
        this.cdr.detectChanges();
      }
    });
  }

  banUser(id: number) {
    this.userService.banUser(id).subscribe({
      next: () => {
        this.successMessage = 'User banned.';
        this.errorMessage = '';
        this.loadUsers();
      },
      error: () => {
        this.errorMessage = 'Failed to ban user.';
        this.cdr.detectChanges();
      }
    });
  }

  unbanUser(id: number) {
    this.userService.unbanUser(id).subscribe({
      next: () => {
        this.successMessage = 'User unbanned.';
        this.errorMessage = '';
        this.loadUsers();
      },
      error: () => {
        this.errorMessage = 'Failed to unban user.';
        this.cdr.detectChanges();
      }
    });
  }

  deleteUser(id: number) {
    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.successMessage = 'User deleted successfully.';
        this.errorMessage = '';
        this.loadUsers();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to delete user.';
        this.cdr.detectChanges();
      }
    });
  }

  createUser() {
    if (!this.newUser.username || !this.newUser.email || !this.newUser.password) {
      this.errorMessage = 'All fields are required.';
      this.cdr.detectChanges();
      return;
    }
    this.userService.adminCreateUser(this.newUser).subscribe({
      next: () => {
        this.successMessage = 'User created successfully.';
        this.errorMessage = '';
        this.showCreateForm = false;
        this.newUser = { username: '', email: '', password: '', role: 'User' };
        this.loadUsers();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to create user.';
        this.cdr.detectChanges();
      }
    });
  }
}