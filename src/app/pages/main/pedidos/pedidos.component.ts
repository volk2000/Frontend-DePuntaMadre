import { Component, inject, signal, computed,OnInit, OnDestroy, Signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PEDIDOS_MOCK } from '../../moks/pedidos.monk';
import { ItemPedido, Pedido } from '../_interfaces/pedido.interface';
import { PedidoEstado, PedidoTipo } from '../_types/comon.type';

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
  pedidos = signal(PEDIDOS_MOCK);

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
