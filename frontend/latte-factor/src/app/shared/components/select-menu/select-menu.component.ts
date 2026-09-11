import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { LucideArrowDown, LucideArrowUp, LucideCheck } from '@lucide/angular';
import { CategoryIconKey } from '../../../core/models/finance.model';
import { CategoryIconComponent } from '../category-icon/category-icon.component';
export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly icon: CategoryIconKey | 'arrow-down' | 'arrow-up';
}
export interface MenuPosition {
  readonly top: number;
  readonly left: number;
  readonly width: number;
  readonly maxHeight: number;
  readonly opensAbove: boolean;
}
@Component({
  selector: 'app-select-menu',
  standalone: true,
  imports: [CategoryIconComponent, LucideArrowDown, LucideArrowUp, LucideCheck],
  templateUrl: './select-menu.component.html',
  styleUrl: './select-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectMenuComponent {
  readonly menuId = input.required<string>();
  readonly label = input.required<string>();
  readonly group = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly selected = input.required<string>();
  readonly position = input.required<MenuPosition>();
  readonly selectedChange = output<string>();
  readonly closed = output<boolean>();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected onKeydown(event: KeyboardEvent, index: number, option: SelectOption): void {
    const options = this.element.nativeElement.querySelectorAll<HTMLElement>('[role="option"]');
    let target: number | null = null;
    switch (event.key) {
      case 'ArrowDown':
        target = Math.min(index + 1, options.length - 1);
        break;
      case 'ArrowUp':
        target = Math.max(index - 1, 0);
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = options.length - 1;
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectedChange.emit(option.value);
        return;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.closed.emit(true);
        return;
      case 'Tab':
        this.closed.emit(false);
        return;
    }
    if (target !== null) {
      event.preventDefault();
      options[target]?.focus();
    }
  }
}
