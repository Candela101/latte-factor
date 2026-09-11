export type SectionKey = 'home' | 'movements' | 'categories' | 'settings';
export interface NavigationItem {
  readonly key: SectionKey;
  readonly label: string;
  readonly target: string;
}
export const NAVIGATION: readonly NavigationItem[] = [
  { key: 'home', label: 'Inicio', target: 'inicio' },
  { key: 'movements', label: 'Movimientos', target: 'movimientos' },
  { key: 'categories', label: 'Categorías', target: 'categorias' },
  { key: 'settings', label: 'Ajustes', target: 'ajustes' },
];
