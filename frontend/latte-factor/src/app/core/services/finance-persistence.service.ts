import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export type FinancePersistenceScope = 'personal' | 'demo';

export interface PersistenceReadResult {
  readonly available: boolean;
  readonly value: unknown | null;
}

const STORAGE_KEYS: Record<FinancePersistenceScope, string> = {
  personal: 'latte-factor:personal:v1',
  demo: 'latte-factor:demo:v1',
};

@Injectable({ providedIn: 'root' })
export class FinancePersistenceService {
  private readonly document = inject(DOCUMENT);

  read(scope: FinancePersistenceScope): PersistenceReadResult {
    const storage = this.getStorage();
    if (!storage) return { available: false, value: null };

    try {
      const serialized = storage.getItem(STORAGE_KEYS[scope]);
      return {
        available: true,
        value: serialized === null ? null : JSON.parse(serialized),
      };
    } catch {
      this.removeInvalidValue(storage, scope);
      return { available: true, value: null };
    }
  }

  write(scope: FinancePersistenceScope, value: unknown): boolean {
    const storage = this.getStorage();
    if (!storage) return false;

    try {
      storage.setItem(STORAGE_KEYS[scope], JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  clear(scope: FinancePersistenceScope): boolean {
    const storage = this.getStorage();
    if (!storage) return false;

    try {
      storage.removeItem(STORAGE_KEYS[scope]);
      return true;
    } catch {
      return false;
    }
  }

  private getStorage(): Storage | null {
    try {
      return this.document.defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  }

  private removeInvalidValue(storage: Storage, scope: FinancePersistenceScope): void {
    try {
      storage.removeItem(STORAGE_KEYS[scope]);
    } catch {
      // The app can continue in memory when browser storage is blocked.
    }
  }
}
