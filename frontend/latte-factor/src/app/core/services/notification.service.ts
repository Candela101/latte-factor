import { Injectable, OnDestroy, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class NotificationService implements OnDestroy {
  private readonly notificationDurationMs = 5000;

  private readonly notificationExitMs = 180;

  private notificationTimer?: number;

  private notificationCloseTimer?: number;

  private notificationTimerStartedAt = 0;

  private notificationRemainingMs = this.notificationDurationMs;

  private notificationHovered = false;

  private notificationFocused = false;

  readonly saveMessage = signal('');

  readonly notificationPaused = signal(false);

  readonly notificationClosing = signal(false);

  showNotification(message: string): void {
    this.clearNotificationTimers();
    this.notificationHovered = false;
    this.notificationFocused = false;
    this.notificationRemainingMs = this.notificationDurationMs;
    this.notificationPaused.set(false);
    this.notificationClosing.set(false);
    this.saveMessage.set(message);
    this.startNotificationTimer();
  }

  dismissNotification(): void {
    if (!this.saveMessage() || this.notificationClosing()) {
      return;
    }

    this.clearNotificationAutoDismiss();
    this.notificationPaused.set(false);
    this.notificationClosing.set(true);
    this.notificationCloseTimer = window.setTimeout(
      () => this.clearNotification(),
      this.notificationExitMs,
    );
  }

  onNotificationMouseEnter(): void {
    this.notificationHovered = true;
    this.pauseNotificationTimer();
  }

  onNotificationMouseLeave(): void {
    this.notificationHovered = false;
    this.resumeNotificationTimer();
  }

  onNotificationFocusIn(): void {
    this.notificationFocused = true;
    this.pauseNotificationTimer();
  }

  onNotificationFocusOut(event: FocusEvent): void {
    const notification = event.currentTarget as HTMLElement;
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && notification.contains(nextTarget)) {
      return;
    }

    this.notificationFocused = false;
    this.resumeNotificationTimer();
  }

  private startNotificationTimer(): void {
    if (!this.saveMessage() || this.notificationHovered || this.notificationFocused) {
      return;
    }

    this.notificationTimerStartedAt = Date.now();
    this.notificationTimer = window.setTimeout(() => {
      this.notificationTimer = undefined;
      this.dismissNotification();
    }, this.notificationRemainingMs);
  }

  private pauseNotificationTimer(): void {
    if (!this.saveMessage() || this.notificationClosing()) {
      return;
    }

    if (this.notificationTimer !== undefined) {
      window.clearTimeout(this.notificationTimer);
      this.notificationTimer = undefined;
      this.notificationRemainingMs = Math.max(
        0,
        this.notificationRemainingMs - (Date.now() - this.notificationTimerStartedAt),
      );
    }
    this.notificationPaused.set(true);
  }

  private resumeNotificationTimer(): void {
    if (
      !this.saveMessage() ||
      this.notificationClosing() ||
      this.notificationHovered ||
      this.notificationFocused
    ) {
      return;
    }

    this.notificationPaused.set(false);
    this.startNotificationTimer();
  }

  private clearNotificationAutoDismiss(): void {
    if (this.notificationTimer !== undefined) {
      window.clearTimeout(this.notificationTimer);
      this.notificationTimer = undefined;
    }
  }

  private clearNotificationTimers(): void {
    this.clearNotificationAutoDismiss();
    if (this.notificationCloseTimer !== undefined) {
      window.clearTimeout(this.notificationCloseTimer);
      this.notificationCloseTimer = undefined;
    }
  }

  clearNotification(): void {
    this.clearNotificationTimers();
    this.notificationHovered = false;
    this.notificationFocused = false;
    this.notificationRemainingMs = this.notificationDurationMs;
    this.notificationPaused.set(false);
    this.notificationClosing.set(false);
    this.saveMessage.set('');
  }

  ngOnDestroy(): void {
    this.clearNotificationTimers();
  }
}
