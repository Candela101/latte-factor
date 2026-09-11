import { Pipe, PipeTransform } from '@angular/core';
import { formatDraftAmount, formatDraftDeduction } from '../utils/format.utils';
@Pipe({ name: 'draftMoney', standalone: true })
export class DraftMoneyPipe implements PipeTransform {
  transform(value: string, deduction = false): string {
    return deduction ? formatDraftDeduction(value) : formatDraftAmount(value);
  }
}
