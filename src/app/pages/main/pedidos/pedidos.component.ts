import { Component, inject, signal, computed,OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';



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

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule,
  MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule,],
  templateUrl: './pedidos.component.html',
  styleUrl:    './pedidos.component.css',
})
export class PedidosComponent implements OnInit, OnDestroy{
  private router = inject(Router);

  
  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('pedidos');

  navPrincipal = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard',        ruta: '/dashboard' },
    { id: 'pedidos',   label: 'Pedidos',   icon: 'receipt_long',     ruta: '/pedidos', badge: 4 },
    { id: 'mesas',     label: 'Mesas',     icon: 'table_restaurant', ruta: '/mesas' },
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

  // ── Estado módulo ─────────────────────────────────────────
  vista          = signal<'kanban' | 'lista'>('kanban');
  filtroEstado   = signal<PedidoEstado | 'all'>('all');
  filtroTipo     = signal<PedidoTipo | 'all'>('all');
  busqueda       = signal('');
  pedidoDetalle  = signal<Pedido | null>(null);
  showDetalle    = signal(false);
  showNuevo      = signal(false);

  // ── Formulario nuevo pedido ───────────────────────────────
  nuevoForm = {
    tipo:   'mesa' as PedidoTipo,
    mesa:   '',
    mesero: '',
    nota:   '',
    items:  [{ nombre: '', qty: 1, precio: 0 }] as ItemPedido[],
  };

  mesas   = ['Mesa 1','Mesa 2','Mesa 3','Mesa 4','Mesa 5','Mesa 6','Mesa 7','Mesa 8','Mesa 9','Mesa 10'];
  meseros = ['Carlos Mendoza','Miguel Sánchez','Ana López'];

  // ── Datos mock ────────────────────────────────────────────
  pedidos = signal<Pedido[]>([
    {
      id:'P001', mesa:'Mesa 5', tipo:'mesa', mesero:'Ana López', estado:'nuevo',
      items:[{nombre:'Ceviche Mixto',qty:2,precio:28},{nombre:'Leche de Tigre',qty:1,precio:18},{nombre:'Chicha Morada',qty:2,precio:8}],
      nota:'Sin cebolla en el ceviche', total:62, hora:'12:30', timerSeg:120,
      timeline:[{estado:'Nuevo',hora:'12:30',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P002', mesa:'Mesa 8', tipo:'mesa', mesero:'Carlos Mendoza', estado:'nuevo',
      items:[{nombre:'Tiradito Clásico',qty:3,precio:22},{nombre:'Pulpo al Olivo',qty:1,precio:35}],
      nota:'', total:101, hora:'12:38', timerSeg:480,
      timeline:[{estado:'Nuevo',hora:'12:38',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P003', mesa:'#DEL-031', tipo:'delivery', mesero:'—', estado:'nuevo',
      items:[{nombre:'Combinado Especial',qty:2,precio:38},{nombre:'Inca Kola 500ml',qty:2,precio:7}],
      nota:'', total:90, hora:'12:42', timerSeg:900,
      timeline:[{estado:'Nuevo',hora:'12:42',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P004', mesa:'Mesa 2', tipo:'mesa', mesero:'Miguel Sánchez', estado:'nuevo',
      items:[{nombre:'Ceviche Clásico',qty:1,precio:25},{nombre:'Causa Rellena',qty:2,precio:18}],
      nota:'', total:61, hora:'12:45', timerSeg:300,
      timeline:[{estado:'Nuevo',hora:'12:45',done:true},{estado:'En cocina',hora:'—',done:false},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P005', mesa:'Mesa 3', tipo:'mesa', mesero:'Carlos Mendoza', estado:'cocina',
      items:[{nombre:'Ceviche Mixto',qty:2,precio:28},{nombre:'Causa Rellena',qty:1,precio:18}],
      nota:'', total:74, hora:'12:20', timerSeg:720,
      timeline:[{estado:'Nuevo',hora:'12:20',done:true},{estado:'En cocina',hora:'12:22',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P006', mesa:'Mesa 11', tipo:'mesa', mesero:'Ana López', estado:'cocina',
      items:[{nombre:'Arroz con Mariscos',qty:2,precio:32},{nombre:'Chicha Morada',qty:2,precio:8}],
      nota:'', total:80, hora:'12:18', timerSeg:1200,
      timeline:[{estado:'Nuevo',hora:'12:18',done:true},{estado:'En cocina',hora:'12:20',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P007', mesa:'#DEL-030', tipo:'delivery', mesero:'—', estado:'cocina',
      items:[{nombre:'Combinado Especial',qty:1,precio:38}],
      nota:'', total:38, hora:'12:15', timerSeg:600,
      timeline:[{estado:'Nuevo',hora:'12:15',done:true},{estado:'En cocina',hora:'12:17',done:true},{estado:'Listo',hora:'—',done:false},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P008', mesa:'Mesa 6', tipo:'mesa', mesero:'Carlos Mendoza', estado:'listo',
      items:[{nombre:'Leche de Tigre',qty:2,precio:18},{nombre:'Tiradito Clásico',qty:1,precio:22}],
      nota:'', total:58, hora:'12:10', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'12:10',done:true},{estado:'En cocina',hora:'12:12',done:true},{estado:'Listo',hora:'12:25',done:true},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P009', mesa:'Mesa 9', tipo:'mesa', mesero:'Miguel Sánchez', estado:'listo',
      items:[{nombre:'Ceviche Clásico',qty:2,precio:25}],
      nota:'', total:50, hora:'12:05', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'12:05',done:true},{estado:'En cocina',hora:'12:07',done:true},{estado:'Listo',hora:'12:20',done:true},{estado:'Entregado',hora:'—',done:false}],
    },
    {
      id:'P010', mesa:'Mesa 1', tipo:'mesa', mesero:'Ana López', estado:'entregado',
      items:[{nombre:'Arroz con Mariscos',qty:2,precio:32}],
      nota:'', total:64, hora:'11:50', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'11:50',done:true},{estado:'En cocina',hora:'11:52',done:true},{estado:'Listo',hora:'12:05',done:true},{estado:'Entregado',hora:'12:08',done:true}],
    },
    {
      id:'P011', mesa:'Mesa 4', tipo:'mesa', mesero:'Carlos Mendoza', estado:'entregado',
      items:[{nombre:'Ceviche Mixto',qty:1,precio:28},{nombre:'Causa Rellena',qty:1,precio:18}],
      nota:'', total:46, hora:'11:40', timerSeg:0,
      timeline:[{estado:'Nuevo',hora:'11:40',done:true},{estado:'En cocina',hora:'11:42',done:true},{estado:'Listo',hora:'11:55',done:true},{estado:'Entregado',hora:'11:58',done:true}],
    },
  ]);

  // ── Computed ──────────────────────────────────────────────
  pedidosFiltrados = computed(() => {
    const q   = this.busqueda().toLowerCase();
    const est = this.filtroEstado();
    const tip = this.filtroTipo();
    return this.pedidos().filter(p =>
      (est === 'all' || p.estado === est) &&
      (tip === 'all' || p.tipo === tip) &&
      (p.mesa.toLowerCase().includes(q) || p.mesero.toLowerCase().includes(q) ||
       p.items.some(i => i.nombre.toLowerCase().includes(q)))
    );
  });

  porEstado = (e: PedidoEstado) => computed(() => this.pedidosFiltrados().filter(p => p.estado === e));

  nuevos     = this.porEstado('nuevo');
  enCocina   = this.porEstado('cocina');
  listos     = this.porEstado('listo');
  entregados = this.porEstado('entregado');

  countNuevos     = computed(() => this.pedidos().filter(p => p.estado === 'nuevo').length);
  countCocina     = computed(() => this.pedidos().filter(p => p.estado === 'cocina').length);
  countListos     = computed(() => this.pedidos().filter(p => p.estado === 'listo').length);
  countEntregados = computed(() => this.pedidos().filter(p => p.estado === 'entregado').length);
  countTotal      = computed(() => this.pedidos().length);

  totalVentas = computed(() =>
    this.pedidos().filter(p => p.estado === 'entregado').reduce((s, p) => s + p.total, 0)
  );

  // ── intervalos ─────────────────────────────────────────
  private intervalo: any;

  ngOnInit() {
    this.intervalo = setInterval(() => {
      this.pedidos.update(list => list.map(p =>
        (p.estado === 'nuevo' || p.estado === 'cocina') && p.timerSeg > 0
          ? { ...p, timerSeg: p.timerSeg + 1 }
          : p
      ));
    }, 1000);
  }
  
  ngOnDestroy() {
    clearInterval(this.intervalo);
  }
  
  // ── Timer display ─────────────────────────────────────────
  timerDisplay(seg: number): string {
    const m = Math.floor(seg / 60).toString().padStart(2, '0');
    const s = (seg % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  timerClass(seg: number, estado: PedidoEstado): string {
    if (estado !== 'nuevo' && estado !== 'cocina') return '';
    if (seg <= 120)  return 'timer-urgent';
    if (seg <= 480)  return 'timer-warn';
    return 'timer-ok';
  }

  // ── Acciones ──────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar()  { this.sidebarCollapsed.update(v => !v); }
  toggleStats()    { this.statsMenuOpen.update(v => !v); }
  logout()         { this.router.navigate(['/login']); }
  toggleVista()    { this.vista.update(v => v === 'kanban' ? 'lista' : 'kanban'); }

  abrirDetalle(p: Pedido) {
    this.pedidoDetalle.set(p);
    this.showDetalle.set(true);
  }
  cerrarDetalle() { this.showDetalle.set(false); }

  avanzarEstado(id: string, nuevoEstado: PedidoEstado) {
    const hora = new Date().toLocaleTimeString('es-PE', { hour:'2-digit', minute:'2-digit' });
    const mapaTimeline: Record<PedidoEstado, string> = {
      cocina:    'En cocina',
      listo:     'Listo',
      entregado: 'Entregado',
      nuevo:     'Nuevo',
      cancelado: 'Cancelado',
    };
    this.pedidos.update(list => list.map(p => {
      if (p.id !== id) return p;
      const timeline = p.timeline.map(t =>
        t.estado === mapaTimeline[nuevoEstado] ? { ...t, hora, done: true } : t
      );
      return { ...p, estado: nuevoEstado, timeline };
    }));
    if (this.pedidoDetalle()?.id === id) {
      const updated = this.pedidos().find(p => p.id === id);
      if (updated) this.pedidoDetalle.set(updated);
    }
  }

  cancelarPedido(id: string) {
    this.avanzarEstado(id, 'cancelado');
    this.cerrarDetalle();
  }

  // Nuevo pedido
  abrirNuevo()   { this.showNuevo.set(true); }
  cerrarNuevo()  { this.showNuevo.set(false); }

  agregarItem()  { this.nuevoForm.items.push({ nombre:'', qty:1, precio:0 }); }
  quitarItem(i: number) { if (this.nuevoForm.items.length > 1) this.nuevoForm.items.splice(i, 1); }

  totalNuevo = () => this.nuevoForm.items.reduce((s, i) => s + i.qty * i.precio, 0);

  crearPedido() {
    if (!this.nuevoForm.mesa || !this.nuevoForm.items[0].nombre) return;
    const hora = new Date().toLocaleTimeString('es-PE', { hour:'2-digit', minute:'2-digit' });
    const id   = `P${String(this.pedidos().length + 1).padStart(3, '0')}`;
    const p: Pedido = {
      id, mesa: this.nuevoForm.mesa, tipo: this.nuevoForm.tipo,
      mesero: this.nuevoForm.mesero || '—', estado: 'nuevo',
      items: [...this.nuevoForm.items], nota: this.nuevoForm.nota,
      total: this.totalNuevo(), hora, timerSeg: 0,
      timeline: [
        { estado:'Nuevo',      hora, done:true  },
        { estado:'En cocina',  hora:'—', done:false },
        { estado:'Listo',      hora:'—', done:false },
        { estado:'Entregado',  hora:'—', done:false },
      ],
    };
    this.pedidos.update(list => [p, ...list]);
    this.nuevoForm = { tipo:'mesa', mesa:'', mesero:'', nota:'', items:[{nombre:'',qty:1,precio:0}] };
    this.cerrarNuevo();
  }

  getEstadoLabel(e: PedidoEstado): string {
    return { nuevo:'Nuevo', cocina:'En cocina', listo:'Listo', entregado:'Entregado', cancelado:'Cancelado' }[e];
  }
  getEstadoClass(e: PedidoEstado): string {
    return { nuevo:'badge-nuevo', cocina:'badge-cocina', listo:'badge-listo', entregado:'badge-entregado', cancelado:'badge-cancelado' }[e];
  }
}