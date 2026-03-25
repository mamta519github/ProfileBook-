import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from '../../../services/message';
import { UserService } from '../../../services/user';
import { AuthService } from '../../../services/auth.service';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, Navbar],
  templateUrl: './messages.html',
  styleUrl: './messages.scss'
})
export class Messages implements OnInit {
  conversations: any[] = [];
  selectedUser: any = null;
  messages: any[] = [];
  newMessage = '';
  searchQuery = '';
  searchResults: any[] = [];
  currentUserId = 0;

  constructor(
    private messageService: MessageService,
    private userService: UserService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.currentUserId = this.authService.getUserId();
    this.loadConversations();
  }

  loadConversations() {
    this.messageService.getMyMessages().subscribe({
      next: (messages) => {
        const userMap = new Map<number, any>();
        messages.forEach(m => {
          const otherId = m.senderId === this.currentUserId ? m.receiverId : m.senderId;
          const otherName = m.senderId === this.currentUserId ? m.receiverName : m.senderName;
          if (!userMap.has(otherId)) {
            userMap.set(otherId, { userId: otherId, username: otherName, lastMessage: m.messageContent });
          }
        });
        this.conversations = Array.from(userMap.values());
        this.cdr.detectChanges();
      }
    });
  }

  selectUser(user: any) {
    this.selectedUser = user;
    this.loadMessages(user.userId);
  }

  loadMessages(userId: number) {
    this.messageService.getConversation(userId).subscribe({
      next: (messages) => { this.messages = messages; this.cdr.detectChanges(); }
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedUser) return;
    this.messageService.sendMessage(this.selectedUser.userId, this.newMessage).subscribe({
      next: () => { this.newMessage = ''; this.loadMessages(this.selectedUser.userId); this.loadConversations(); }
    });
  }

  searchUsers() {
    if (!this.searchQuery.trim()) return;
    this.userService.searchUsers(this.searchQuery).subscribe({
      next: (users) => { this.searchResults = users; this.cdr.detectChanges(); }
    });
  }

  startChat(user: any) {
    this.selectedUser = user;
    this.searchQuery = '';
    this.searchResults = [];
    this.loadMessages(user.userId);
  }

  deleteMessage(messageId: number) {
    this.messageService.deleteMessage(messageId).subscribe({
      next: () => this.loadMessages(this.selectedUser.userId)
    });
  }
}