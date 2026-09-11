import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { LucideCircleAlert, LucideCircleCheck } from '@lucide/angular';
import { ElementRef, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  CategoryDefinition,
  CycleSettings,
  Expense,
  ExpenseDraft,
} from '../../../../core/models/finance.model';
import { parseAmount } from '../../../../core/utils/finance.utils';
import { formatDate } from '../../../../shared/utils/format.utils';
import { CategoryIconComponent } from '../../../../shared/components/category-icon/category-icon.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
@Component({
  selector: 'app-expense-dialog',
  standalone: true,
  imports: [
    LucideCircleAlert,
    LucideCircleCheck,
    ReactiveFormsModule,
    CategoryIconComponent,
    DialogComponent,
  ],
  templateUrl: './expense-dialog.component.html',
  styleUrl: './expense-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseDialogComponent {
  readonly expense = input<Expense | null>(null);
  readonly categories = input.required<readonly CategoryDefinition[]>();
  readonly cycle = input.required<CycleSettings>();
  readonly today = input.required<string>();
  readonly saved = output<ExpenseDraft>();
  readonly closed = output<void>();
  protected readonly formError = signal('');
  protected readonly form = new FormGroup({
    amount: new FormControl('', { nonNullable: true }),
    category: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
    description: new FormControl('', { nonNullable: true }),
  });
  private readonly amountField = viewChild<ElementRef<HTMLInputElement>>('amountField');
  ngOnInit(): void {
    const expense = this.expense(),
      categories = this.categories(),
      cycle = this.cycle();
    const defaultDate =
      this.today() < cycle.start
        ? cycle.start
        : this.today() > cycle.end
          ? cycle.end
          : this.today();
    this.form.reset({
      amount: expense ? String(expense.amount).replace('.', ',') : '',
      category:
        expense?.category ??
        categories.find((category) => category.key === 'coffee')?.key ??
        categories[0]?.key ??
        '',
      date: expense?.date ?? defaultDate,
      description: expense?.description ?? '',
    });
  }
  protected saveExpense(): void {
    const draft = this.form.getRawValue(),
      amount = parseAmount(draft.amount),
      cycle = this.cycle();
    if (amount === null || amount <= 0) {
      this.formError.set('Escribe un importe mayor que 0, por ejemplo 12,50.');
      this.amountField()?.nativeElement.focus();
      return;
    }
    if (!draft.date) {
      this.formError.set('Elige una fecha para este gasto.');
      return;
    }
    if (draft.date < cycle.start || draft.date > cycle.end) {
      this.formError.set(
        `Elige una fecha dentro del ciclo actual: ${formatDate(cycle.start, this.today())}–${formatDate(cycle.end, this.today())}.`,
      );
      return;
    }
    const category = this.categories().find((category) => category.key === draft.category);
    if (!category) {
      this.formError.set('Elige una categoría disponible para este gasto.');
      return;
    }
    this.formError.set('');
    this.saved.emit({ ...draft, amount, description: draft.description.trim() || category.name });
  }
}
