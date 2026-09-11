import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatLongDate } from '../utils/format.utils';
@Pipe({ name: 'cycleDate', standalone: true })
export class CycleDatePipe implements PipeTransform {
  transform(value: string, today = '', long = false): string {
    return long ? formatLongDate(value, today) : formatDate(value, today);
  }
}
