import { Component, inject, signal, OnInit  } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

// Angular Material
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatBadgeModule }   from '@angular/material/badge';
import { MatMenuModule }    from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatRippleModule,
    MatTooltipModule,
    MatBadgeModule,
    MatMenuModule,
    MatDividerModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl:    './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private router = inject(Router);

  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('dashboard');

  today = new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  navPrincipal = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard',          ruta: '/dashboard' },
    { id: 'pedidos',   label: 'Pedidos',   icon: 'receipt_long',       ruta: '/pedidos', badge: 4 },
    { id: 'mesas',     label: 'Mesas',     icon: 'table_restaurant',   ruta: '/mesas' },
  ];

  navGestion = [
    { id: 'inventario', label: 'Inventario', icon: 'inventory_2',    ruta: '/inventario' },
    { id: 'usuarios',   label: 'Usuarios',   icon: 'group',          ruta: '/usuarios'   },
  ];

  navAnalisis = [
    { id: 'satisfaccion', label: 'Satisfacción', icon: 'star_rate',   ruta: '/satisfaccion' },
    { id: 'proyecciones', label: 'Proyecciones', icon: 'trending_up', ruta: '/proyecciones' },
  ];

  navEstadisticas = [
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'        },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'        },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'         },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros'       },
  ];

  navVistas = [
    { id: 'cocina', label: 'Cocina', icon: 'outdoor_grill', ruta: '/cocina' },
  ];

  kpis = [
    { label: 'Ventas hoy',      value: 'S/ 3,240', delta: '+12%', up: true, icon: 'payments',         color: 'purple' },
    { label: 'Pedidos activos', value: '14',        delta: '+3',   up: true, icon: 'receipt_long',     color: 'blue'   },
    { label: 'Mesas ocupadas',  value: '8 / 12',    delta: '67%',  up: true, icon: 'table_restaurant', color: 'green'  },
    { label: 'Satisfacción',    value: '4.8 ★',     delta: '+0.2', up: true, icon: 'star_rate',        color: 'orange' },
  ];

  pedidos = [
    { code: '#P-0041', mesa: 'Mesa 3',  items: 4, total: 'S/ 87.00',  estado: 'En preparación', tiempo: '8 min'  },
    { code: '#P-0040', mesa: 'Mesa 7',  items: 2, total: 'S/ 45.50',  estado: 'Listo',           tiempo: '15 min' },
    { code: '#P-0039', mesa: 'Mesa 1',  items: 6, total: 'S/ 132.00', estado: 'Entregado',       tiempo: '22 min' },
    { code: '#P-0038', mesa: 'Mesa 5',  items: 3, total: 'S/ 61.00',  estado: 'Nuevo',           tiempo: '2 min'  },
    { code: '#P-0037', mesa: 'Mesa 10', items: 5, total: 'S/ 110.00', estado: 'Entregado',       tiempo: '35 min' },
  ];

  ventasSemana = [
    { dia: 'Lun', valor: 1200, max: 3500 },
    { dia: 'Mar', valor: 1900, max: 3500 },
    { dia: 'Mié', valor: 1400, max: 3500 },
    { dia: 'Jue', valor: 2100, max: 3500 },
    { dia: 'Vie', valor: 1800, max: 3500 },
    { dia: 'Sáb', valor: 2400, max: 3500 },
    { dia: 'Hoy', valor: 3240, max: 3500 },
  ];

  platosTop = [
    { nombre: 'Ceviche Clásico', porcentaje: 35, color: '#7C4DFF' },
    { nombre: 'Leche de Tigre',  porcentaje: 28, color: '#651FFF' },
    { nombre: 'Tiradito',        porcentaje: 18, color: '#9C27B0' },
    { nombre: 'Causa',           porcentaje: 12, color: '#B39DDB' },
    { nombre: 'Otros',           porcentaje: 7,  color: '#EDE7F6' },
  ];

  ngOnInit() {}

  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'Nuevo':          'estado-nuevo',
      'En preparación': 'estado-prep',
      'Listo':          'estado-listo',
      'Entregado':      'estado-entregado',
    };
    return map[estado] ?? '';
  }
}