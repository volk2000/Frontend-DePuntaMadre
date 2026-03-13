export type Categoria  = 'drinks' | 'supplies' | 'furniture' | 'cleaning';
export type StockEstado = 'ok' | 'low' | 'critical' | 'out';

export interface Movimiento {
  tipo:   'entrada' | 'salida';
  qty:    number;
  razon:  string;
  fecha:  string;
  user:   string;
}

export interface Producto {
  id:          string;
  nombre:      string;
  cat:         Categoria;
  unidad:      string;
  stock:       number;
  min:         number;
  max:         number;
  precio:      number;
  proveedor:   string;
  ultimaRepo:  string;
  notas:       string;
  historial:   Movimiento[];
}