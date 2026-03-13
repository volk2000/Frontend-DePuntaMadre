export interface KpiCard {
  eyebrow: string;
  val: string;
  unit?: string;
  delta: string;
  dir: 'up'|'down'|'flat';
  sub: string;
}
export interface PlatoProy {
  name: string;
  emoji: string;
  units: number;
  revenue: number;
  delta: number;
  color: string;
}
export interface Alert {
  type: 'warning'|'info'|'success';
  icon: string;
  title: string;
  body: string;
}
export interface WeekRow {
  day: string;
  today: boolean;
  orders: number;
  sales: number;
  vs: number;
}