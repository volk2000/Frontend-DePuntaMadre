export type PedidoEstado = 'nuevo' | 'cocina' | 'listo' | 'entregado' | 'cancelado';
export type PedidoTipo   = 'mesa' | 'delivery';

export interface ItemPedido {
  nombre: string;
  qty:    number;
  precio: number;
}

export interface Pedido {
  id:        string;
  mesa:      string;
  tipo:      PedidoTipo;
  mesero:    string;
  estado:    PedidoEstado;
  items:     ItemPedido[];
  nota:      string;
  total:     number;
  hora:      string;
  timerSeg:  number;
  timeline:  { estado: string; hora: string; done: boolean }[];
}