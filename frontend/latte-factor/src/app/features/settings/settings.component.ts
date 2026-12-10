import { SettingsFormComponent } from './components/settings-form/settings-form.component';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideHardDrive, LucideRotateCcw } from '@lucide/angular';
import { FinanceStore } from '../../core/services/finance-store.service';
import { NotificationService } from '../../core/services/notification.service';
import { CycleFormState } from '../cycle/cycle-form-state.service';
import { DialogComponent } from '../../shared/components/dialog/dialog.component';

import { MoneyPipe } from '../../shared/pipes/money.pipe';
import { DraftMoneyPipe } from '../../shared/pipes/draft-money.pipe';
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    SettingsFormComponent,
    DialogComponent,
    LucideHardDrive,
    LucideRotateCcw,
    MoneyPipe,
    DraftMoneyPipe,
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CycleFormState],
})
export class SettingsComponent {
  protected readonly draft = inject(CycleFormState);
  protected readonly store = inject(FinanceStore);
  protected readonly resetDialogOpen = signal(false);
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

  protected confirmDataReset(): void {
    const demo = this.store.demoMode();
    this.resetDialogOpen.set(false);
    this.store.resetCurrentData();
    this.draft.reset();
    this.notification.showNotification(
      demo
        ? 'Demo restablecida. Vuelves a los datos de ejemplo iniciales.'
        : 'Datos locales borrados. Puedes configurar un ciclo nuevo.',
    );
  }
}
