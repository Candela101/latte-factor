import { DestroyRef, inject } from '@angular/core';
export function createUiScheduler(): (callback: () => void, delay?: number) => number {
  const timers = new Set<number>();
  inject(DestroyRef).onDestroy(() => {
    for (const timer of timers) window.clearTimeout(timer);
    timers.clear();
  });
  return (callback, delay = 0) => {
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      callback();
    }, delay);
    timers.add(timer);
    return timer;
  };
}
