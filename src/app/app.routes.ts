import { Routes } from '@angular/router';
import { LoginComponent } from './pages/auth/login/login.component';
import { DashboardComponent } from './pages/main/dashboard/dashboard.component';
import { UsuariosComponent } from './pages/main/usuarios/usuarios.component';
import { PedidosComponent } from './pages/main/pedidos/pedidos.component';
import { InventarioComponent } from './pages/main/inventario/inventario.component';
import { MesasComponent } from './pages/main/mesas/mesas.component';
import { VentasComponent } from './pages/main/estadisticas/ventas/ventas.component';
import { MeserosComponent } from './pages/main/estadisticas/meseros/meseros.component';
import { PagosComponent } from './pages/main/estadisticas/pagos/pagos.component';
import { PlatosComponent } from './pages/main/estadisticas/platos/platos.component';
import { SatisfaccionComponent } from './pages/main/satisfaccion/satisfaccion.component';
import { ProyeccionesComponent } from './pages/main/proyecciones/proyecciones.component';
import { CocinaComponent } from './pages/main/cocina/cocina.component';
import { MainComponent } from './pages/main/main.component';
import { AuthComponent } from './pages/auth/auth.component';

export const routes: Routes = [
  {
    path: '',
    component: LoginComponent
  },
  {
    path: 'main',
    component: MainComponent,
    children: [
        { path: 'dashboard', component: DashboardComponent },
        { path: 'usuarios',  component: UsuariosComponent },
        { path: 'pedidos', component: PedidosComponent },
        { path: 'inventario', component: InventarioComponent},
        { path: 'mesas', component: MesasComponent},
        { path: 'ventas', component: VentasComponent },
        { path: 'meseros', component: MeserosComponent },
        { path: 'pagos', component: PagosComponent },
        { path: 'platos', component: PlatosComponent }, 
        { path: 'satisfaccion', component: SatisfaccionComponent},
        { path: 'proyecciones',  component: ProyeccionesComponent},
        { path: 'cocina', component: CocinaComponent}
    ]
  }
  
];