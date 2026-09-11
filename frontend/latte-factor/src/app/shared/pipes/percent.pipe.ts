import { Pipe, PipeTransform } from '@angular/core';
import { formatPercent } from '../utils/format.utils';
@Pipe({ name: 'percent', standalone: true })
export class PercentPipe implements PipeTransform {
  transform(value: number): string {
    return formatPercent(value);
  }
}
