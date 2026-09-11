import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideCircleCheck, LucideX } from '@lucide/angular';
import { NotificationService } from '../../../core/services/notification.service';
@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [LucideCircleCheck, LucideX],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationComponent {
  protected readonly notification = inject(NotificationService);
}
