import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

export type MesaEstado = 'free' | 'occupied' | 'reserved' | 'disabled';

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

@Component({
  selector: 'app-mesas',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './mesas.component.html',
  styleUrl:    './mesas.component.css',
})
export class MesasComponent {
  private router = inject(Router);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('mesas');

  navPrincipal = [
    { id:'dashboard', label:'Dashboard', icon:'dashboard',        ruta:'/dashboard' },
    { id:'pedidos',   label:'Pedidos',   icon:'receipt_long',     ruta:'/pedidos', badge: 4 },
    { id:'mesas',     label:'Mesas',     icon:'table_restaurant', ruta:'/mesas' },
  ];
  navGestion = [
    { id:'inventario', label:'Inventario', icon:'inventory_2',    ruta:'/inventario' },
    { id:'usuarios',   label:'Usuarios',   icon:'group',          ruta:'/usuarios'   },
  ];
  navAnalisis = [
    { id:'satisfaccion', label:'Satisfacción', icon:'star_rate',   ruta:'/satisfaccion' },
    { id:'proyecciones', label:'Proyecciones', icon:'trending_up', ruta:'/proyecciones' },
  ];
  navEstadisticas = [
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'        },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'        },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'         },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros'       },
  ];
  navVistas = [
    { id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' },
  ];

  // ── Estado módulo ─────────────────────────────────────────
  filtroEstado = signal<MesaEstado | 'all'>('all');
  showDetalle  = signal(false);
  showAdd      = signal(false);
  showDelete   = signal(false);
  mesaActiva   = signal<Mesa | null>(null);
  deleteConfirm = signal('');

  // formulario detalle
  estadoSeleccionado = signal<MesaEstado>('free');
  resNombreForm = '';
  resHoraForm   = '';

  // formulario add
  formAdd = { num: 0, nombre: '', cap: 4, estado: 'free' as MesaEstado };
  capacidades = [2, 4, 6, 8, 10];

  // ── Datos mock ────────────────────────────────────────────
  mesas = signal<Mesa[]>([
    { id:'T01', num:1,  nombre:'Mesa 1',  cap:4, estado:'occupied', pedido:'P005 · Ceviche ×2, Causa ×1',  mesero:'Carlos Mendoza', desde:'13:30' },
    { id:'T02', num:2,  nombre:'Mesa 2',  cap:4, estado:'occupied', pedido:'P004 · Sudado ×1, Arroz ×1',   mesero:'Ana López',      desde:'14:01' },
    { id:'T03', num:3,  nombre:'Mesa 3',  cap:4, estado:'free',     pedido:null, mesero:null, desde:null },
    { id:'T04', num:4,  nombre:'Mesa 4',  cap:4, estado:'occupied', pedido:'P011 · Ceviche ×3, Kola ×2',   mesero:'Carlos Mendoza', desde:'12:40' },
    { id:'T05', num:5,  nombre:'Mesa 5',  cap:4, estado:'occupied', pedido:'P001 · Ceviche ×2, Leche ×1',  mesero:'Ana López',      desde:'13:42' },
    { id:'T06', num:6,  nombre:'Mesa 6',  cap:6, estado:'free',     pedido:null, mesero:null, desde:null },
    { id:'T07', num:7,  nombre:'Mesa 7',  cap:4, estado:'reserved', pedido:null, mesero:null, desde:'15:00', resNombre:'Familia Ramos', resHora:'15:00' },
    { id:'T08', num:8,  nombre:'Mesa 8',  cap:4, estado:'occupied', pedido:'P002 · Tiradito ×3, Pulpo ×1', mesero:'Carlos Mendoza', desde:'13:50' },
    { id:'T09', num:9,  nombre:'Mesa 9',  cap:4, estado:'free',     pedido:null, mesero:null, desde:null },
    { id:'T10', num:10, nombre:'Mesa 10', cap:4, estado:'reserved', pedido:null, mesero:null, desde:'16:30', resNombre:'Sra. Flores', resHora:'16:30' },
    { id:'T11', num:11, nombre:'Mesa 11', cap:6, estado:'occupied', pedido:'P007 · Conchas ×4',            mesero:'Miguel Sánchez', desde:'13:35' },
    { id:'T12', num:12, nombre:'Mesa 12', cap:2, estado:'free',     pedido:null, mesero:null, desde:null },
  ]);

  // ── Computed ──────────────────────────────────────────────
  mesasFiltradas = computed(() => {
    const f = this.filtroEstado();
    return f === 'all' ? this.mesas() : this.mesas().filter(m => m.estado === f);
  });

  mesasOcupadas  = computed(() => this.mesas().filter(m => m.estado === 'occupied'));
  countTotal     = computed(() => this.mesas().length);
  countFree      = computed(() => this.mesas().filter(m => m.estado === 'free').length);
  countOccupied  = computed(() => this.mesas().filter(m => m.estado === 'occupied').length);
  countReserved  = computed(() => this.mesas().filter(m => m.estado === 'reserved').length);
  totalAsientos  = computed(() => this.mesas().reduce((s, m) => s + m.cap, 0));
  ocupacionPct   = computed(() => Math.round((this.countOccupied() / this.countTotal()) * 100));

  // ── Helpers ───────────────────────────────────────────────
  getEstadoLabel(e: MesaEstado): string {
    return { free:'Libre', occupied:'Ocupada', reserved:'Reservada', disabled:'Inactiva' }[e];
  }
  getEstadoIcon(e: MesaEstado): string {
    return { free:'check_circle', occupied:'people', reserved:'event_available', disabled:'block' }[e];
  }
  getEstadoClass(e: MesaEstado): string {
    return { free:'estado-free', occupied:'estado-occupied', reserved:'estado-reserved', disabled:'estado-disabled' }[e];
  }
  getCardClass(e: MesaEstado): string {
    return { free:'card-free', occupied:'card-occupied', reserved:'card-reserved', disabled:'card-disabled' }[e];
  }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar()  { this.sidebarCollapsed.update(v => !v); }
  toggleStats()    { this.statsMenuOpen.update(v => !v); }
  logout()         { this.router.navigate(['/login']); }

  // ── Acciones ──────────────────────────────────────────────
  abrirDetalle(mesa: Mesa) {
    this.mesaActiva.set(mesa);
    this.estadoSeleccionado.set(mesa.estado);
    this.resNombreForm = mesa.resNombre ?? '';
    this.resHoraForm   = mesa.resHora   ?? '';
    this.showDetalle.set(true);
  }

  guardarDetalle() {
    const m = this.mesaActiva();
    if (!m) return;
    this.mesas.update(list => list.map(x =>
      x.id === m.id
        ? { ...x, estado: this.estadoSeleccionado(),
            resNombre: this.estadoSeleccionado() === 'reserved' ? this.resNombreForm : undefined,
            resHora:   this.estadoSeleccionado() === 'reserved' ? this.resHoraForm   : undefined,
            pedido:    this.estadoSeleccionado() === 'free' ? null : x.pedido,
            mesero:    this.estadoSeleccionado() === 'free' ? null : x.mesero,
            desde:     this.estadoSeleccionado() === 'free' ? null : x.desde,
          }
        : x
    ));
    this.showDetalle.set(false);
  }

  abrirAdd() {
    const nextNum = Math.max(...this.mesas().map(m => m.num)) + 1;
    this.formAdd = { num: nextNum, nombre: `Mesa ${nextNum}`, cap: 4, estado: 'free' };
    this.showAdd.set(true);
  }

  agregarMesa() {
    if (!this.formAdd.num) return;
    this.mesas.update(list => [...list, {
      id:     `T${String(this.formAdd.num).padStart(2,'0')}`,
      num:    this.formAdd.num,
      nombre: this.formAdd.nombre || `Mesa ${this.formAdd.num}`,
      cap:    this.formAdd.cap,
      estado: this.formAdd.estado,
      pedido: null, mesero: null, desde: null,
    }]);
    this.showAdd.set(false);
  }

  abrirDelete() {
    this.deleteConfirm.set('');
    this.showDetalle.set(false);
    this.showDelete.set(true);
  }

  confirmarDelete() {
    if (this.deleteConfirm() !== 'ELIMINAR') return;
    const m = this.mesaActiva();
    if (m) this.mesas.update(list => list.filter(x => x.id !== m.id));
    this.showDelete.set(false);
    this.mesaActiva.set(null);
  }

  liberarTodas() {
    this.mesas.update(list => list.map(m =>
      m.estado === 'occupied'
        ? { ...m, estado: 'free' as MesaEstado, pedido: null, mesero: null, desde: null }
        : m
    ));
  }

  get canDelete(): boolean { return this.deleteConfirm() === 'ELIMINAR'; }
}