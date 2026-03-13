export type Periodo = 'week' | 'month' | 'quarter';

export interface Method { id: string; label: string; icon: string; emoji: string; color: string; }
export interface Transaction {
  id: string; table: string; type: string; method: string;
  amount: number; time: string; waiter: string;
}