import { Component, inject, signal, computed, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

export type Periodo = 'day' | 'week' | 'month';
export type ChartTipo = 'bar' | 'line';

export interface KPI {
  icon: string; iconCls: string; label: string;
  val: string; badge: string; dir: 'up' | 'down' | 'flat'; vs: string;
}

export interface FilaTabla {
  fecha: string; isToday: boolean; isWeekend: boolean;
  pedidos: number; ventas: number; ticket: number;
  prev: number; delta: number;
}

export interface ComparePeriodo {
  periodo: string; val: number; delta: string; dir: 'up' | 'down' | 'flat';
}

export interface WeekdayData {
  day: string; avg: number;
}

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './ventas.component.html',
  styleUrl:    './ventas.component.css',
})
export class VentasComponent implements OnInit, AfterViewInit {
  private router    = inject(Router);
  private sanitizer = inject(DomSanitizer);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(true);
  activeRoute      = signal('est-ventas');
  selectedExportFmt = signal('excel');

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
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/estadisticas'  },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'        },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'         },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros' },
  ];
  navVistas = [
    { id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' },
  ];

  // ── Estado ────────────────────────────────────────────────
  periodo   = signal<Periodo>('week');
  chartTipo = signal<ChartTipo>('bar');
  tablePage = signal(0);
  PAGE_SIZE = 7;

  showDateModal   = signal(false);
  showExportModal = signal(false);
  dateFrom = '2025-02-01';
  dateTo   = '2025-02-28';
  dateRangeLabel = signal('1 Feb — 28 Feb 2025');

  tooltip = signal<{ visible: boolean; x: number; y: number; label: string; val: string }>({
    visible: false, x: 0, y: 0, label: '', val: ''
  });

  
  
  
  // ── Datos ─────────────────────────────────────────────────
  readonly PERIODS: Record<Periodo, { kpis: KPI[]; chart: any; tableTitle: string; table: FilaTabla[] }> = {
    day: {
      kpis: [
        { icon:'attach_money', iconCls:'purple', label:'Ingresos hoy',    val:'S/ 1,240', badge:'+14%', dir:'up',   vs:'vs. ayer' },
        { icon:'shopping_bag', iconCls:'green',  label:'Pedidos hoy',     val:'47',       badge:'+8%',  dir:'up',   vs:'vs. ayer' },
        { icon:'receipt',      iconCls:'orange', label:'Ticket promedio', val:'S/ 26',    badge:'+5%',  dir:'up',   vs:'vs. ayer' },
        { icon:'schedule',     iconCls:'cyan',   label:'Hora pico',       val:'13:00',    badge:'Estable', dir:'flat', vs:'1–2 pm' },
      ],
      chart: {
        title: 'Ingresos por hora — Hoy',
        sub:   'Viernes 7 Mar 2025',
        labels: ['9h','10h','11h','12h','13h','14h','15h','16h','17h','18h','19h','20h'],
        series: [
          { name:'Ingresos', color:'#7C4DFF', data:[45,80,130,210,310,280,190,120,85,60,140,180] },
        ],
      },
      tableTitle: 'Desglose por hora',
      table: (() => {
        const hrs   = ['9:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00'];
        const ventas  = [45,80,130,210,310,280,190,120,85,60,140,180];
        const pedidos = [2,3,5,8,12,10,7,5,3,2,5,7];
        const prev    = [40,70,120,190,280,255,175,110,80,55,130,165];
        return hrs.map((h,i) => ({
          fecha: h, isToday: false, isWeekend: false,
          pedidos: pedidos[i], ventas: ventas[i],
          ticket: Math.round(ventas[i]/pedidos[i]),
          prev: prev[i], delta: Math.round(((ventas[i]-prev[i])/prev[i])*100),
        }));
      })(),
    },
    week: {
      kpis: [
        { icon:'attach_money', iconCls:'purple', label:'Ingresos semana', val:'S/ 8,470',  badge:'+12%', dir:'up', vs:'vs. sem. anterior' },
        { icon:'shopping_bag', iconCls:'green',  label:'Pedidos semana',  val:'312',        badge:'+5%',  dir:'up', vs:'vs. sem. anterior' },
        { icon:'receipt',      iconCls:'orange', label:'Ticket promedio', val:'S/ 27',      badge:'+7%',  dir:'up', vs:'vs. sem. anterior' },
        { icon:'emoji_events', iconCls:'cyan',   label:'Mejor día',       val:'Sábado',     badge:'S/ 1,840', dir:'up', vs:'el más alto' },
      ],
      chart: {
        title: 'Ingresos diarios — Esta semana',
        sub:   'Lun 3 Mar → Dom 9 Mar 2025',
        labels: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],
        series: [
          { name:'Esta semana',     color:'#7C4DFF', data:[820,760,910,980,1120,1840,1040] },
          { name:'Semana anterior', color:'#B39DDB', data:[740,700,830,900,1000,1600,960]  },
        ],
      },
      tableTitle: 'Esta semana',
      table: (() => {
        const days    = ['Lun 3','Mar 4','Mié 5','Jue 6','Vie 7','Sáb 8','Dom 9'];
        const ventas  = [820,760,910,980,1120,1840,1040];
        const prev    = [740,700,830,900,1000,1600,960];
        const pedidos = [30,28,34,36,42,68,38];
        return days.map((d,i) => ({
          fecha: d, isToday: i===4, isWeekend: i>=5,
          pedidos: pedidos[i], ventas: ventas[i],
          ticket: Math.round(ventas[i]/pedidos[i]),
          prev: prev[i], delta: Math.round(((ventas[i]-prev[i])/prev[i])*100),
        }));
      })(),
    },
    month: {
      kpis: [
        { icon:'attach_money', iconCls:'purple', label:'Ingresos del mes', val:'S/ 34,820', badge:'+18%', dir:'up', vs:'vs. mes anterior' },
        { icon:'shopping_bag', iconCls:'green',  label:'Pedidos del mes',  val:'1,284',      badge:'+11%', dir:'up', vs:'vs. mes anterior' },
        { icon:'receipt',      iconCls:'orange', label:'Ticket promedio',  val:'S/ 27',      badge:'+6%',  dir:'up', vs:'vs. mes anterior' },
        { icon:'trending_up',  iconCls:'cyan',   label:'Mejor semana',     val:'Sem 3',      badge:'+22%', dir:'up', vs:'la más alta' },
      ],
      chart: {
        title: 'Ingresos semanales — Febrero 2025',
        sub:   '1 Feb → 28 Feb 2025',
        labels: ['Sem 1','Sem 2','Sem 3','Sem 4'],
        series: [
          { name:'Feb 2025', color:'#7C4DFF', data:[7800,8200,10100,8720] },
          { name:'Ene 2025', color:'#B39DDB', data:[6900,7400,8800,7200]  },
        ],
      },
      tableTitle: 'Febrero 2025',
      table: (() => {
        const semanas = ['Semana 1 (1–7 Feb)','Semana 2 (8–14 Feb)','Semana 3 (15–21 Feb)','Semana 4 (22–28 Feb)'];
        const ventas  = [7800,8200,10100,8720];
        const prev    = [6900,7400,8800,7200];
        const pedidos = [287,302,372,323];
        return semanas.map((w,i) => ({
          fecha: w, isToday: false, isWeekend: false,
          pedidos: pedidos[i], ventas: ventas[i],
          ticket: Math.round(ventas[i]/pedidos[i]),
          prev: prev[i], delta: Math.round(((ventas[i]-prev[i])/prev[i])*100),
        }));
      })(),
    },
  };

  readonly WEEKDAY_DATA: WeekdayData[] = [
    { day:'Lun', avg:812  }, { day:'Mar', avg:748  }, { day:'Mié', avg:876  },
    { day:'Jue', avg:944  }, { day:'Vie', avg:1088 }, { day:'Sáb', avg:1720 },
    { day:'Dom', avg:980  },
  ];

  readonly COMPARE_DATA: ComparePeriodo[] = [
    { periodo:'Feb 2025', val:34820, delta:'+18%', dir:'up'   },
    { periodo:'Ene 2025', val:29500, delta:'+12%', dir:'up'   },
    { periodo:'Dic 2024', val:26300, delta:'+8%',  dir:'up'   },
    { periodo:'Nov 2024', val:24380, delta:'-2%',  dir:'down' },
    { periodo:'Oct 2024', val:24900, delta:'+3%',  dir:'up'   },
  ];

  // ── Computed ──────────────────────────────────────────────
  kpis        = computed(() => this.PERIODS[this.periodo()].kpis);
  chartCfg    = computed(() => this.PERIODS[this.periodo()].chart);
  tableTitle  = computed(() => this.PERIODS[this.periodo()].tableTitle);
  tableRows   = computed(() => this.PERIODS[this.periodo()].table);
  tablePaged  = computed(() => {
    const all = this.tableRows();
    const start = this.tablePage() * this.PAGE_SIZE;
    return all.slice(start, start + this.PAGE_SIZE);
  });
  totalPages  = computed(() => Math.ceil(this.tableRows().length / this.PAGE_SIZE));
  tableInfo   = computed(() => {
    const start = this.tablePage() * this.PAGE_SIZE + 1;
    const end   = Math.min((this.tablePage() + 1) * this.PAGE_SIZE, this.tableRows().length);
    return `Mostrando ${start}–${end} de ${this.tableRows().length}`;
  });

  weekdayMax = computed(() => Math.max(...this.WEEKDAY_DATA.map(d => d.avg)));
  compareMax = computed(() => Math.max(...this.COMPARE_DATA.map(d => d.val)));

  // ── SVG charts ────────────────────────────────────────────
  chartSvg = signal('');

  readonly W=700; readonly H=180;
  readonly padL=56; readonly padR=12; readonly padT=24; readonly padB=30;

  get plotW() { return this.W - this.padL - this.padR; }
  get plotH() { return this.H - this.padT - this.padB; }

  scaleY(v: number, maxV: number): number {
    return this.padT + this.plotH - (v / maxV) * this.plotH;
  }

  buildChart(): SafeHtml {
    const cfg  = this.chartCfg();
    const tipo = this.chartTipo();
    const svg  = tipo === 'bar' ? this.buildBar(cfg) : this.buildLine(cfg);
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  buildBar(cfg: any): string {
    const allVals = cfg.series.flatMap((s: any) => s.data as number[]);
    const maxV = Math.max(...allVals) * 1.12;
    const n = cfg.labels.length;
    const groupW = this.plotW / n;
    const barW = Math.max(8, (groupW / cfg.series.length) * 0.68);
    const gap  = (groupW - barW * cfg.series.length) / 2;

    const gridLines = Array.from({ length: 5 }, (_, i) => {
      const v = maxV * (i / 4);
      const y = this.scaleY(v, maxV);
      const lbl = v >= 1000 ? `S/ ${(v / 1000).toFixed(1)}k` : `S/ ${Math.round(v)}`;
      return `<line x1="${this.padL}" y1="${y}" x2="${this.W - this.padR}" y2="${y}" stroke="#E8E0F0" stroke-width="1"/>
              <text x="${this.padL - 6}" y="${y + 3}" font-size="8" font-family="Plus Jakarta Sans" fill="#79747E" font-weight="600" text-anchor="end">${lbl}</text>`;
    }).join('');

    const bars = cfg.series.map((s: any, si: number) =>
      cfg.labels.map((lbl: string, i: number) => {
        const x    = this.padL + i * groupW + gap + si * barW;
        const barH = (s.data[i] / maxV) * this.plotH;
        const y    = this.padT + this.plotH - barH;
        const rx   = Math.min(5, barW / 2);
        const op   = si === 0 ? 1 : 0.45;
        return `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" fill="${s.color}" rx="${rx}" opacity="${op}" data-i="${i}" data-si="${si}"/>`;
      }).join('')
    ).join('');

    const xLabels = cfg.labels.map((lbl: string, i: number) => {
      const cx = this.padL + i * groupW + groupW / 2;
      return `<text x="${cx}" y="${this.H - 8}" font-size="9" font-family="Plus Jakarta Sans" font-weight="700" fill="#79747E" text-anchor="middle">${lbl}</text>`;
    }).join('');

    return `<svg class="chart-svg" viewBox="0 0 ${this.W} ${this.H}">${gridLines}${bars}${xLabels}</svg>`;
  }

  buildLine(cfg: any): string {
    const allVals = cfg.series.flatMap((s: any) => s.data as number[]);
    const maxV = Math.max(...allVals) * 1.12;
    const n = cfg.labels.length;
    const xStep = this.plotW / (Math.max(n - 1, 1));
    const px = (i: number) => this.padL + i * xStep;
    const py = (v: number) => this.scaleY(v, maxV);

    const gridLines = Array.from({ length: 5 }, (_, i) => {
      const v = maxV * (i / 4);
      const y = py(v);
      const lbl = v >= 1000 ? `S/ ${(v / 1000).toFixed(1)}k` : `S/ ${Math.round(v)}`;
      return `<line x1="${this.padL}" y1="${y}" x2="${this.W - this.padR}" y2="${y}" stroke="#E8E0F0" stroke-width="1"/>
              <text x="${this.padL - 6}" y="${y + 3}" font-size="8" font-family="Plus Jakarta Sans" fill="#79747E" font-weight="600" text-anchor="end">${lbl}</text>`;
    }).join('');

    const seriesSvg = cfg.series.map((s: any, si: number) => {
      const pts = s.data.map((v: number, i: number) => `${px(i)},${py(v)}`).join(' ');
      const areaBot = s.data.map((_: any, i: number) => `${px(i)},${this.padT + this.plotH}`).reverse().join(' ');
      const op = si === 0 ? 1 : 0.6;
      const sw = si === 0 ? 2.5 : 1.8;
      const dots = s.data.map((v: number, i: number) =>
        `<circle cx="${px(i)}" cy="${py(v)}" r="4" fill="${s.color}" stroke="white" stroke-width="2" opacity="${op}"/>`
      ).join('');
      return `<defs><linearGradient id="lg${si}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.color}" stop-opacity="${si===0?.18:.08}"/>
        <stop offset="100%" stop-color="${s.color}" stop-opacity="0"/>
      </linearGradient></defs>
      <path d="M ${pts} L ${areaBot} Z" fill="url(#lg${si})"/>
      <polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>
      ${dots}`;
    }).join('');

    const xLabels = cfg.labels.map((lbl: string, i: number) =>
      `<text x="${px(i)}" y="${this.H - 8}" font-size="9" font-family="Plus Jakarta Sans" font-weight="700" fill="#79747E" text-anchor="middle">${lbl}</text>`
    ).join('');

    return `<svg class="chart-svg" viewBox="0 0 ${this.W} ${this.H}">${gridLines}${seriesSvg}${xLabels}</svg>`;
  }

  weekdayPct(avg: number): number {
    return Math.round((avg / this.weekdayMax()) * 100);
  }
  comparePct(val: number): number {
    return Math.round((val / this.compareMax()) * 100);
  }

  // ── Controles ─────────────────────────────────────────────
  setPeriodo(p: Periodo) { this.periodo.set(p); this.tablePage.set(0); }
  setChartTipo(t: ChartTipo) { this.chartTipo.set(t); }
  prevPage() { if (this.tablePage() > 0) this.tablePage.update(p => p - 1); }
  nextPage() { if (this.tablePage() < this.totalPages() - 1) this.tablePage.update(p => p + 1); }
  setExportFmt(fmt: string) { this.selectedExportFmt.set(fmt); }
  goPage(p: number) { this.tablePage.set(p); }
  pageArray() { return Array.from({ length: this.totalPages() }, (_, i) => i); }

  applyDateRange() {
    const fmt = (d: string) => { const p = d.split('-'); return `${p[2]}/${p[1]}/${p[0]}`; };
    if (this.dateFrom && this.dateTo) this.dateRangeLabel.set(`${fmt(this.dateFrom)} — ${fmt(this.dateTo)}`);
    this.showDateModal.set(false);
  }

  formatVal(v: number): string {
    return v >= 1000 ? `S/ ${v.toLocaleString('es-PE')}` : `S/ ${v}`;
  }

  getDeltaIcon(delta: number): string {
    return delta > 0 ? 'arrow_upward' : delta < 0 ? 'arrow_downward' : 'remove';
  }

  getDeltaDir(delta: number): string {
    return delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
  }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }

  ngOnInit() {}
  ngAfterViewInit() {}
}