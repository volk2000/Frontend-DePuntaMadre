import { Component, signal, computed, inject, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

export type OrderStatus = 'new' | 'prep' | 'ready';

export interface OrderItem  { qty: number; name: string; obs: string | null; }
export interface Order {
  id: number; code: string; mesa: string; waiter: string;
  items: OrderItem[]; status: OrderStatus;
  createdAt: number; startedAt: number | null; readyAt: number | null;
}
export interface Toast { id: number; msg: string; type: 'new'|'prep'|'ready'; icon: string; }

@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './cocina.component.html',
  styleUrl:    './cocina.component.css',
})
export class CocinaComponent implements OnInit, OnDestroy {
  private router = inject(Router);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('cocina');

  navPrincipal = [
    { id:'dashboard',  label:'Dashboard',  icon:'dashboard',        ruta:'/dashboard' },
    { id:'pedidos',    label:'Pedidos',     icon:'receipt_long',     ruta:'/pedidos', badge: 4 },
    { id:'mesas',      label:'Mesas',       icon:'table_restaurant', ruta:'/mesas' },
  ];
  navGestion = [
    { id:'inventario', label:'Inventario',  icon:'inventory_2',  ruta:'/inventario' },
    { id:'usuarios',   label:'Usuarios',    icon:'group',        ruta:'/usuarios' },
  ];
  navEstadisticas = [
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'  },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'  },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'   },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros' },
  ];
  navAnalisis = [
    { id:'satisfaccion', label:'Satisfacción',  icon:'star_rate',   ruta:'/satisfaccion' },
    { id:'proyecciones', label:'Proyecciones',  icon:'trending_up', ruta:'/proyecciones' },
  ];
  navVistas = [
    { id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' },
  ];

  // ── Estado UI ─────────────────────────────────────────────
  soundOn       = signal(true);
  clockStr      = signal('--:--:--');
  selectedId    = signal<number | null>(null);
  detailOpen    = signal(false);
  toasts        = signal<Toast[]>([]);
  orders        = signal<Order[]>([]);
  private toastCounter = 0;
  private orderCounter = 100;
  private simIdx = 0;
  private intervals: ReturnType<typeof setInterval>[] = [];
  private timeouts:  ReturnType<typeof setTimeout>[]  = [];
  private actx: AudioContext | null = null;

  // ── Plantillas simulador ──────────────────────────────────
  private readonly SIM_TEMPLATES = [
    { mesa:'Mesa 2',  waiter:'María T.',  items:[{qty:2,name:'Ceviche Clásico',obs:null},{qty:1,name:'Chicha Morada',obs:null}] },
    { mesa:'Mesa 6',  waiter:'Pedro S.',  items:[{qty:1,name:'Arroz con Mariscos',obs:'Sin almejas'},{qty:1,name:'Tiradito Nikkei',obs:null}] },
    { mesa:'Mesa 4',  waiter:'Ana L.',    items:[{qty:3,name:'Leche de Tigre',obs:'Sin ají'},{qty:2,name:'Inca Kola',obs:null}] },
    { mesa:'Mesa 8',  waiter:'Carlos R.', items:[{qty:1,name:'Parihuela',obs:null},{qty:2,name:'Chicharrón de Calamar',obs:null}] },
    { mesa:'Mesa 10', waiter:'María T.',  items:[{qty:2,name:'Pulpo al Olivo',obs:null},{qty:1,name:'Causa Limeña',obs:null}] },
  ];

  // ── Datos iniciales ───────────────────────────────────────
  private readonly INIT_ORDERS = [
    { mesa:'Mesa 3',  waiter:'Ana L.',    items:[{qty:2,name:'Ceviche Clásico',obs:null},{qty:1,name:'Leche de Tigre',obs:'Sin ají'},{qty:2,name:'Inca Kola',obs:null}],    minutesAgo:14, status:'prep'  as OrderStatus },
    { mesa:'Mesa 7',  waiter:'Carlos R.', items:[{qty:1,name:'Parihuela',obs:null},{qty:1,name:'Causa Limeña',obs:'Sin aceituna'},{qty:1,name:'Chicha Morada',obs:null}],    minutesAgo:4,  status:'new'   as OrderStatus },
    { mesa:'Mesa 1',  waiter:'María T.',  items:[{qty:3,name:'Ceviche Mixto',obs:null},{qty:2,name:'Chicharrón de Calamar',obs:null}],                                      minutesAgo:22, status:'ready' as OrderStatus },
    { mesa:'Mesa 5',  waiter:'Pedro S.',  items:[{qty:1,name:'Tiradito Nikkei',obs:null},{qty:1,name:'Arroz con Mariscos',obs:'Sin almejas'}],                              minutesAgo:9,  status:'prep'  as OrderStatus },
    { mesa:'Mesa 9',  waiter:'Ana L.',    items:[{qty:2,name:'Pulpo al Olivo',obs:null},{qty:1,name:'Ceviche Clásico',obs:null}],                                           minutesAgo:2,  status:'new'   as OrderStatus },
    { mesa:'Mesa 11', waiter:'Carlos R.', items:[{qty:1,name:'Causa Limeña',obs:null},{qty:1,name:'Leche de Tigre',obs:null}],                                              minutesAgo:28, status:'ready' as OrderStatus },
  ];

  // ── Computed ──────────────────────────────────────────────
  newOrders   = computed(() => this.orders().filter(o => o.status === 'new') .sort((a,b) => a.createdAt - b.createdAt));
  prepOrders  = computed(() => this.orders().filter(o => o.status === 'prep').sort((a,b) => (a.startedAt??0) - (b.startedAt??0)));
  readyOrders = computed(() => this.orders().filter(o => o.status === 'ready').sort((a,b) => (b.readyAt??0) - (a.readyAt??0)));
  selectedOrder = computed(() => this.orders().find(o => o.id === this.selectedId()) ?? null);

  // ── Lifecycle ─────────────────────────────────────────────
  ngOnInit() {
    this.orders.set(this.INIT_ORDERS.map(d => this.makeOrder(d)));
    this.intervals.push(setInterval(() => this.tickClock(), 1000));
    this.intervals.push(setInterval(() => this.tickTimers(), 1000));
    this.tickClock();
    const t1 = setTimeout(() => { this.simNewOrder(); this.scheduleNext(); }, 9000);
    this.timeouts.push(t1);
  }

  ngOnDestroy() {
    this.intervals.forEach(clearInterval);
    this.timeouts.forEach(clearTimeout);
  }

  // ── Helpers ───────────────────────────────────────────────
  makeOrder(d: any): Order {
    const id  = ++this.orderCounter;
    const now = Date.now();
    return {
      id, code: `#${id}`,
      mesa: d.mesa, waiter: d.waiter, items: d.items,
      status: d.status || 'new',
      createdAt: now - (d.minutesAgo || 0) * 60000,
      startedAt: (d.status === 'prep' || d.status === 'ready') ? now - (d.minutesAgo - 2) * 60000 : null,
      readyAt:   d.status === 'ready' ? now - 60000 : null,
    };
  }

  elapsedStr(ms: number): string {
    const s = Math.floor((Date.now() - ms) / 1000);
    return `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;
  }

  timerCls(ms: number, status: OrderStatus): string {
    const m = (Date.now() - ms) / 60000;
    if (status === 'prep' && m > 15) return 'danger';
    if (status === 'prep' && m > 10) return 'warn';
    if (status === 'new'  && m > 5)  return 'warn';
    return 'ok';
  }

  isUrgent(o: Order): boolean {
    const ref = o.status === 'prep' ? o.startedAt! : o.createdAt;
    return this.timerCls(ref, o.status) === 'danger';
  }

  timerRef(o: Order): number {
    return o.status === 'prep' ? (o.startedAt ?? o.createdAt) : o.createdAt;
  }

  timerLabel(o: Order): string {
    return o.status === 'prep' ? 'preparando' : 'espera';
  }

  totalQty(o: Order): number { return o.items.reduce((s, i) => s + i.qty, 0); }

  previewItems(o: Order): OrderItem[] { return o.items.slice(0, 3); }
  extraItems(o: Order): number { return Math.max(0, o.items.length - 3); }

  isSelected(o: Order): boolean { return o.id === this.selectedId(); }

  waitMin(o: Order):  number { return Math.floor((Date.now() - o.createdAt) / 60000); }
  prepMin(o: Order):  number | null { return o.startedAt ? Math.floor((Date.now() - o.startedAt) / 60000) : null; }
  waitCls(o: Order):  string { const m = this.waitMin(o); return m > 15 ? 'danger' : m > 8 ? 'warn' : 'ok'; }
  prepCls(o: Order):  string { const m = this.prepMin(o) ?? 0; return m > 12 ? 'danger' : m > 8 ? 'warn' : 'ok'; }

  statusLabel(status: OrderStatus): string {
    return { new: 'Nuevo', prep: 'En preparación', ready: 'Listo ✓' }[status];
  }

  rankClass(i: number): string { return i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'rank-n'; }

  timelineStepClass(step: 'recibido'|'prep'|'listo', o: Order): string {
    if (step === 'recibido') return 'done';
    if (step === 'prep')  return o.status === 'ready' ? 'done' : o.status === 'prep' ? 'active' : '';
    if (step === 'listo') return o.status === 'ready' ? 'done' : '';
    return '';
  }

  timelineLineClass(line: 1|2, o: Order): string {
    if (line === 1) return ['prep','ready'].includes(o.status) ? 'done' : '';
    if (line === 2) return o.status === 'ready' ? 'done' : '';
    return '';
  }

  // ── Reloj ─────────────────────────────────────────────────
  tickClock() {
    const d = new Date();
    this.clockStr.set(
      `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`
    );
  }

  // ── Timers en vivo (fuerza re-render cada segundo) ────────
  private timerTick = signal(0);
  tickTimers() { this.timerTick.update(v => v + 1); }
  // Computed que depende del tick para actualizar timers
  getElapsed(o: Order): string { this.timerTick(); return this.elapsedStr(this.timerRef(o)); }
  getTimerCls(o: Order): string { this.timerTick(); return this.timerCls(this.timerRef(o), o.status); }
  getIsUrgent(o: Order): boolean { this.timerTick(); return this.isUrgent(o); }
  getWaitMin(o: Order):  number  { this.timerTick(); return this.waitMin(o); }
  getPrepMin(o: Order):  number | null { this.timerTick(); return this.prepMin(o); }
  getWaitCls(o: Order):  string  { this.timerTick(); return this.waitCls(o); }
  getPrepCls(o: Order):  string  { this.timerTick(); return this.prepCls(o); }

  // ── Acciones ──────────────────────────────────────────────
  startOrder(id: number, event?: Event) {
    event?.stopPropagation();
    this.orders.update(list => list.map(o =>
      o.id === id && o.status === 'new'
        ? { ...o, status: 'prep' as OrderStatus, startedAt: Date.now() }
        : o
    ));
    const o = this.orders().find(x => x.id === id);
    if (o) this.addToast(`${o.mesa} en preparación`, 'prep', 'outdoor_grill');
  }

  readyOrder(id: number, event?: Event) {
    event?.stopPropagation();
    this.orders.update(list => list.map(o =>
      o.id === id && o.status === 'prep'
        ? { ...o, status: 'ready' as OrderStatus, readyAt: Date.now() }
        : o
    ));
    const o = this.orders().find(x => x.id === id);
    if (o) this.addToast(`${o.mesa} — ¡listo para servir!`, 'ready', 'done_all');
  }

  acceptAll() {
    const list = this.orders().filter(o => o.status === 'new');
    this.orders.update(all => all.map(o =>
      o.status === 'new' ? { ...o, status: 'prep' as OrderStatus, startedAt: Date.now() } : o
    ));
    if (list.length) this.addToast(`${list.length} pedidos iniciados`, 'prep', 'outdoor_grill');
  }

  clearReady() {
    const n = this.orders().filter(o => o.status === 'ready').length;
    this.orders.update(all => all.filter(o => o.status !== 'ready'));
    const sel = this.selectedOrder();
    if (sel && sel.status === 'ready') this.closeDetail();
    if (n) this.addToast(`${n} pedido${n > 1 ? 's' : ''} retirado${n > 1 ? 's' : ''}`, 'ready', 'check_circle');
  }

  // ── Panel detalle ─────────────────────────────────────────
  selectOrder(id: number) {
    this.selectedId.set(id);
    this.detailOpen.set(true);
  }

  closeDetail() {
    this.detailOpen.set(false);
    this.selectedId.set(null);
  }

  // ── Simulador ─────────────────────────────────────────────
  simNewOrder() {
    const tpl = this.SIM_TEMPLATES[this.simIdx++ % this.SIM_TEMPLATES.length];
    const o   = this.makeOrder({ ...tpl, minutesAgo: 0, status: 'new' });
    this.orders.update(all => [...all, o]);
    this.addToast(`Nuevo pedido — ${o.mesa}`, 'new', 'fiber_new');
    if (this.soundOn()) this.beep();
  }

  scheduleNext() {
    const t = setTimeout(() => { this.simNewOrder(); this.scheduleNext(); }, 22000 + Math.random() * 16000);
    this.timeouts.push(t);
  }

  // ── Sonido ────────────────────────────────────────────────
  toggleSound() { this.soundOn.update(v => !v); }

  beep() {
    try {
      if (!this.actx) this.actx = new AudioContext();
      const o = this.actx.createOscillator();
      const g = this.actx.createGain();
      o.connect(g); g.connect(this.actx.destination);
      o.frequency.value = 880; o.type = 'sine';
      g.gain.setValueAtTime(.12, this.actx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, this.actx.currentTime + .35);
      o.start(); o.stop(this.actx.currentTime + .35);
    } catch(e) {}
  }

  // ── Toasts ────────────────────────────────────────────────
  addToast(msg: string, type: 'new'|'prep'|'ready', icon: string) {
    const id = ++this.toastCounter;
    this.toasts.update(t => [...t, { id, msg, type, icon }]);
    setTimeout(() => this.toasts.update(t => t.filter(x => x.id !== id)), 3200);
  }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }

  trackById(_: number, o: Order) { return o.id; }
  trackByToastId(_: number, t: Toast) { return t.id; }
}