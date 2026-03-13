export type Period   = 'week' | 'month' | 'quarter';
export type HbarTab  = 'orders' | 'sales' | 'tables' | 'avgTime';
export type TurnType = 'Mediodía' | 'Noche';

export interface WaiterPeriodData {
  orders: number; sales: number; tables: number; avgTime: number;
}
export interface Waiter {
  id: number; name: string; initials: string; color: string; since: string;
  week: WaiterPeriodData; month: WaiterPeriodData; quarter: WaiterPeriodData;
  prevMonth: WaiterPeriodData;
  ordersTrend: number[]; salesTrend: number[]; tablesTrend: number[];
}
export interface Shift {
  wId: number; date: string; turn: TurnType;
  tables: number; orders: number; sales: number; avgTime: string;
  prev: { orders: number; sales: number };
}