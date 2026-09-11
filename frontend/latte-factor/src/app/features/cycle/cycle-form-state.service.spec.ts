import { TestBed } from '@angular/core/testing';
import { CycleFormState } from './cycle-form-state.service';
import { FinanceStore } from '../../core/services/finance-store.service';

describe('CycleFormState', () => {
  let store: FinanceStore;
  let draft: CycleFormState;
  beforeEach(() => {
    store = TestBed.inject(FinanceStore);
    store.initializeFromQuery('?demo=1');
    draft = TestBed.inject(CycleFormState);
  });
  it('previews only expenses within draft dates and leaves the saved cycle untouched', () => {
    const savedStart = store.cycleStart();
    draft.form.controls.start.setValue('2026-08-16');
    expect(draft.settingsPreviewSpent()).toBeCloseTo(51);
    expect(draft.settingsPreviewAvailable()).toBeCloseTo(store.usableBase() - 51);
    expect(store.cycleStart()).toBe(savedStart);
    expect(draft.settingsDirty()).toBe(true);
  });
  it('uses the same zero floor for draft and saved usable base', () => {
    draft.form.patchValue({ fixed: '1900', savings: '400' });
    expect(draft.settingsPreviewBase()).toBe(0);
    const settings = draft.read();
    expect(settings).not.toBeNull();
    if (settings) store.applyCycleSettings(settings);
    expect(store.usableBase()).toBe(0);
    expect(draft.settingsDirty()).toBe(false);
  });
  it('does not let separate form instances share a draft', () => {
    const other = TestBed.runInInjectionContext(() => new CycleFormState());
    draft.form.controls.salary.setValue('3000');
    expect(other.form.controls.salary.value).toBe('2100');
    expect(store.salary()).toBe(2100);
    draft.reset();
    expect(draft.form.controls.salary.value).toBe('2100');
  });
  it('does not convert incomplete values to valid zeros', () => {
    draft.form.controls.savings.setValue('');
    expect(draft.settingsPreviewBase()).toBeNull();
    expect(draft.read()).toBeNull();
    expect(draft.error()?.field).toBe('savings');
    draft.form.controls.savings.setValue('0');
    expect(draft.error()).toBeNull();
    expect(draft.read()).not.toBeNull();
  });
});
