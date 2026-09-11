import { Pipe, PipeTransform } from '@angular/core';
import { formatCurrency } from '../utils/format.utils';
@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number): string {
    return formatCurrency(value);
  }
}
