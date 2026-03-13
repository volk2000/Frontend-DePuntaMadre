import { UserEstado, UserRole } from "../_types/comon.type";

export interface Usuario {
  id:        number;
  nombre:    string;
  apellido:  string;
  rol:       UserRole;
  username:  string;
  estado:    UserEstado;
  ingreso:   string;
  initials:  string;
  color:     string;
  expiraEn:  string | null;
}
