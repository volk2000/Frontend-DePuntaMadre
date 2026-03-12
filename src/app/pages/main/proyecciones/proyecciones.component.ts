import { Component, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
export type Period = 'week' | 'month' | 'quarter';

export interface KpiCard { eyebrow: string; val: string; unit?: string; delta: string; dir: 'up'|'down'|'flat'; sub: string; }
export interface PlatoProy { name: string; emoji: string; units: number; revenue: number; delta: number; color: string; }
export interface Alert { type: 'warning'|'info'|'success'; icon: string; title: string; body: string; }
export interface WeekRow { day: string; today: boolean; orders: number; sales: number; vs: number; }

@Component({
  selector: 'app-proyecciones',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './proyecciones.component.html',
  styleUrl:    './proyecciones.component.css',
})
export class ProyeccionesComponent {
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer); 


  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(true);
  activeRoute      = signal('proyecciones');
  showExportModal  = signal(false);
  exportFmt        = signal<'Excel'|'PDF'|'CSV'>('Excel');

  navPrincipal = [
    { id:'dashboard',  label:'Dashboard',  icon:'dashboard',        ruta:'/dashboard' },
    { id:'pedidos',    label:'Pedidos',     icon:'receipt_long',     ruta:'/pedidos', badge: 4 },
    { id:'mesas',      label:'Mesas',       icon:'table_restaurant', ruta:'/mesas' },
  ];
  navGestion = [
    { id:'inventario', label:'Inventario',  icon:'inventory_2',      ruta:'/inventario' },
    { id:'usuarios',   label:'Usuarios',    icon:'group',            ruta:'/usuarios' },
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

  // ── Período ───────────────────────────────────────────────
  period = signal<Period>('month');

  // ── Datos mock ────────────────────────────────────────────
  private readonly PERIOD_CONFIG: Record<Period, {
    label: string; days: number; nextLabel: string;
    kpis: KpiCard[];
    actual: number[]; forecast: number[];
    forecastLow: (number|null)[]; forecastHigh: (number|null)[];
    xLabels: string[]; xFutureFrom: number;
    meta: number; realAcum: number;
    weekRows: WeekRow[];
  }> = {
    week: {
      label: '7 días', nextLabel: 'próximos 3 días', days: 7,
      meta: 28000, realAcum: 21840,
      kpis: [
        { eyebrow:'Ingreso proyectado', val:'S/ 6,420',  unit:'',  delta:'+9%',  dir:'up',   sub:'Próximos 3 días' },
        { eyebrow:'Meta del período',   val:'S/ 28,000', unit:'',  delta:'—',    dir:'flat', sub:'Objetivo semanal' },
        { eyebrow:'% de cumplimiento',  val:'78%',       unit:'',  delta:'+5pp', dir:'up',   sub:'vs. semana ant.' },
      ],
      actual:  [820,780,950,990,1080,1230,1380],
      forecast:[820,780,950,990,1080,1230,1380,1250,1320,1400],
      forecastLow: [null,null,null,null,null,null,null,1100,1160,1230],
      forecastHigh:[null,null,null,null,null,null,null,1400,1480,1570],
      xLabels: ['L','M','X','J','V','S','D','L','M','X'],
      xFutureFrom: 7,
      weekRows: [
        { day:'Lunes',     today:true,  orders:42, sales:1980, vs:+8  },
        { day:'Martes',    today:false, orders:38, sales:1820, vs:+3  },
        { day:'Miércoles', today:false, orders:40, sales:1920, vs:+5  },
        { day:'Jueves',    today:false, orders:44, sales:2100, vs:+9  },
        { day:'Viernes',   today:false, orders:52, sales:2480, vs:+14 },
        { day:'Sábado',    today:false, orders:68, sales:3240, vs:+18 },
        { day:'Domingo',   today:false, orders:28, sales:1340, vs:-2  },
      ],
    },
    month: {
      label: '30 días', nextLabel: 'próximos 7 días', days: 30,
      meta: 120000, realAcum: 91440,
      kpis: [
        { eyebrow:'Ingreso proyectado', val:'S/ 18,420', unit:'',  delta:'+12%', dir:'up',   sub:'Próximos 7 días' },
        { eyebrow:'Meta del período',   val:'S/ 120k',   unit:'',  delta:'—',    dir:'flat', sub:'Objetivo mensual' },
        { eyebrow:'% de cumplimiento',  val:'76%',       unit:'',  delta:'+8pp', dir:'up',   sub:'vs. mes anterior' },
      ],
      actual:  [820,750,910,870,1050,1200,1350,900,820,780,950,1000,1100,1250,1400,880,810,770,940,990,1080,1230,1380,870,800,760,930,980,1060,1220],
      forecast:[820,750,910,870,1050,1200,1350,900,820,780,950,1000,1100,1250,1400,880,810,770,940,990,1080,1230,1380,870,800,760,930,980,1060,1220,1250,1320,1400,1180,1050,1280,1390],
      forecastLow: Array.from({length:37}, (_,i) => i < 30 ? null : [1100,1160,1230,1020,900,1120,1210][i-30]),
      forecastHigh:Array.from({length:37}, (_,i) => i < 30 ? null : [1400,1480,1570,1340,1200,1440,1570][i-30]),
      xLabels: ['1 Feb','6 Feb','11 Feb','16 Feb','21 Feb','26 Feb','3 Mar'],
      xFutureFrom: 30,
      weekRows: [
        { day:'Lunes',     today:true,  orders:42, sales:1980, vs:+8  },
        { day:'Martes',    today:false, orders:38, sales:1820, vs:+3  },
        { day:'Miércoles', today:false, orders:40, sales:1920, vs:+5  },
        { day:'Jueves',    today:false, orders:44, sales:2100, vs:+9  },
        { day:'Viernes',   today:false, orders:52, sales:2480, vs:+14 },
        { day:'Sábado',    today:false, orders:68, sales:3240, vs:+18 },
        { day:'Domingo',   today:false, orders:28, sales:1340, vs:-2  },
      ],
    },
    quarter: {
      label: 'Trimestre', nextLabel: 'próximo mes', days: 90,
      meta: 360000, realAcum: 263520,
      kpis: [
        { eyebrow:'Ingreso proyectado', val:'S/ 74,800', unit:'',  delta:'+15%', dir:'up',   sub:'Próximo mes' },
        { eyebrow:'Meta del período',   val:'S/ 360k',   unit:'',  delta:'—',    dir:'flat', sub:'Objetivo trimestral' },
        { eyebrow:'% de cumplimiento',  val:'73%',       unit:'',  delta:'+6pp', dir:'up',   sub:'vs. trim. anterior' },
      ],
      actual: Array.from({length:13}, (_,i) => 4800 + Math.round(Math.sin(i*0.8)*600)),
      forecast: Array.from({length:17}, (_,i) => i < 13 ? 4800 + Math.round(Math.sin(i*0.8)*600) : 5600 + i*120),
      forecastLow:  Array.from({length:17}, (_,i) => i < 13 ? null : 4800 + i*100),
      forecastHigh: Array.from({length:17}, (_,i) => i < 13 ? null : 6400 + i*140),
      xLabels: ['Dic S1','Dic S2','Dic S3','Dic S4','Ene S1','Ene S2','Ene S3','Ene S4','Feb S1','Feb S2','Feb S3','Feb S4','Mar S1','Mar S2','Mar S3','Mar S4','Abr S1'],
      xFutureFrom: 13,
      weekRows: [
        { day:'Semana 1',  today:true,  orders:280, sales:13440, vs:+6  },
          { day:'Semana 2',  today:false, orders:265, sales:12720, vs:+3  },
        { day:'Semana 3',  today:false, orders:295, sales:14160, vs:+9  },
        { day:'Semana 4',  today:false, orders:310, sales:14880, vs:+12 },
      ],
    },
  };

  readonly PLATOS: PlatoProy[] = [
    { name:'Ceviche Mixto',      emoji:'🐟', units:186, revenue:9300,  delta:+12, color:'#7C4DFF' },
    { name:'Leche de Tigre',     emoji:'🥛', units:142, revenue:5680,  delta:+8,  color:'#00897B' },
    { name:'Tiradito Clásico',   emoji:'🍋', units:118, revenue:5310,  delta:+5,  color:'#FF6D00' },
    { name:'Arroz con Mariscos', emoji:'🦐', units:97,  revenue:5335,  delta:-3,  color:'#0288D1' },
    { name:'Ceviche de Conchas', emoji:'🐚', units:84,  revenue:4620,  delta:+18, color:'#AD1457' },
    { name:'Pulpo al Olivo',     emoji:'🐙', units:72,  revenue:5040,  delta:+2,  color:'#7C4DFF' },
    { name:'Causa Limeña',       emoji:'🥔', units:58,  revenue:2610,  delta:-1,  color:'#00897B' },
    { name:'Sudado de Pescado',  emoji:'🍲', units:49,  revenue:3185,  delta:+7,  color:'#FF6D00' },
  ];

  readonly ALERTS: Alert[] = [
    { type:'warning', icon:'warning_amber',   title:'Alta demanda el sábado',         body:'Se proyectan 68+ pedidos entre 13:00–15:00. Considera asignar un mesero extra.' },
    { type:'info',    icon:'trending_up',     title:'Ceviche Mixto en alza',           body:'Demanda proyectada +18% respecto al mes anterior. Asegura stock de insumos clave.' },
    { type:'success', icon:'verified',        title:'Meta en camino',                  body:'Con el ritmo actual alcanzarás el 95% de la meta mensual antes del día 28.' },
    { type:'warning', icon:'inventory_2',     title:'Posible escasez de mariscos',     body:'Alta demanda proyectada podría superar el stock actual. Revisar inventario.' },
  ];

  // ── Computed ──────────────────────────────────────────────
  cfg        = computed(() => this.PERIOD_CONFIG[this.period()]);
  kpis       = computed(() => this.cfg().kpis);
  weekRows   = computed(() => this.cfg().weekRows);
  metaPct    = computed(() => Math.round((this.cfg().realAcum / this.cfg().meta) * 100));

  platosMax  = computed(() => Math.max(...this.PLATOS.map(p => p.units)));

  chartSvg   = computed((): SafeHtml => this.sanitizer.bypassSecurityTrustHtml(this.buildChartSvg()));
  sparklines = computed((): { ticket: SafeHtml; orders: SafeHtml } => {
  const raw = this.buildSparklines();
  return {
    ticket: this.sanitizer.bypassSecurityTrustHtml(raw.ticket),
    orders: this.sanitizer.bypassSecurityTrustHtml(raw.orders),
  };
});

  // ── SVG principal ─────────────────────────────────────────
  buildChartSvg(): string {
    const d = this.cfg();
    const W = 700, H = 200, padL = 8, padR = 12, padT = 14, padB = 8;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const pts   = d.forecast;
    const n     = pts.length;
    const allVals = [...pts, ...d.forecastHigh.filter(v => v != null) as number[]];
    const maxV = Math.max(...allVals) * 1.08;
    const minV = 0;

    const px = (i: number) => padL + i * (plotW / Math.max(n - 1, 1));
    const py = (v: number) => padT + plotH - ((v - minV) / (maxV - minV)) * plotH;

    // Banda de incertidumbre
    const hiPts = d.forecastHigh.map((v, i) => v != null ? `${px(i).toFixed(1)},${py(v).toFixed(1)}` : null).filter(Boolean);
    const loPts = d.forecastLow.map((v, i)  => v != null ? `${px(i).toFixed(1)},${py(v).toFixed(1)}` : null).filter(Boolean).reverse();
    const band  = hiPts.length ? `<path d="M ${hiPts.join(' L ')} L ${loPts.join(' L ')} Z" fill="rgba(124,77,255,0.12)" stroke="none"/>` : '';

    // Línea real
    const actPts = d.actual.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
    const actPath = `<path d="M ${actPts.join(' L ')}" fill="none" stroke="#651FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;

    // Línea proyección completa (punteada)
    const fctPts = pts.map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
    const fctPath = `<path d="M ${fctPts.join(' L ')}" fill="none" stroke="#B39DDB" stroke-width="2" stroke-dasharray="6 3" opacity="0.9"/>`;

    // Grid
    const gridLines = [0, 0.25, 0.5, 0.75, 1].map(f => {
      const yv = minV + (maxV - minV) * f;
      return `<line x1="${padL}" y1="${py(yv).toFixed(1)}" x2="${W - padR}" y2="${py(yv).toFixed(1)}" stroke="#E8E0F0" stroke-width="1"/>`;
    }).join('');

    // Separador "hoy"
    const sepX = px(d.xFutureFrom - 1).toFixed(1);
    const sep  = `<line x1="${sepX}" y1="${padT}" x2="${sepX}" y2="${H - padB}" stroke="#CAC4D0" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="${+sepX + 5}" y="${padT + 11}" font-size="9" font-family="Plus Jakarta Sans" font-weight="700" fill="#79747E">Hoy</text>`;

    // Área rellena real
    const areaBottom = d.actual.map((_, i) => `${px(i).toFixed(1)},${(padT + plotH).toFixed(1)}`).reverse();
    const areaPath = `<path d="M ${actPts.join(' L ')} L ${areaBottom.join(' L ')} Z" fill="url(#fg-actual)" opacity="0.35"/>`;

    // Dots
    const lastActIdx = d.actual.length - 1;
    const dots = d.actual.map((v, i) => {
      if (i !== lastActIdx && i % Math.max(1, Math.floor(n / 7)) !== 0) return '';
      return `<circle cx="${px(i).toFixed(1)}" cy="${py(v).toFixed(1)}" r="${i === lastActIdx ? 4.5 : 3}" fill="${i === lastActIdx ? '#651FFF' : '#7C4DFF'}" stroke="white" stroke-width="2"/>`;
    }).join('');

    // Punto final proyectado
    const lastFctV = pts[n - 1];
    const endDot = `<circle cx="${px(n-1).toFixed(1)}" cy="${py(lastFctV).toFixed(1)}" r="5" fill="#B39DDB" stroke="white" stroke-width="2.5"/>`;

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="200" class="chart-svg" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="fg-actual" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#7C4DFF" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#7C4DFF" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${gridLines}${band}${sep}${areaPath}${fctPath}${actPath}${dots}${endDot}
    </svg>`;
  }

  buildSparklines(): { ticket: string; orders: string } {
    const ticketVals = [38,40,42,41,44,46,48,47,49,51,48];
    const orderVals  = [260,270,285,278,290,300,312,308,315,320,312];

    const spark = (vals: number[], color: string, id: string) => {
      const W = 200, H = 40;
      const max = Math.max(...vals), min = Math.min(...vals);
      const range = max - min || 1;
      const pts = vals.map((v, i) => {
        const x = (i / (vals.length - 1)) * W;
        const y = H - ((v - min) / range) * (H - 8) - 4;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const bottom = vals.map((_, i) => `${((i / (vals.length - 1)) * W).toFixed(1)},${H}`).reverse();
      return `<svg viewBox="0 0 ${W} ${H}" class="sparkline-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sp-${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.25"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <path d="M ${pts.join(' L ')} L ${bottom.join(' L ')} Z" fill="url(#sp-${id})"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${pts[pts.length-1].split(',')[0]}" cy="${pts[pts.length-1].split(',')[1]}" r="3" fill="${color}" stroke="white" stroke-width="1.5"/>
      </svg>`;
    };

    return {
      ticket: spark(ticketVals, '#7C4DFF', 'ticket'),
      orders: spark(orderVals,  '#2E7D32', 'orders'),
    };
  }

  // ── Helpers ───────────────────────────────────────────────
  platoBarPct(units: number): number { return Math.round((units / this.platosMax()) * 100); }
  deltaIcon(d: number): string { return d > 0 ? 'arrow_upward' : d < 0 ? 'arrow_downward' : 'remove'; }
  deltaDir(d: number): string  { return d > 0 ? 'up' : d < 0 ? 'down' : 'flat'; }
  kpiIcon(dir: string): string { return dir === 'up' ? 'arrow_upward' : dir === 'down' ? 'arrow_downward' : 'remove'; }
  vsIcon(vs: number): string   { return vs > 0 ? 'arrow_upward' : vs < 0 ? 'arrow_downward' : 'remove'; }
  vsDir(vs: number): string    { return vs > 0 ? 'up' : vs < 0 ? 'down' : 'flat'; }
  vsSign(vs: number): string   { return vs > 0 ? '+' : ''; }
  maxWeekSales(): number { return Math.max(...this.weekRows().map(r => r.sales)); }
  miniBarPct(sales: number): number { return Math.round((sales / this.maxWeekSales()) * 100); }
  rankClass(i: number): string { return i === 0 ? 'rank-1' : i === 1 ? 'rank-2' : i === 2 ? 'rank-3' : 'rank-n'; }

  xLabels(): { label: string; future: boolean }[] {
    const d = this.cfg();
    const n = d.forecast.length;
    return d.xLabels.map((lbl, i) => ({
      label: lbl,
      future: (i / (d.xLabels.length - 1)) >= (d.xFutureFrom / (n - 1)),
    }));
  }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }
}