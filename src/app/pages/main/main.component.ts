import { Component, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-main',
  imports: [
    RouterOutlet,
    MatIconModule
  ],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css'
})
export class MainComponent {
  private router = inject(Router);
  sidebarCollapsed = signal(false);

  activeRoute      = signal('usuarios');
  statsMenuOpen    = signal(false);

  navPrincipal = [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard',        ruta: '/main/dashboard' },
      { id: 'pedidos',   label: 'Pedidos',   icon: 'receipt_long',     ruta: '/main/pedidos', badge: 14 },
      { id: 'mesas',     label: 'Mesas',     icon: 'table_restaurant', ruta: '/main/mesas' },
    ];
    navGestion = [
      { id: 'inventario', label: 'Inventario', icon: 'inventory_2',    ruta: '/main/inventario' },
      { id: 'usuarios',   label: 'Usuarios',   icon: 'group',          ruta: '/main/usuarios'   },
    ];
    navAnalisis = [
      { id: 'satisfaccion', label: 'Satisfacción', icon: 'star_rate',   ruta: '/main/satisfaccion' },
      { id: 'proyecciones', label: 'Proyecciones', icon: 'trending_up', ruta: '/main/proyecciones' },
    ];
    navEstadisticas = [
      { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/main/ventas'        },
      { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/main/platos'        },
      { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/main/pagos'         },
      { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/main/meseros'       },
    ];
    navVistas = [
      { id: 'cocina', label: 'Cocina', icon: 'outdoor_grill', ruta: '/main/cocina' },
    ];

    navigate(ruta: string) { this.router.navigate([ruta]); }
    toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
    toggleStats()   { this.statsMenuOpen.update(v => !v); }
    logout()        { this.router.navigate(['/login']); }
}
