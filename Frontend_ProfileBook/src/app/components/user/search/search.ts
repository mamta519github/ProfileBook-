import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../services/user';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Navbar],
  templateUrl: './search.html',
  styleUrl: './search.scss'
})
export class Search {
  query = '';
  results: any[] = [];
  searched = false;

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  onSearch() {
    if (!this.query.trim()) return;
    this.searched = true;
    this.userService.searchUsers(this.query).subscribe({
      next: (users) => { this.results = users; this.cdr.detectChanges(); },
      error: () => { this.cdr.detectChanges(); }
    });
  }
}