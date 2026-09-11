import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideCircleAlert, LucideCircleCheck } from '@lucide/angular';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CategoryDefinition, CategoryIconKey } from '../../../../core/models/finance.model';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
@Component({
  selector: 'app-category-dialog',
  standalone: true,
  imports: [
    LucideCircleAlert,
    LucideCircleCheck,
    ReactiveFormsModule,
    CategoryIconComponent,
    DialogComponent,
  ],
  templateUrl: './category-dialog.component.html',
  styleUrl: './category-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryDialogComponent {
  readonly category = input<CategoryDefinition | null>(null);
  readonly error = input('');
  readonly saved = output<{ name: string; iconKey: CategoryIconKey }>();
  readonly closed = output<void>();
  protected readonly nameControl = new FormControl('', { nonNullable: true });
  protected readonly iconControl = new FormControl<CategoryIconKey>('other', { nonNullable: true });
  protected readonly categoryIconOptions: readonly { key: CategoryIconKey; label: string }[] = [
    { key: 'coffee', label: 'Café' },
    { key: 'food', label: 'Comida' },
    { key: 'transport', label: 'Transporte' },
    { key: 'subscriptions', label: 'Recurrente' },
    { key: 'home', label: 'Casa' },
    { key: 'health', label: 'Salud' },
    { key: 'shopping', label: 'Compras' },
    { key: 'other', label: 'General' },
  ];
  ngOnInit(): void {
    this.nameControl.setValue(this.category()?.name ?? '');
    this.iconControl.setValue(this.category()?.iconKey ?? 'other');
  }
}
