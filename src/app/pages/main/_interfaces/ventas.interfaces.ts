export type Periodo = 'day' | 'week' | 'month';
export type ChartTipo = 'bar' | 'line';

export interface KPI {
  icon: string; iconCls: string; label: string;
  val: string; badge: string; dir: 'up' | 'down' | 'flat'; vs: string;
}

export interface FilaTabla {
  fecha: string; isToday: boolean; isWeekend: boolean;
  pedidos: number; ventas: number; ticket: number;
  prev: number; delta: number;
}

export interface ComparePeriodo {
  periodo: string; val: number; delta: string; dir: 'up' | 'down' | 'flat';
}

export interface WeekdayData {
  day: string; avg: number;
}