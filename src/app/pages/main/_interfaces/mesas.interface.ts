import { MesaEstado } from "../_types/comon.type";

export interface Mesa {
  id:       string;
  num:      number;
  nombre:   string;
  cap:      number;
  estado:   MesaEstado;
  pedido:   string | null;
  mesero:   string | null;
  desde:    string | null;
  resNombre?: string;
  resHora?:   string;
}