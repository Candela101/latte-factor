import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { App } from './app';
import { FinanceStore } from './core/services/finance-store.service';
import { NotificationService } from './core/services/notification.service';

/** Integration tests exercise the public UI across component boundaries. */
describe('Finance application', () => {
  let fixture: ComponentFixture<App>;
  let view: HTMLElement;
  let store: FinanceStore;

  function element<T extends HTMLElement>(selector: string): T {
    const result = view.querySelector<T>(selector);
    if (!result) throw new Error(`Missing element: ${selector}`);
    return result;
  }
  function click(selector: string): void {
    element<HTMLButtonElement>(selector).click();
    fixture.detectChanges();
  }
  function input(selector: string, value: string): void {
    const field = element<HTMLInputElement>(selector);
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }
  function submit(selector: string): void {
    element<HTMLFormElement>(selector).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  }
  function navigate(target: string): void {
    click(`.top-navigation a[href="#${target}"]`);
  }
  function render(demo = true, hash = ''): void {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${demo ? '?demo=1' : ''}${hash}`,
    );
    fixture = TestBed.createComponent(App);
    view = fixture.nativeElement as HTMLElement;
    store = TestBed.inject(FinanceStore);
    fixture.detectChanges();
  }
  beforeEach(async () => {
    window.localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });
  afterEach(() => {
    fixture?.destroy();
    window.history.replaceState(null, '', window.location.pathname);
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('requires first-run setup and does not seed expenses on a normal load', () => {
    render(false);
    expect(store.setupRequired()).toBe(true);
    expect(store.expenses()).toHaveLength(0);
    expect(element('h1').textContent).toContain('Configura tu primer ciclo');
    expect(view.querySelector('[data-add-expense]')).toBeNull();
    expect(view.querySelector('.top-navigation')).toBeNull();
    expect(view.querySelector('.mobile-navigation')).toBeNull();
  });

  it('saves setup through the shared form fields and reveals an empty dashboard', () => {
    render(false);
    input('app-form-field[label="Importe de la nómina"] input', '2400');
    submit('.setup-form');
    expect(store.salary()).toBe(2400);
    expect(store.setupRequired()).toBe(false);
    expect(element('h1').textContent).toContain('Tu ciclo');
    expect(view.querySelector('.mobile-navigation')).toBeTruthy();
    expect(store.expenses()).toHaveLength(0);
  });

  it('keeps invalid setup open with an accessible explanation', () => {
    render(false);
    input('app-form-field[label="Ahorro reservado"] input', '-1');
    submit('.setup-form');
    expect(store.setupRequired()).toBe(true);
    expect(element('#setup-error').textContent).toContain('no puede ser negativo');
    expect(element('#setup-error').getAttribute('role')).toBe('alert');
    expect(view.querySelectorAll('input[aria-invalid="true"]')).toHaveLength(1);
    expect(
      element('app-form-field[label="Ahorro reservado"] input').getAttribute('aria-invalid'),
    ).toBe('true');
  });

  it('renders accumulated and reserved savings from parent inputs', () => {
    render();
    expect(element('.savings-snapshot').textContent).toContain('1860,00');
    expect(element('.savings-snapshot').textContent).toContain('250,00');
    expect(
      view.querySelectorAll(
        'app-available-summary, app-spending-pace, app-top-categories, app-recent-expenses',
      ),
    ).toHaveLength(4);
  });

  it('preserves the demo query and restores fragment navigation', () => {
    render(true, '#categorias');
    expect(element('h1').textContent).toContain('Categorías');
    navigate('movimientos');
    expect(window.location.search).toBe('?demo=1');
    expect(window.location.hash).toBe('#movimientos');
    expect(element('.top-navigation a.active').getAttribute('aria-current')).toBe('page');
    expect(element('.mobile-navigation a.active').textContent).toContain('Movimientos');
  });

  it('adds an expense from a child dialog and updates the dashboard and categories', () => {
    render();
    const initial = store.spent();
    click('[data-add-expense]');
    input('.amount-field input', '12,50');
    input('.expense-form input[maxlength="80"]', 'Prueba de café');
    click('.quick-category');
    submit('.expense-form');
    expect(view.querySelector('[role="dialog"]')).toBeNull();
    expect(store.spent()).toBeCloseTo(initial + 12.5);
    expect(element('.movement-list').textContent).toContain('Prueba de café');
    expect(element('.save-message').textContent).toContain('Gasto de 12,50');
  });

  it('rejects an out-of-cycle date without changing shared data', () => {
    render();
    const initial = store.spent();
    click('[data-add-expense]');
    input('.amount-field input', '12,50');
    input('.expense-form input[type="date"]', '2026-07-31');
    submit('.expense-form');
    expect(element('#date-error').textContent).toContain('dentro del ciclo actual');
    expect(element('.amount-field input').hasAttribute('aria-invalid')).toBe(false);
    expect(element('.expense-form input[type="date"]').getAttribute('aria-invalid')).toBe('true');
    expect(element('.expense-form input[type="date"]').getAttribute('min')).toBe('2026-08-01');
    expect(element('.expense-form input[type="date"]').getAttribute('max')).toBe('2026-08-31');
    expect(store.spent()).toBe(initial);
    expect(view.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('combines category and text filters through the shared listbox', () => {
    render();
    navigate('movimientos');
    const trigger = element('#movement-category-trigger');
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(view.querySelectorAll('[role="option"]')).toHaveLength(
      store.categoryDefinitions().length + 1,
    );
    const coffee = Array.from(view.querySelectorAll<HTMLElement>('[role="option"]')).find(
      (option) => option.textContent?.trim() === 'Café',
    );
    coffee?.click();
    fixture.detectChanges();
    expect(view.querySelectorAll('.ledger-row')).toHaveLength(3);
    input('input[type="search"]', 'tostada');
    expect(view.querySelectorAll('.ledger-row')).toHaveLength(1);
    expect(element('#movement-results').textContent).toContain('1 movimiento');
    expect(element('.ledger-row').textContent).toContain('tostada');
  });

  it('keeps the menu outside an empty ledger and supports oldest-first sorting', () => {
    render();
    for (const expense of store.expenses()) store.deleteExpense(expense.id);
    navigate('movimientos');
    click('#movement-category-trigger');
    expect(element('#movement-category-options').closest('.movement-ledger')).toBeNull();
    expect(element('#movement-category-options').style.maxHeight).toMatch(/px$/);
    click('#movement-category-trigger');
    store.saveExpense({
      amount: 10,
      category: 'coffee',
      date: '2026-08-17',
      description: 'Reciente',
    });
    store.saveExpense({ amount: 20, category: 'food', date: '2026-08-01', description: 'Antiguo' });
    fixture.detectChanges();
    click('#movement-sort-trigger');
    const oldest = Array.from(view.querySelectorAll<HTMLElement>('[role="option"]')).find(
      (option) => option.textContent?.includes('Más antiguos'),
    );
    oldest?.click();
    fixture.detectChanges();
    expect(element('.ledger-row').textContent).toContain('Antiguo');
    expect(element('#movement-sort-trigger').textContent).toContain('Más antiguos');
  });

  it('edits a movement and requires confirmation before deletion', () => {
    render();
    navigate('movimientos');
    const expense = store.expenses()[0];
    click(`[aria-label="Opciones de ${expense.description}"]`);
    click(`[aria-label="Editar ${expense.description}"]`);
    expect(element<HTMLInputElement>('.expense-form input[maxlength="80"]').value).toBe(
      expense.description,
    );
    input('.amount-field input', '9,75');
    submit('.expense-form');
    expect(store.expenses().find((current) => current.id === expense.id)?.amount).toBe(9.75);
    click(`[data-delete-trigger="${expense.id}"] button`);
    click(`[aria-label="Eliminar ${expense.description}"]`);
    expect(store.expenses().some((current) => current.id === expense.id)).toBe(true);
    click(`[data-confirm-delete="${expense.id}"]`);
    expect(store.expenses().some((current) => current.id === expense.id)).toBe(false);
  });

  it('creates a category and rejects duplicates through the category dialog', () => {
    render();
    navigate('categorias');
    click('.category-intro-actions .button');
    input('.category-form input', 'Viajes');
    submit('.category-form');
    expect(store.categoryDefinitions().some((category) => category.name === 'Viajes')).toBe(true);
    click('.category-intro-actions .button');
    input('.category-form input', 'viajes');
    submit('.category-form');
    expect(element('#category-error').textContent).toContain('Ya existe');
  });

  it('reassigns movements when deleting a category and requires an explicit category afterwards', () => {
    render();
    navigate('categorias');
    click('[data-category-key="coffee"] [data-category-delete-trigger] button');
    click('[data-category-key="coffee"] [aria-label="Eliminar categoría Café"]');
    click('[data-category-key="coffee"] [data-category-confirm-delete]');
    expect(store.expenses().some((expense) => expense.category === 'coffee')).toBe(false);
    expect(store.categoryDefinitions().some((category) => category.key === 'coffee')).toBe(false);
    click('[data-add-expense]');
    input('.amount-field input', '3');
    submit('.expense-form');
    expect(element('#category-error').textContent).toContain('Elige una categoría');
    click('.quick-category');
    submit('.expense-form');
    expect(view.querySelector('[role="dialog"]')).toBeNull();
    expect(
      store.categoryDefinitions().some((category) => category.key === store.expenses()[0].category),
    ).toBe(true);
  });

  it('finds custom categories by name and keeps the selected category after collapsing the search', () => {
    render();
    store.saveCategory('Viajes', 'transport', null);
    store.saveCategory('Educación', 'other', null);
    fixture.detectChanges();
    click('[data-add-expense]');
    expect(view.querySelectorAll('.quick-category')).toHaveLength(4);
    click('.category-fieldset .text-button');
    input('.category-search input', 'educacion');
    expect(view.querySelectorAll('.quick-category')).toHaveLength(1);
    expect(element('.quick-category').textContent).toContain('Educación');
    click('.quick-category');
    click('.category-fieldset .text-button');
    expect(element('.quick-category[aria-pressed="true"]').textContent).toContain('Educación');
    input('.amount-field input', '22');
    submit('.expense-form');
    expect(store.expenses()[0].category).toBe('educacion');
  });

  it('closes row actions with Escape and restores the trigger without opening a dialog', () => {
    render();
    navigate('movimientos');
    const trigger = element<HTMLButtonElement>('.actions-trigger');
    trigger.click();
    fixture.detectChanges();
    const action = element<HTMLButtonElement>('.row-action-options button');
    action.focus();
    action.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(view.querySelector('.row-action-options')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(view.querySelector('[role="dialog"]')).toBeNull();
  });

  it('previews settings without committing and can undo or save the draft', () => {
    render();
    navigate('ajustes');
    input('app-form-field[label="Nómina o ingreso principal"] input', '2400');
    input('app-form-field[label="Ahorro reservado"] input', '300');
    expect(store.salary()).toBe(2100);
    expect(element('.settings-equation-result').textContent).toContain('1390,00');
    click('.settings-action-buttons .button-secondary');
    expect(
      element<HTMLInputElement>('app-form-field[label="Nómina o ingreso principal"] input').value,
    ).toBe('2100');
    input('app-form-field[label="Nómina o ingreso principal"] input', '2400');
    submit('.settings-form');
    expect(store.salary()).toBe(2400);
    expect(element('.save-message').textContent).toContain('Ajustes guardados');
  });

  it('keeps the saved cycle when draft dates are invalid', () => {
    render();
    navigate('ajustes');
    input('app-form-field[label="Comienzo"] input', '2026-09-01');
    submit('.settings-form');
    expect(store.cycleStart()).toBe('2026-08-01');
    expect(element('#settings-error').textContent).toContain('posterior al comienzo');
  });

  it('traps dialog focus, closes on Escape, and restores the trigger', async () => {
    render();
    const trigger = element<HTMLButtonElement>('[data-add-expense]');
    trigger.focus();
    click('[data-add-expense]');
    const dialog = element('[role="dialog"]');
    const buttons = dialog.querySelectorAll<HTMLButtonElement>('button');
    const first = buttons[0],
      last = buttons[buttons.length - 1];
    last.focus();
    last.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(first);
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    await Promise.resolve();
    expect(view.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('pauses notifications on hover and focus, resumes them, and supports manual close', () => {
    vi.useFakeTimers();
    render();
    const notification = TestBed.inject(NotificationService);
    notification.showNotification('Guardado.');
    fixture.detectChanges();
    element('.save-message').dispatchEvent(new MouseEvent('mouseenter'));
    vi.advanceTimersByTime(6000);
    expect(notification.saveMessage()).toBe('Guardado.');
    element('.save-message').dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(5000);
    expect(notification.notificationClosing()).toBe(true);
    vi.advanceTimersByTime(180);
    expect(notification.saveMessage()).toBe('');
    notification.showNotification('Otra notificación.');
    fixture.detectChanges();
    element('.save-message-close').focus();
    vi.advanceTimersByTime(6000);
    expect(notification.saveMessage()).toBe('Otra notificación.');
    click('.save-message-close');
    vi.advanceTimersByTime(180);
    expect(notification.saveMessage()).toBe('');
  });
});
