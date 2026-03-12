import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router }        from '@angular/router';
import { CommonModule }  from '@angular/common';
import { FormsModule }   from '@angular/forms';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

// ── Tipos ────────────────────────────────────────────────────────
export type Period   = 'week' | 'month' | 'quarter';
export type HbarTab  = 'orders' | 'sales' | 'tables' | 'avgTime';
export type TurnType = 'Mediodía' | 'Noche';

export interface WaiterPeriodData {
  orders: number; sales: number; tables: number; avgTime: number;
}
export interface Waiter {
  id: number; name: string; initials: string; color: string; since: string;
  week: WaiterPeriodData; month: WaiterPeriodData; quarter: WaiterPeriodData;
  prevMonth: WaiterPeriodData;
  ordersTrend: number[]; salesTrend: number[]; tablesTrend: number[];
}
export interface Shift {
  wId: number; date: string; turn: TurnType;
  tables: number; orders: number; sales: number; avgTime: string;
  prev: { orders: number; sales: number };
}

@Component({
  selector: 'app-meseros',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './meseros.component.html',
  styleUrl:    './meseros.component.css',
})
export class MeserosComponent implements OnInit {
  private router = inject(Router);

  // ── Sidebar ──────────────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(true);
  activeRoute      = signal('est-meseros');

  navPrincipal = [
    { id:'dashboard', label:'Dashboard', icon:'dashboard',        ruta:'/dashboard', badge:0 },
    { id:'pedidos',   label:'Pedidos',   icon:'receipt_long',     ruta:'/pedidos',   badge:4 },
    { id:'mesas',     label:'Mesas',     icon:'table_restaurant', ruta:'/mesas',     badge:0 },
  ];
  navGestion = [
    { id:'inventario', label:'Inventario', icon:'inventory_2',     ruta:'/inventario' },
    { id:'usuarios',   label:'Usuarios',   icon:'group',           ruta:'/usuarios'   },
  ];
  navEstadisticas = [
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'  },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu',  ruta:'/platos'        },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',         ruta:'/pagos'         },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',            ruta:'/stats-meseros' },
  ];
  navAnalisis = [
    { id:'satisfaccion', label:'Satisfacción', icon:'star_rate',   ruta:'/satisfaccion' },
    { id:'proyecciones', label:'Proyecciones', icon:'trending_up', ruta:'/proyecciones' },
  ];
  navVistas = [
    { id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' },
  ];

  // ── Estado ───────────────────────────────────────────────────────
  period       = signal<Period>('month');
  hbarTab      = signal<HbarTab>('orders');
  lineMetric   = signal<'orders'|'sales'|'tables'>('orders');
  showWaiterModal = signal(false);
  showExportModal = signal(false);
  modalWaiter     = signal<Waiter | null>(null);
  exportFmt       = signal<'Excel'|'PDF'|'CSV'>('Excel');

  filterWaiterVal = 'all';
  filterTurnVal   = 'all';
  tablePage       = signal(0);
  readonly PAGE_SIZE = 8;

  tooltipVisible = signal(false);
  tooltipLabel   = signal('');
  tooltipRows    = signal<{ name: string; color: string; val: string }[]>([]);
  tooltipX       = signal(0);
  tooltipY       = signal(0);

  // ── Datos ────────────────────────────────────────────────────────
  readonly WAITERS: Waiter[] = [
    {
      id:1, name:'Ana López',    initials:'AL', color:'#7C4DFF', since:'Desde Mar 2023',
      week:     { orders:121, sales:3460,  tables:78,  avgTime:7 },
      month:    { orders:486, sales:13840, tables:312, avgTime:7 },
      quarter:  { orders:1458,sales:41520, tables:936, avgTime:7 },
      prevMonth:{ orders:441, sales:12480, tables:284, avgTime:8 },
      ordersTrend:[88,92,100,108,112,118,121,121],
      salesTrend: [3100,3200,3350,3420,3460,3480,3460,3460],
      tablesTrend:[68,72,76,80,82,85,86,78],
    },
    {
      id:2, name:'Carlos Ríos',  initials:'CR', color:'#00897B', since:'Desde Jun 2022',
      week:     { orders:115, sales:3248,  tables:74,  avgTime:6 },
      month:    { orders:460, sales:12990, tables:298, avgTime:6 },
      quarter:  { orders:1380,sales:38970, tables:894, avgTime:6 },
      prevMonth:{ orders:438, sales:12300, tables:285, avgTime:7 },
      ordersTrend:[84,88,94,102,108,112,115,115],
      salesTrend: [2900,3050,3100,3180,3220,3248,3248,3248],
      tablesTrend:[64,68,72,76,78,80,78,74],
    },
    {
      id:3, name:'María Torres', initials:'MT', color:'#FF6D00', since:'Desde Ene 2024',
      week:     { orders:86,  sales:2420,  tables:56,  avgTime:10 },
      month:    { orders:342, sales:9680,  tables:224, avgTime:10 },
      quarter:  { orders:1026,sales:29040, tables:672, avgTime:10 },
      prevMonth:{ orders:298, sales:8420,  tables:194, avgTime:11 },
      ordersTrend:[54,60,66,72,76,80,84,86],
      salesTrend: [1800,2000,2100,2200,2300,2380,2420,2420],
      tablesTrend:[38,42,46,50,52,54,55,56],
    },
    {
      id:4, name:'Pedro Salas',  initials:'PS', color:'#0288D1', since:'Desde Sep 2023',
      week:     { orders:76,  sales:2136,  tables:50,  avgTime:11 },
      month:    { orders:302, sales:8540,  tables:198, avgTime:11 },
      quarter:  { orders:906, sales:25620, tables:594, avgTime:11 },
      prevMonth:{ orders:318, sales:8980,  tables:208, avgTime:10 },
      ordersTrend:[82,80,78,76,74,74,76,76],
      salesTrend: [2300,2260,2200,2180,2160,2140,2136,2136],
      tablesTrend:[56,54,52,50,48,48,50,50],
    },
  ];

  readonly SHIFTS: Shift[] = [
    { wId:1, date:'Vie 7 Mar', turn:'Mediodía', tables:12, orders:19, sales:540, avgTime:'7 min',  prev:{orders:17,sales:480} },
    { wId:2, date:'Vie 7 Mar', turn:'Mediodía', tables:11, orders:18, sales:510, avgTime:'6 min',  prev:{orders:17,sales:490} },
    { wId:3, date:'Vie 7 Mar', turn:'Mediodía', tables:8,  orders:13, sales:368, avgTime:'10 min', prev:{orders:11,sales:312} },
    { wId:1, date:'Jue 6 Mar', turn:'Noche',    tables:14, orders:22, sales:624, avgTime:'8 min',  prev:{orders:20,sales:580} },
    { wId:4, date:'Jue 6 Mar', turn:'Noche',    tables:9,  orders:14, sales:396, avgTime:'11 min', prev:{orders:15,sales:420} },
    { wId:2, date:'Mié 5 Mar', turn:'Mediodía', tables:13, orders:20, sales:566, avgTime:'7 min',  prev:{orders:19,sales:540} },
    { wId:3, date:'Mié 5 Mar', turn:'Mediodía', tables:9,  orders:14, sales:396, avgTime:'10 min', prev:{orders:13,sales:368} },
    { wId:4, date:'Mar 4 Mar', turn:'Noche',    tables:8,  orders:12, sales:340, avgTime:'12 min', prev:{orders:14,sales:396} },
    { wId:1, date:'Mar 4 Mar', turn:'Mediodía', tables:11, orders:17, sales:482, avgTime:'8 min',  prev:{orders:16,sales:460} },
    { wId:2, date:'Lun 3 Mar', turn:'Noche',    tables:10, orders:16, sales:452, avgTime:'7 min',  prev:{orders:15,sales:428} },
    { wId:3, date:'Lun 3 Mar', turn:'Mediodía', tables:7,  orders:11, sales:312, avgTime:'11 min', prev:{orders:10,sales:285} },
    { wId:4, date:'Lun 3 Mar', turn:'Mediodía', tables:7,  orders:11, sales:310, avgTime:'12 min', prev:{orders:12,sales:340} },
  ];

  readonly METRICS = [
    { id:'orders'  as HbarTab, label:'Pedidos'  },
    { id:'sales'   as HbarTab, label:'Ventas'   },
    { id:'tables'  as HbarTab, label:'Mesas'    },
    { id:'avgTime' as HbarTab, label:'T. prom.' },
  ];

  readonly TREND_WEEKS = ['S-7','S-6','S-5','S-4','S-3','S-2','S-1','Actual'];
  readonly RANK_CLS    = ['gold','silver','bronze','normal'];
  readonly RANK_LBL    = ['1°','2°','3°','4°'];

  // Campos para modal stats
  readonly mwFields: { key: keyof WaiterPeriodData; label: string; invert: boolean; fmt: (d: WaiterPeriodData) => string }[] = [
    { key:'orders',  label:'Pedidos',      invert:false, fmt: d => String(d.orders) },
    { key:'sales',   label:'Ventas',       invert:false, fmt: d => `S/ ${(d.sales/1000).toFixed(1)}k` },
    { key:'tables',  label:'Mesas rotadas',invert:false, fmt: d => String(d.tables) },
    { key:'avgTime', label:'Tiempo prom.', invert:true,  fmt: d => `${d.avgTime} min` },
  ];

  // ── Helpers ──────────────────────────────────────────────────────
  getData(w: Waiter): WaiterPeriodData { return (w as any)[this.period()]; }

  delta(cur: number, prev: number): number {
    return Math.round(((cur - prev) / prev) * 100);
  }
  deltaDir(d: number): 'up'|'down'|'flat' { return d > 0 ? 'up' : d < 0 ? 'down' : 'flat'; }
  deltaSign(d: number): string            { return d > 0 ? '+' : ''; }

  fmtVal(metricId: string, val: number): string {
    if (metricId === 'sales')   return `S/ ${val.toLocaleString()}`;
    if (metricId === 'avgTime') return `${val} min`;
    return String(val);
  }

  sparkPoints(data: number[], W: number, H: number): string {
    const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
    return data.map((v,i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - ((v - min) / range) * (H - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  }

  getWaiter(id: number): Waiter { return this.WAITERS.find(w => w.id === id)!; }

  // ── KPI computed ─────────────────────────────────────────────────
  totalOrders = computed(() => this.WAITERS.reduce((s,w) => s + this.getData(w).orders, 0));
  totalSales  = computed(() => this.WAITERS.reduce((s,w) => s + this.getData(w).sales,  0));
  totalTables = computed(() => this.WAITERS.reduce((s,w) => s + this.getData(w).tables, 0));
  bestWaiter  = computed(() => [...this.WAITERS].sort((a,b) => this.getData(a).avgTime - this.getData(b).avgTime)[0]);
  sortedWaiters = computed(() => [...this.WAITERS].sort((a,b) => this.getData(b).orders - this.getData(a).orders));

  // ── Hbar ─────────────────────────────────────────────────────────
  hbarSorted = computed(() => {
    const tab = this.hbarTab();
    return [...this.WAITERS].sort((a,b) => {
      const va = this.getData(a)[tab] as number;
      const vb = this.getData(b)[tab] as number;
      return tab === 'avgTime' ? va - vb : vb - va;
    });
  });

  hbarPct(w: Waiter): number {
    const tab  = this.hbarTab();
    const vals = this.WAITERS.map(x => this.getData(x)[tab] as number);
    const max  = Math.max(...vals), min = Math.min(...vals);
    const val  = this.getData(w)[tab] as number;
    if (tab === 'avgTime') return Math.round((1 - (val - min) / (max - min || 1)) * 100);
    return Math.round((val / max) * 100);
  }

  hbarVal(w: Waiter): string {
    return this.fmtVal(this.hbarTab(), this.getData(w)[this.hbarTab()] as number);
  }

  // ── Line chart SVG ───────────────────────────────────────────────
  readonly SVG_W = 560; readonly SVG_H = 160;
  readonly PAD_L = 48;  readonly PAD_R = 10;
  readonly PAD_T = 10;  readonly PAD_B = 24;
  get plotW() { return this.SVG_W - this.PAD_L - this.PAD_R; }
  get plotH() { return this.SVG_H - this.PAD_T - this.PAD_B; }

  get lineTrendKey(): string {
    const m = this.lineMetric();
    return m === 'orders' ? 'ordersTrend' : m === 'sales' ? 'salesTrend' : 'tablesTrend';
  }

  get lineMaxV(): number {
    return Math.max(...this.WAITERS.flatMap(w => (w as any)[this.lineTrendKey] as number[])) * 1.1;
  }

  lineX(i: number): number { return this.PAD_L + i * (this.plotW / (this.TREND_WEEKS.length - 1)); }
  lineY(v: number): number { return this.PAD_T + this.plotH - (v / this.lineMaxV) * this.plotH; }

  linePoints(w: Waiter): string {
    const data = (w as any)[this.lineTrendKey] as number[];
    return data.map((v,i) => `${this.lineX(i).toFixed(1)},${this.lineY(v).toFixed(1)}`).join(' ');
  }

  lineAreaPath(w: Waiter): string {
    const data = (w as any)[this.lineTrendKey] as number[];
    const pts  = data.map((v,i) => `${this.lineX(i).toFixed(1)},${this.lineY(v).toFixed(1)}`);
    return `M ${pts.join(' L ')} L ${this.lineX(data.length-1).toFixed(1)},${(this.PAD_T+this.plotH).toFixed(1)} L ${this.lineX(0).toFixed(1)},${(this.PAD_T+this.plotH).toFixed(1)} Z`;
  }

  lineDots(w: Waiter): { cx: number; cy: number; i: number }[] {
    const data = (w as any)[this.lineTrendKey] as number[];
    return data.map((v,i) => ({ cx: this.lineX(i), cy: this.lineY(v), i }));
  }

  lineGridLines(): { y: number; label: string }[] {
    return [0,.25,.5,.75,1].map(f => {
      const v = f * this.lineMaxV;
      return {
        y:     this.lineY(v),
        label: this.lineMetric() === 'sales' ? `S/${(v/1000).toFixed(1)}k` : Math.round(v).toString(),
      };
    });
  }

  lineMetricLabel(): string {
    return { orders:'Pedidos', sales:'Ventas', tables:'Mesas' }[this.lineMetric()];
  }

  setLineMetric(m: 'orders'|'sales'|'tables'): void { this.lineMetric.set(m); }

  onDotHover(event: MouseEvent, idx: number, label: string, wrap: HTMLElement): void {
    const rect = wrap.getBoundingClientRect();
    this.tooltipLabel.set(label);
    this.tooltipRows.set(this.WAITERS.map(w => ({
      name:  w.name.split(' ')[0],
      color: w.color,
      val:   this.fmtVal(this.lineMetric(), ((w as any)[this.lineTrendKey] as number[])[idx]),
    })));
    this.tooltipX.set(event.clientX - rect.left);
    this.tooltipY.set(event.clientY - rect.top - 110);
    this.tooltipVisible.set(true);
  }
  onDotLeave(): void { this.tooltipVisible.set(false); }

  // ── Tabla turnos ─────────────────────────────────────────────────
  get filteredShifts(): Shift[] {
    return this.SHIFTS.filter(s => {
      const matchW = this.filterWaiterVal === 'all' || s.wId === Number(this.filterWaiterVal);
      const matchT = this.filterTurnVal   === 'all' || s.turn === this.filterTurnVal;
      return matchW && matchT;
    });
  }

  pagedShifts = computed(() => {
    const start = this.tablePage() * this.PAGE_SIZE;
    return this.filteredShifts.slice(start, start + this.PAGE_SIZE);
  });

  get totalPages(): number { return Math.ceil(this.filteredShifts.length / this.PAGE_SIZE); }
  pageRange(): number[]    { return Array.from({ length: this.totalPages }, (_,i) => i); }

  tableInfo = computed(() => {
    const total = this.filteredShifts.length;
    const start = this.tablePage() * this.PAGE_SIZE + 1;
    const end   = Math.min((this.tablePage() + 1) * this.PAGE_SIZE, total);
    return `Mostrando ${start}–${end} de ${total} turnos`;
  });

  shiftDelta(s: Shift): number { return this.delta(s.orders, s.prev.orders); }
  onFilterChange():     void   { this.tablePage.set(0); }
  changePage(d: number): void  { this.tablePage.update(p => Math.max(0, Math.min(p + d, this.totalPages - 1))); }
  goPage(p: number):     void  { this.tablePage.set(p); }

  // ── Modal mesero ─────────────────────────────────────────────────
  openWaiterModal(w: Waiter): void { this.modalWaiter.set(w); this.showWaiterModal.set(true); }
  closeWaiterModal():          void { this.showWaiterModal.set(false); this.modalWaiter.set(null); }

  filterFromModal(): void {
    const w = this.modalWaiter();
    if (w) { this.filterWaiterVal = String(w.id); this.tablePage.set(0); }
    this.closeWaiterModal();
  }

  mwData = computed(() => {
    const w = this.modalWaiter(); return w ? (w as any)[this.period()] as WaiterPeriodData : null;
  });

  mwDelta(field: keyof WaiterPeriodData, invert = false): number {
    const w = this.modalWaiter(); if (!w) return 0;
    const d = (w as any)[this.period()] as WaiterPeriodData;
    const p = w.prevMonth;
    const raw = this.delta(d[field] as number, p[field] as number);
    return invert ? -raw : raw;
  }

  mwPeriodLabel(): string {
    return { week:'Esta semana', month:'Este mes', quarter:'Trimestre' }[this.period()];
  }

  mwSparkPts(): string {
    const w = this.modalWaiter(); return w ? this.sparkPoints(w.ordersTrend, 440, 50) : '';
  }

  mwSparkArea(): string {
    const w = this.modalWaiter(); if (!w) return '';
    const data = w.ordersTrend;
    const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
    const pts = data.map((v,i) => {
      const x = (i/(data.length-1))*440;
      const y = 50 - ((v-min)/range)*44 - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return `M ${pts.join(' L ')} L 440,56 L 0,56 Z`;
  }

  mwSparkDots(): { x: string; y: string }[] {
    const w = this.modalWaiter(); if (!w) return [];
    const data = w.ordersTrend;
    const min = Math.min(...data), max = Math.max(...data), range = max - min || 1;
    return data.map((v,i) => ({
      x: ((i/(data.length-1))*440).toFixed(1),
      y: (50 - ((v-min)/range)*44 - 3).toFixed(1),
    }));
  }

  mwInsightDir = computed((): 'up'|'down'|'flat' => {
    const d = this.mwDelta('orders');
    return d > 4 ? 'up' : d < -4 ? 'down' : 'flat';
  });

  mwInsightText = computed(() => {
    const name = this.modalWaiter()?.name ?? '';
    return {
      up:   `<strong>Rendimiento en alza.</strong> ${name} ha aumentado sus pedidos este período.`,
      down: `<strong>Rendimiento a la baja.</strong> Los pedidos de ${name} han disminuido respecto al período anterior.`,
      flat: `<strong>Rendimiento estable.</strong> ${name} mantiene un nivel constante de atención.`,
    }[this.mwInsightDir()];
  });

  // ── Controles generales ──────────────────────────────────────────
  setPeriod(p: Period): void { this.period.set(p); this.tablePage.set(0); }

  // ── Sidebar ──────────────────────────────────────────────────────
  navigate(ruta: string): void { this.router.navigate([ruta]); }
  toggleSidebar():        void { this.sidebarCollapsed.update(v => !v); }
  toggleStats():          void { this.statsMenuOpen.update(v => !v); }
  logout():               void { this.router.navigate(['/login']); }

  ngOnInit(): void {}
}