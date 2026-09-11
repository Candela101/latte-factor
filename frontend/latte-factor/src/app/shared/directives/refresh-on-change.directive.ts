import { Directive, effect, input, signal } from '@angular/core';

/** Coordinates the existing refresh animation without adding state to the data store. */
@Directive({
  selector: '[appRefreshOnChange]',
  standalone: true,
  host: { '[class.is-updated]': 'updated()' },
})
export class RefreshOnChangeDirective {
  readonly appRefreshOnChange = input.required<unknown>();
  protected readonly updated = signal(false);
  private initialized = false;

  constructor() {
    effect((onCleanup) => {
      this.appRefreshOnChange();
      if (this.initialized) {
        this.updated.set(true);
        const timer = window.setTimeout(() => this.updated.set(false), 560);
        onCleanup(() => window.clearTimeout(timer));
      }
      this.initialized = true;
    });
  }
}
