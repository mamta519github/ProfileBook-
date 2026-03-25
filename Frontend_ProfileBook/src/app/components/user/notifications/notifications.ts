import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../services/notification';
import { Navbar } from '../../shared/navbar/navbar';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, Navbar],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss'
})
export class Notifications implements OnInit {
  notifications: any[] = [];

  constructor(
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.loadNotifications(); }

  loadNotifications() {
    this.notificationService.getMyNotifications().subscribe({
      next: (notifs) => { this.notifications = notifs; this.cdr.detectChanges(); },
      error: () => { this.cdr.detectChanges(); }
    });
  }

  markRead(id: number) {
    this.notificationService.markRead(id).subscribe({
      next: () => {
        const notif = this.notifications.find(n => n.notificationId === id);
        if (notif) { notif.isRead = true; this.cdr.detectChanges(); }
      }
    });
  }

  markAllRead() {
    this.notificationService.markAllRead().subscribe({
      next: () => { this.notifications.forEach(n => n.isRead = true); this.cdr.detectChanges(); }
    });
  }

  deleteNotification(id: number) {
    this.notificationService.deleteNotification(id).subscribe({
      next: () => { this.notifications = this.notifications.filter(n => n.notificationId !== id); this.cdr.detectChanges(); }
    });
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'PostApproved': return '✅';
      case 'PostRejected': return '❌';
      case 'PostSubmitted': return '📝';
      default: return '🔔';
    }
  }
}