export type MesaEstado = 'free' | 'occupied' | 'reserved' | 'disabled';

export type OrderStatus = 'new' | 'prep' | 'ready';

export type Categoria  = 'drinks' | 'supplies' | 'furniture' | 'cleaning';
export type StockEstado = 'ok' | 'low' | 'critical' | 'out';


export type HbarTab  = 'orders' | 'sales' | 'tables' | 'avgTime';
export type TurnType = 'Mediodía' | 'Noche';

export type Periodo = 'week' | 'month' | 'quarter';

export type PedidoEstado = 'nuevo' | 'cocina' | 'listo' | 'entregado' | 'cancelado';
export type PedidoTipo   = 'mesa' | 'delivery';

export type SortKey = 'units-desc' | 'units-asc' | 'revenue-desc' | 'name-asc';

export type UserRole   = 'Administrador' | 'Mesero' | 'Cocinero';
export type UserEstado = 'Activo' | 'Inactivo';

export type ChartTipo = 'bar' | 'line';

export type PeriodoVentas = 'day' | 'week' | 'month';

