import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

export type Periodo = 'week' | 'month' | 'quarter';

export interface Method { id: string; label: string; icon: string; emoji: string; color: string; }
export interface Transaction {
  id: string; table: string; type: string; method: string;
  amount: number; time: string; waiter: string;
}

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule, 
    MatIconModule, 
    MatButtonModule, 
    MatRippleModule, 
    MatTooltipModule
  ],
  templateUrl: './pagos.component.html',
  styleUrl:    './pagos.component.css',
})
export class PagosComponent {
  private router    = inject(Router);
  private sanitizer = inject(DomSanitizer);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(true);
  activeRoute      = signal('est-pagos');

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
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'  },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'  },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'   },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros' },
  ];
  navVistas = [{ id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' }];

  
  // ── Datos ─────────────────────────────────────────────────
  readonly METHODS: Method[] = [
    { id:'cash',  label:'Efectivo',     icon:'payments',        emoji:'💵', color:'#7C4DFF' },
    { id:'card',  label:'Tarjeta',      icon:'credit_card',     emoji:'💳', color:'#00897B' },
    { id:'yape',  label:'Yape',         icon:'phone_iphone',    emoji:'📱', color:'#FF6D00' },
    { id:'plin',  label:'Plin',         icon:'phone_iphone',    emoji:'📲', color:'#0288D1' },
    { id:'trans', label:'Transferencia',icon:'account_balance', emoji:'🏦', color:'#AD1457' },
  ];

  readonly PERIOD_DATA: Record<Periodo, any> = {
    week: {
      total: 8470, label: 'Esta semana',
      methods: { cash:38, card:32, yape:18, plin:8, trans:4 },
      delta:   { cash:+2, card:-1, yape:+5, plin:+8, trans:-3 },
      trend: {
        labels: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],
        cash:  [40,38,36,39,37,38,38], card:  [30,32,33,31,32,32,32],
        yape:  [18,19,20,19,20,18,18], plin:  [8,7,7,8,8,8,8], trans: [4,4,4,3,3,4,4],
      },
      ticketAvg: { cash:24, card:31, yape:22, plin:20, trans:38 },
    },
    month: {
      total: 34820, label: 'Este mes',
      methods: { cash:36, card:34, yape:20, plin:7, trans:3 },
      delta:   { cash:-2, card:+3, yape:+9, plin:+12, trans:0 },
      trend: {
        labels: ['S1','S2','S3','S4'],
        cash:  [39,38,36,36], card:  [31,32,33,34],
        yape:  [17,19,21,20], plin:  [9,8,7,7], trans: [4,3,3,3],
      },
      ticketAvg: { cash:24, card:31, yape:22, plin:20, trans:38 },
    },
    quarter: {
      total: 98400, label: 'Trimestre',
      methods: { cash:35, card:35, yape:21, plin:6, trans:3 },
      delta:   { cash:-5, card:+7, yape:+18, plin:+22, trans:-1 },
      trend: {
        labels: ['Ene','Feb','Mar'],
        cash:  [40,38,35], card:  [30,33,35],
        yape:  [17,20,21], plin:  [9,6,6], trans: [4,3,3],
      },
      ticketAvg: { cash:23, card:32, yape:21, plin:19, trans:40 },
    },
  };

  readonly STACKED_DATA = [
    { month:'Oct', total:26800, cash:40, card:31, yape:17, plin:8, trans:4 },
    { month:'Nov', total:24900, cash:38, card:32, yape:18, plin:8, trans:4 },
    { month:'Dic', total:26300, cash:37, card:32, yape:19, plin:8, trans:4 },
    { month:'Ene', total:29500, cash:38, card:32, yape:18, plin:8, trans:4 },
    { month:'Feb', total:34820, cash:36, card:34, yape:20, plin:7, trans:3 },
    { month:'Mar', total:8470,  cash:36, card:34, yape:20, plin:7, trans:3 },
  ];

  readonly TRANSACTIONS: Transaction[] = [
    { id:'P042', table:'Mesa 5',    type:'mesa',     method:'cash',  amount:68,  time:'14:32', waiter:'Carlos Ríos' },
    { id:'P041', table:'Mesa 3',    type:'mesa',     method:'yape',  amount:45,  time:'14:18', waiter:'Ana López'   },
    { id:'P040', table:'#DEL-031',  type:'delivery', method:'card',  amount:92,  time:'14:05', waiter:'—'           },
    { id:'P039', table:'Mesa 8',    type:'mesa',     method:'plin',  amount:34,  time:'13:58', waiter:'Carlos Ríos' },
    { id:'P038', table:'Mesa 2',    type:'mesa',     method:'card',  amount:115, time:'13:44', waiter:'Ana López'   },
    { id:'P037', table:'#DEL-030',  type:'delivery', method:'yape',  amount:58,  time:'13:30', waiter:'—'           },
    { id:'P036', table:'Mesa 11',   type:'mesa',     method:'cash',  amount:82,  time:'13:21', waiter:'Carlos Ríos' },
    { id:'P035', table:'Mesa 6',    type:'mesa',     method:'trans', amount:140, time:'13:10', waiter:'Ana López'   },
    { id:'P034', table:'Mesa 1',    type:'mesa',     method:'card',  amount:76,  time:'12:58', waiter:'Carlos Ríos' },
    { id:'P033', table:'Mesa 9',    type:'mesa',     method:'yape',  amount:29,  time:'12:45', waiter:'Ana López'   },
    { id:'P032', table:'#DEL-029',  type:'delivery', method:'card',  amount:104, time:'12:33', waiter:'—'           },
    { id:'P031', table:'Mesa 4',    type:'mesa',     method:'cash',  amount:55,  time:'12:20', waiter:'Carlos Ríos' },
    { id:'P030', table:'Mesa 7',    type:'mesa',     method:'plin',  amount:48,  time:'12:08', waiter:'Ana López'   },
    { id:'P029', table:'Mesa 12',   type:'mesa',     method:'cash',  amount:37,  time:'11:55', waiter:'Carlos Ríos' },
    { id:'P028', table:'#DEL-028',  type:'delivery', method:'yape',  amount:72,  time:'11:40', waiter:'—'           },
  ];

  // ── Estado ────────────────────────────────────────────────
  periodo    = signal<Periodo>('month');
  txFilter   = signal('all');
  txSearch   = signal('');
  txPage     = signal(0);
  TX_PAGE_SIZE = 10;
  showExportModal = signal(false);
  selectedExportFmt = signal('excel');

  // ── Computed ──────────────────────────────────────────────
  periodData = computed(() => this.PERIOD_DATA[this.periodo()]);

  methodKpis = computed(() => {
    const d = this.periodData();
    return this.METHODS.map(m => ({
      ...m,
      pct:   d.methods[m.id] as number,
      amt:   Math.round(d.total * d.methods[m.id] / 100),
      delta: d.delta[m.id] as number,
      dir:   d.delta[m.id] > 0 ? 'up' : d.delta[m.id] < 0 ? 'down' : 'flat',
    }));
  });

  ticketAvgMax = computed(() => Math.max(...Object.values(this.periodData().ticketAvg) as number[]));

  filteredTx = computed(() => {
    return this.TRANSACTIONS.filter(t => {
      const matchMethod = this.txFilter() === 'all' || t.method === this.txFilter();
      const q = this.txSearch().toLowerCase();
      const matchSearch = !q || t.id.toLowerCase().includes(q) || t.table.toLowerCase().includes(q);
      return matchMethod && matchSearch;
    });
  });

  txPaged = computed(() => {
    const all = this.filteredTx();
    const start = this.txPage() * this.TX_PAGE_SIZE;
    return all.slice(start, start + this.TX_PAGE_SIZE);
  });

  txTotalPages = computed(() => Math.ceil(this.filteredTx().length / this.TX_PAGE_SIZE));
  txPageArray() { return Array.from({ length: this.txTotalPages() }, (_, i) => i); }

  txInfo = computed(() => {
    const start = this.txPage() * this.TX_PAGE_SIZE + 1;
    const end   = Math.min((this.txPage() + 1) * this.TX_PAGE_SIZE, this.filteredTx().length);
    return `Mostrando ${start}–${end} de ${this.filteredTx().length}`;
  });

  // ── SVG computed ─────────────────────────────────────────
  donutSvg = computed((): SafeHtml => {
    const d  = this.periodData();
    const cx = 90, cy = 90, R = 72, r = 44;
    let startAngle = -Math.PI / 2;
    let slices = '';
    this.METHODS.forEach(m => {
      const pct   = d.methods[m.id] / 100;
      const angle = pct * 2 * Math.PI;
      const end   = startAngle + angle;
      const x1 = cx + R * Math.cos(startAngle); const y1 = cy + R * Math.sin(startAngle);
      const x2 = cx + R * Math.cos(end);         const y2 = cy + R * Math.sin(end);
      const ix1= cx + r * Math.cos(startAngle);  const iy1= cy + r * Math.sin(startAngle);
      const ix2= cx + r * Math.cos(end);          const iy2= cy + r * Math.sin(end);
      const large = angle > Math.PI ? 1 : 0;
      slices += `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)} L${ix2.toFixed(2)},${iy2.toFixed(2)} A${r},${r} 0 ${large},0 ${ix1.toFixed(2)},${iy1.toFixed(2)} Z" fill="${m.color}" opacity=".88"/>`;
      startAngle = end;
    });
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg width="180" height="180" viewBox="0 0 180 180" style="flex-shrink:0">${slices}
        <text x="${cx}" y="${cy-6}"  text-anchor="middle" font-size="14" font-family="Plus Jakarta Sans" font-weight="800" fill="#1C1B1F">S/ ${(d.total/1000).toFixed(1)}k</text>
        <text x="${cx}" y="${cy+10}" text-anchor="middle" font-size="9"  font-family="Plus Jakarta Sans" fill="#79747E">${d.label}</text>
      </svg>`
    );
  });

  trendSvg = computed((): SafeHtml => {
    const d = this.periodData();
    const tr = d.trend;
    const n  = tr.labels.length;
    const W  = 600, H = 180, padL = 36, padR = 10, padT = 12, padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const px = (i: number) => padL + i * (plotW / Math.max(n - 1, 1));
    const py = (v: number) => padT + plotH - (v / 45) * plotH;

    const gridLines = [0, 10, 20, 30, 40].map(v =>
      `<line x1="${padL}" y1="${py(v)}" x2="${W - padR}" y2="${py(v)}" stroke="#E8E0F0" stroke-width="1"/>
       <text x="${padL - 5}" y="${py(v) + 3}" font-size="8" font-family="Plus Jakarta Sans" fill="#79747E" font-weight="600" text-anchor="end">${v}%</text>`
    ).join('');

    const series = this.METHODS.map(m => {
      const data = tr[m.id] as number[];
      const pts  = data.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
      const area = data.map((_, i) => `${px(i).toFixed(1)},${(padT + plotH).toFixed(1)}`).reverse();
      const dots = data.map((v, i) =>
        `<circle cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="3.5" fill="${m.color}" stroke="white" stroke-width="1.5"/>`
      ).join('');
      return `<defs><linearGradient id="tg${m.id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${m.color}" stop-opacity=".12"/>
        <stop offset="100%" stop-color="${m.color}" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="M ${pts.join(' L ')} L ${area.join(' L ')} Z" fill="url(#tg${m.id})"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="${m.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}`;
    }).join('');

    const xLabels = tr.labels.map((lbl: string, i: number) =>
      `<text x="${px(i).toFixed(1)}" y="${H - 6}" font-size="9" font-family="Plus Jakarta Sans" font-weight="700" fill="#79747E" text-anchor="middle">${lbl}</text>`
    ).join('');

    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg viewBox="0 0 ${W} ${H}" class="chart-svg">${gridLines}${series}${xLabels}</svg>`
    );
  });

  // ── Helpers ───────────────────────────────────────────────
  methodOf(id: string): Method { return this.METHODS.find(m => m.id === id) || this.METHODS[0]; }
  deltaIcon(d: number): string { return d > 0 ? 'arrow_upward' : d < 0 ? 'arrow_downward' : 'remove'; }
  deltaSign(d: number): string { return d > 0 ? '+' : ''; }
  ticketPct(id: string): number {
    const max = this.ticketAvgMax();
    return Math.round((this.periodData().ticketAvg[id] / max) * 100);
  }
  stackedPct(month: any, id: string): number { return month[id] as number; }
  stackedH(pct: number): string { return `${pct * 1.4}px`; }

  // ── Controles ─────────────────────────────────────────────
  setPeriodo(p: Periodo)    { this.periodo.set(p); }
  setTxFilter(v: string)    { this.txFilter.set(v); this.txPage.set(0); }
  setTxSearch(v: string)    { this.txSearch.set(v); this.txPage.set(0); }
  highlightMethod(id: string) { this.txFilter.set(id); this.txPage.set(0); }
  setExportFmt(fmt: string) { this.selectedExportFmt.set(fmt); }
  prevTxPage() { if (this.txPage() > 0) this.txPage.update(p => p - 1); }
  nextTxPage() { if (this.txPage() < this.txTotalPages() - 1) this.txPage.update(p => p + 1); }
  goTxPage(p: number) { this.txPage.set(p); }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }
}