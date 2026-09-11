import { SettingsFormComponent } from './components/settings-form/settings-form.component';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideSettings } from '@lucide/angular';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { CycleFormState } from '../cycle/cycle-form-state.service';

import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { DraftMoneyPipe } from '../../shared/pipes/draft-money.pipe';
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [SettingsFormComponent, LucideSettings, MoneyPipe, DraftMoneyPipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CycleFormState],
})
export class SettingsComponent {
  protected readonly draft = inject(CycleFormState);
  private readonly store = inject(FinanceStore);
  private readonly notification = inject(NotificationService);
  protected saveSettings(): void {
    const settings = this.draft.read();
    if (!settings) {
      this.notification.clearNotification();
      return;
    }
    this.store.applyCycleSettings(settings);
    this.notification.showNotification(
      'Ajustes guardados. La lectura del ciclo ya está actualizada.',
    );
  }
}
