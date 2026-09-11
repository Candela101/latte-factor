import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CycleFormState } from '../../../cycle/cycle-form-state.service';
import { CycleSettingsError } from '../../../../core/models/finance.model';
import { LucideCircleAlert, LucideCircleCheck } from '@lucide/angular';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
@Component({
  selector: 'app-settings-form',
  standalone: true,
  imports: [LucideCircleAlert, LucideCircleCheck, FormFieldComponent],
  templateUrl: './settings-form.component.html',
  styleUrl: './settings-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsFormComponent {
  readonly form = input.required<CycleFormState['form']>();
  readonly error = input<CycleSettingsError | null>(null);
  readonly dirty = input(false);
  readonly saved = output<void>();
  readonly resetRequested = output<void>();
}
