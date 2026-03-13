export interface Dish {
  id: number; emoji: string; name: string; cat: string;
  price: number; units: number; revenue: number; delta: number; trend: number[];
}

export interface Cat { id: string; label: string; color: string; }