import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideCircleAlert, LucideCircleCheck } from '@lucide/angular';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { CycleFormState } from '../cycle/cycle-form-state.service';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
@Component({
  selector: 'app-setup',
  standalone: true,
  imports: [LucideCircleAlert, LucideCircleCheck, FormFieldComponent],
  templateUrl: './setup.component.html',
  styleUrl: './setup.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CycleFormState],
})
export class SetupComponent {
  protected readonly draft = inject(CycleFormState);
  private readonly store = inject(FinanceStore);
  private readonly notification = inject(NotificationService);
  protected finishSetup(): void {
    const settings = this.draft.read();
    if (!settings) return;
    this.store.applyCycleSettings(settings);
    this.notification.showNotification('Configuración guardada. Ya puedes registrar tus gastos.');
  }
}
