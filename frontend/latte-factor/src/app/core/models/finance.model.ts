export type CategoryKey = string;
export type CategoryIconKey =
  | 'coffee'
  | 'food'
  | 'transport'
  | 'subscriptions'
  | 'home'
  | 'health'
  | 'shopping'
  | 'other';
export interface CategoryDefinition {
  readonly key: CategoryKey;
  readonly name: string;
  readonly iconKey: CategoryIconKey;
}
export interface Expense {
  readonly id: number;
  readonly amount: number;
  readonly category: CategoryKey;
  readonly date: string;
  readonly description: string;
}
export type ExpenseDraft = Omit<Expense, 'id'>;
export interface ExpenseGroup {
  date: string;
  total: number;
  expenses: ExpenseView[];
}
export interface CategoryInsight extends CategoryDefinition {
  readonly amount: number;
  readonly count: number;
  readonly latest: string;
  readonly share: number;
}
export interface CycleSettings {
  readonly salary: number;
  readonly fixed: number;
  readonly savings: number;
  readonly commitments: number;
  readonly start: string;
  readonly end: string;
}
export type CycleSettingsField = 'salary' | 'fixed' | 'savings' | 'commitments' | 'dates';
export interface CycleSettingsError {
  readonly field: CycleSettingsField;
  readonly message: string;
}
export type CycleDraft = { [K in keyof CycleSettings]: string };
export interface CycleSummary extends CycleSettings {
  readonly accumulatedSavings: number;
  readonly spent: number;
  readonly available: number;
  readonly usableBase: number;
}
export interface PaceSummary {
  readonly available: number;
  readonly delta: number;
  readonly status: string;
  readonly spentPercent: number;
  readonly elapsed: number;
  readonly remainingDays: number;
  readonly dailyAvailable: number;
  readonly upcoming: boolean;
}
export interface ExpenseView extends Expense {
  readonly categoryName: string;
  readonly iconKey: CategoryIconKey;
}
