export type OrderStatus = 'new' | 'prep' | 'ready';

export interface OrderItem  { 
    qty: number; 
    name: string; 
    obs: string | null; 
}

export interface Order {
  id: number; 
  code: string; 
  mesa: string; 
  waiter: string;
  items: OrderItem[]; 
  status: OrderStatus;
  createdAt: number; 
  startedAt: number | null; 
  readyAt: number | null;
}

export interface Toast { 
    id: number; 
    msg: string; 
    type: 'new'|'prep'|'ready'; 
    icon: string; 
}
