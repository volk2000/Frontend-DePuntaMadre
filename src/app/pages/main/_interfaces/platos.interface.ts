export type Periodo = 'week' | 'month' | 'quarter';
export type SortKey = 'units-desc' | 'units-asc' | 'revenue-desc' | 'name-asc';

export interface Dish {
  id: number; emoji: string; name: string; cat: string;
  price: number; units: number; revenue: number; delta: number; trend: number[];
}

export interface Cat { id: string; label: string; color: string; }