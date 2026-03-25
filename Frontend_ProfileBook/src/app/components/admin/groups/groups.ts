import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroupService } from '../../../services/group';
import { UserService } from '../../../services/user';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-groups',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './groups.html',
  styleUrl: './groups.scss'
})
export class Groups implements OnInit {
  groups: any[] = [];
  users: any[] = [];
  successMessage = '';
  errorMessage = '';
  newGroupName = '';
  showCreateForm = false;
  selectedGroup: any = null;
  selectedUserId: number = 0;

  constructor(
    private groupService: GroupService,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.loadGroups(); this.loadUsers(); }

  loadGroups() {
    this.groupService.getGroups().subscribe({
      next: (groups) => { this.groups = groups; this.cdr.detectChanges(); },
      error: () => { this.errorMessage = 'Failed to load groups.'; this.cdr.detectChanges(); }
    });
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (users) => { this.users = users; this.cdr.detectChanges(); }
    });
  }

  createGroup() {
    if (!this.newGroupName.trim()) { this.errorMessage = 'Group name is required.'; return; }
    this.groupService.createGroup(this.newGroupName).subscribe({
      next: () => { this.successMessage = 'Group created.'; this.newGroupName = ''; this.showCreateForm = false; this.loadGroups(); }
    });
  }

  deleteGroup(id: number) {
    if (!confirm('Delete this group?')) return;
    this.groupService.deleteGroup(id).subscribe({
      next: () => { this.successMessage = 'Group deleted.'; this.selectedGroup = null; this.loadGroups(); }
    });
  }

  selectGroup(group: any) { this.selectedGroup = group; this.cdr.detectChanges(); }

  addUser() {
    if (!this.selectedUserId || !this.selectedGroup) return;
    this.groupService.addUser(this.selectedGroup.groupId, this.selectedUserId).subscribe({
      next: () => { this.successMessage = 'User added to group.'; this.loadGroups(); },
      error: (err) => { this.errorMessage = err.error?.message || 'Failed to add user.'; this.cdr.detectChanges(); }
    });
  }

  removeUser(userId: number) {
    if (!this.selectedGroup) return;
    this.groupService.removeUser(this.selectedGroup.groupId, userId).subscribe({
      next: () => { this.successMessage = 'User removed from group.'; this.loadGroups(); }
    });
  }
}