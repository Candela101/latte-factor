import { Injectable, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { FinanceStore } from '../../core/services/finance-store.service';
import { CycleDraft, CycleSettings, CycleSettingsError } from '../../core/models/finance.model';
import { validateCycleDraft } from '../../core/utils/cycle-validation';
import {
  calculateUsableBase,
  expensesInCycle,
  daysBetweenInclusive,
  parseAmount,
} from '../../core/utils/finance.utils';
@Injectable({ providedIn: 'root' })
export class CycleFormState {
  private readonly store = inject(FinanceStore);
  private readonly initial = this.toDraft(this.store.cycle());
  readonly form = new FormGroup({
    salary: new FormControl(this.initial.salary, { nonNullable: true }),
    fixed: new FormControl(this.initial.fixed, { nonNullable: true }),
    savings: new FormControl(this.initial.savings, { nonNullable: true }),
    commitments: new FormControl(this.initial.commitments, { nonNullable: true }),
    start: new FormControl(this.initial.start, { nonNullable: true }),
    end: new FormControl(this.initial.end, { nonNullable: true }),
  });
  readonly value = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.initial,
  });
  readonly error = signal<CycleSettingsError | null>(null);
  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.error.set(null));
  }
  reset(): void {
    this.form.reset(this.toDraft(this.store.cycle()));
    this.error.set(null);
  }
  read(): CycleSettings | null {
    const result = validateCycleDraft(this.form.getRawValue());
    if ('message' in result) {
      this.error.set(result);
      return null;
    }
    this.error.set(null);
    return result;
  }
  private toDraft(cycle: CycleSettings): CycleDraft {
    return {
      salary: String(cycle.salary),
      fixed: String(cycle.fixed),
      savings: String(cycle.savings),
      commitments: String(cycle.commitments),
      start: cycle.start,
      end: cycle.end,
    };
  }
  readonly settingsPreviewReserveTotal = computed(() => {
    const fixed = parseAmount(this.value().fixed);
    const savings = parseAmount(this.value().savings);
    const commitments = parseAmount(this.value().commitments);
    return fixed === null ||
      savings === null ||
      commitments === null ||
      fixed < 0 ||
      savings < 0 ||
      commitments < 0
      ? null
      : fixed + savings + commitments;
  });

  readonly settingsPreviewBase = computed(() => {
    const salary = parseAmount(this.value().salary);
    const reserved = this.settingsPreviewReserveTotal();
    return salary === null || salary <= 0 || reserved === null
      ? null
      : calculateUsableBase(salary, reserved);
  });

  readonly settingsPreviewDays = computed(() => {
    const start = this.value().start;
    const end = this.value().end;
    return !start || !end || start > end ? null : daysBetweenInclusive(start, end);
  });

  readonly settingsPreviewSpent = computed(() => {
    const start = this.value().start;
    const end = this.value().end;
    if (!start || !end || start > end) {
      return null;
    }
    return expensesInCycle(this.store.expenses(), start, end).reduce(
      (total, expense) => total + expense.amount,
      0,
    );
  });

  readonly settingsPreviewAvailable = computed(() => {
    const base = this.settingsPreviewBase();
    const spent = this.settingsPreviewSpent();
    return base === null || spent === null ? null : base - spent;
  });

  readonly settingsDirty = computed(() => {
    const salary = parseAmount(this.value().salary);
    const fixed = parseAmount(this.value().fixed);
    const savings = parseAmount(this.value().savings);
    const commitments = parseAmount(this.value().commitments);
    return (
      salary !== this.store.salary() ||
      fixed !== this.store.fixedExpenses() ||
      savings !== this.store.reservedSavings() ||
      commitments !== this.store.reservedCommitments() ||
      this.value().start !== this.store.cycleStart() ||
      this.value().end !== this.store.cycleEnd()
    );
  });
}
