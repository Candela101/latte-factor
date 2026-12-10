import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { LucideEllipsis, LucidePencil, LucideTrash2 } from '@lucide/angular';

@Component({
  selector: 'app-row-actions',
  standalone: true,
  imports: [LucideEllipsis, LucidePencil, LucideTrash2],
  templateUrl: './row-actions.component.html',
  styleUrl: './row-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onOutsideClick($event)',
    '(keydown.escape)': 'onEscape($event)',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class RowActionsComponent {
  readonly label = input.required<string>();
  readonly menuId = input.required<string>();
  readonly deleteDisabled = input(false);
  readonly editRequested = output<void>();
  readonly deleteRequested = output<void>();
  protected readonly expanded = signal(false);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');

  protected choose(action: 'edit' | 'delete'): void {
    this.expanded.set(false);
    this.trigger()?.nativeElement.focus({ preventScroll: true });
    if (action === 'edit') this.editRequested.emit();
    else this.deleteRequested.emit();
  }

  protected onOutsideClick(event: Event): void {
    if (!this.element.nativeElement.contains(event.target as Node)) this.expanded.set(false);
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.element.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.expanded.set(false);
    }
  }

  protected onEscape(event: Event): void {
    if (!this.expanded()) return;
    event.stopPropagation();
    this.expanded.set(false);
    this.trigger()?.nativeElement.focus();
  }
}
