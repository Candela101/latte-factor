import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { afterNextRender, DestroyRef, ElementRef } from '@angular/core';
import { DOCUMENT } from '@angular/common';
@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [LucideX],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class DialogComponent {
  readonly title = input.required<string>();
  readonly titleId = input.required<string>();
  readonly description = input('');
  readonly wide = input(false);
  readonly busy = input(false);
  readonly closed = output<void>();
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly returnFocus =
    this.document.activeElement instanceof HTMLElement ? this.document.activeElement : null;
  constructor() {
    const previousOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
    afterNextRender(() =>
      this.element.nativeElement.querySelector<HTMLElement>('[data-dialog-initial]')?.focus(),
    );
    inject(DestroyRef).onDestroy(() => {
      this.document.body.style.overflow = previousOverflow;
      queueMicrotask(() => {
        if (this.returnFocus?.isConnected) this.returnFocus.focus();
        else this.document.querySelector<HTMLElement>('[data-add-expense]')?.focus();
      });
    });
  }
  protected close(): void {
    if (!this.busy()) this.closed.emit();
  }
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }
    if (event.key !== 'Tab') return;
    const dialog = this.element.nativeElement.querySelector<HTMLElement>('[role="dialog"]');
    if (!dialog) return;
    const items = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    );
    const first = items[0],
      last = items.at(-1),
      active = this.document.activeElement;
    if (!first || !last) {
      event.preventDefault();
      dialog.focus();
    } else if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }
}
