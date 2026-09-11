import { CycleDraft, CycleSettings, CycleSettingsError } from '../models/finance.model';
import { parseAmount } from './finance.utils';
export function validateCycleDraft(draft: CycleDraft): CycleSettings | CycleSettingsError {
  const salary = parseAmount(draft.salary);
  const fixed = parseAmount(draft.fixed);
  const savings = parseAmount(draft.savings);
  const commitments = parseAmount(draft.commitments);
  if (salary === null || salary <= 0) {
    return { field: 'salary', message: 'La nómina debe ser mayor que 0.' };
  }
  if (fixed === null) {
    return { field: 'fixed', message: 'Completa los gastos fijos con una cantidad válida.' };
  }
  if (savings === null) {
    return { field: 'savings', message: 'Completa el ahorro con una cantidad válida.' };
  }
  if (commitments === null) {
    return { field: 'commitments', message: 'Completa los compromisos con una cantidad válida.' };
  }
  if (fixed < 0) {
    return { field: 'fixed', message: 'Los gastos fijos no pueden ser negativos.' };
  }
  if (savings < 0) {
    return { field: 'savings', message: 'El ahorro reservado no puede ser negativo.' };
  }
  if (commitments < 0) {
    return { field: 'commitments', message: 'Los compromisos no pueden ser negativos.' };
  }
  if (!draft.start || !draft.end) {
    return { field: 'dates', message: 'Elige el comienzo y el final del ciclo.' };
  }
  if (draft.start > draft.end) {
    return { field: 'dates', message: 'El final del ciclo debe ser posterior al comienzo.' };
  }
  return {
    salary,
    fixed,
    savings,
    commitments,
    start: draft.start,
    end: draft.end,
  };
}
