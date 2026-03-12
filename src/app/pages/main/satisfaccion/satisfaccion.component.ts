import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';

/* ── Tipos ─────────────────────────────────────────────────── */
export type Period = 'week' | 'month' | 'quarter';

export interface Review {
  id:          number;
  name:        string;
  initials:    string;
  avatarColor: string;
  score:       number;
  food:        number;
  service:     number;
  speed:       number;
  ambience:    number;
  overall:     number;
  comment:     string | null;
  waiterId:    number;
  time:        string;
  mesa:        string;
}

export interface Waiter {
  id:       number;
  name:     string;
  initials: string;
  color:    string;
}

export interface Dim {
  id:    string;
  label: string;
  icon:  string;
  color: string;
}

export interface NpsData {
  promoters:   number;
  passives:    number;
  detractors:  number;
  score:       number;
}

export interface TrendData {
  labels: string[];
  values: number[];
}

export interface TooltipInfo {
  visible: boolean;
  label:   string;
  value:   string;
  x:       number;
  y:       number;
}

/* ── Constantes ─────────────────────────────────────────────── */
const DIMS: Dim[] = [
  { id:'food',     label:'Calidad de la comida', icon:'restaurant',             color:'#7C4DFF' },
  { id:'service',  label:'Atención del mesero',  icon:'person',                 color:'#00897B' },
  { id:'speed',    label:'Tiempo de espera',      icon:'schedule',               color:'#FF6D00' },
  { id:'ambience', label:'Ambiente del local',    icon:'storefront',             color:'#0288D1' },
  { id:'overall',  label:'Experiencia general',   icon:'sentiment_satisfied_alt',color:'#AD1457' },
];

const WAITERS: Waiter[] = [
  { id:1, name:'Ana López',    initials:'AL', color:'#7C4DFF' },
  { id:2, name:'Carlos Ríos',  initials:'CR', color:'#00897B' },
  { id:3, name:'María Torres', initials:'MT', color:'#FF6D00' },
  { id:4, name:'Pedro Salas',  initials:'PS', color:'#0288D1' },
];

const NAMES = ['Carlos M.','Sofía R.','Diego P.','Valentina T.','Miguel A.','Lucía F.','Roberto E.','Ana C.','Jorge L.','Patricia V.','Andrés N.','Daniela S.','Fernando O.','Isabel Q.','Pablo H.'];
const AVATAR_COLORS = ['#7C4DFF','#00897B','#FF6D00','#0288D1','#AD1457','#5D4037','#00838F'];
const COMMENTS = [
  'El ceviche mixto estaba espectacular, muy fresco. El servicio fue atento y rápido.',
  'Buena atención, aunque el tiempo de espera fue un poco largo. La comida compensó todo.',
  'El ambiente es muy agradable, música tranquila y buena iluminación. Volveré seguro.',
  'Excelente experiencia en general. El mesero muy amable y conocía muy bien el menú.',
  'La leche de tigre estaba increíble. Solo mejoraría un poco la rapidez del servicio.',
  'Todo muy bien, especialmente la atención. Se nota que el personal está bien capacitado.',
  null, null, null,
];

function makeReview(id: number): Review {
  const food     = +( 3.5 + Math.random()*1.5).toFixed(1);
  const service  = +( 3.5 + Math.random()*1.5).toFixed(1);
  const speed    = +( 3   + Math.random()*2  ).toFixed(1);
  const ambience = +( 3.5 + Math.random()*1.5).toFixed(1);
  const overall  = +((food+service+speed+ambience)/4).toFixed(1);
  const score    = Math.round(overall);
  const hrs      = [12,13,14,19,20,21][id%6];
  const mins     = (id*17)%60;
  const days     = ['Hoy','Ayer','Mar 5','Mié 4','Jue 3','Vie 2'][id%6];
  const nm       = NAMES[id % NAMES.length];
  return {
    id, name: nm,
    initials: nm.split(' ').map((w:string)=>w[0]).join('').slice(0,2),
    avatarColor: AVATAR_COLORS[id % AVATAR_COLORS.length],
    score, food, service, speed, ambience, overall,
    comment: COMMENTS[id % COMMENTS.length] as string | null,
    waiterId: [1,2,3,4][id % 4],
    time: `${days} · ${hrs}:${String(mins).padStart(2,'0')}`,
    mesa: `Mesa ${(id%12)+1}`,
  };
}

const ALL_REVIEWS: Review[] = Array.from({length:42}, (_, i) => makeReview(i));

const DIM_SCORES: Record<Period, Record<string,number>> = {
  week:    { food:4.4, service:4.3, speed:3.8, ambience:4.5, overall:4.2 },
  month:   { food:4.5, service:4.4, speed:3.9, ambience:4.6, overall:4.3 },
  quarter: { food:4.3, service:4.2, speed:3.7, ambience:4.4, overall:4.1 },
};
const DIM_DELTAS: Record<Period, Record<string,number>> = {
  week:    { food:+3, service:+5, speed:-2, ambience:+1, overall:+2 },
  month:   { food:+5, service:+7, speed:+3, ambience:+4, overall:+4 },
  quarter: { food:+2, service:+3, speed:-4, ambience:+2, overall:+1 },
};
const TREND_DATA: Record<Period, TrendData> = {
  week:    { labels:['L','M','X','J','V','S','D'],  values:[4.1,4.0,4.2,4.3,4.3,4.5,4.4] },
  month:   { labels:['S1','S2','S3','S4'],           values:[4.1,4.2,4.4,4.3] },
  quarter: { labels:['Ene','Feb','Mar'],             values:[4.0,4.2,4.3] },
};
const NPS_DATA: Record<Period, NpsData> = {
  week:    { promoters:58, passives:28, detractors:14, score:44 },
  month:   { promoters:62, passives:26, detractors:12, score:50 },
  quarter: { promoters:55, passives:30, detractors:15, score:40 },
};
const WAITER_SCORES: Record<Period, number[]> = {
  week:    [4.8, 4.5, 4.2, 3.9],
  month:   [4.8, 4.5, 4.2, 3.9],
  quarter: [4.7, 4.4, 4.1, 3.8],
};
const PERIOD_LABEL: Record<Period, string> = {
  week:'Esta semana', month:'Este mes', quarter:'Trimestre',
};
const REVIEW_PAGE_SIZE = 5;

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
═══════════════════════════════════════════════════════════════ */
@Component({
  selector: 'app-satisfaccion',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './satisfaccion.component.html',
  styleUrl:    './satisfaccion.component.css',
})
export class SatisfaccionComponent implements OnInit {
  private router = inject(Router);

  /* ── Sidebar ──────────────────────────────────────────────── */
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('satisfaccion');

  navPrincipal = [
    { id:'dashboard', label:'Dashboard', icon:'dashboard',        ruta:'/dashboard' },
    { id:'pedidos',   label:'Pedidos',   icon:'receipt_long',     ruta:'/pedidos', badge:4 },
    { id:'mesas',     label:'Mesas',     icon:'table_restaurant', ruta:'/mesas' },
  ];
  navGestion = [
    { id:'inventario', label:'Inventario', icon:'inventory_2', ruta:'/inventario' },
    { id:'usuarios',   label:'Usuarios',   icon:'group',       ruta:'/usuarios'   },
  ];
  navAnalisis = [
    { id:'satisfaccion', label:'Satisfacción', icon:'star_rate',   ruta:'/satisfaccion' },
    { id:'proyecciones', label:'Proyecciones', icon:'trending_up', ruta:'/proyecciones' },
  ];
  navEstadisticas = [
    { id:'est-ventas',  label:'Ventas',          icon:'show_chart',      ruta:'/ventas'   },
    { id:'est-platos',  label:'Por plato',        icon:'restaurant_menu', ruta:'/platos'   },
    { id:'est-pagos',   label:'Por tipo de pago', icon:'payments',        ruta:'/pagos'    },
    { id:'est-meseros', label:'Por mesero',       icon:'badge',           ruta:'/meseros'  },
  ];
  navVistas = [
    { id:'cocina', label:'Cocina', icon:'outdoor_grill', ruta:'/cocina' },
  ];

  /* ── Estado módulo ────────────────────────────────────────── */
  period        = signal<Period>('month');
  reviewFilter  = signal<'all'|number>('all');
  reviewPage    = signal(0);
  showReviewModal  = signal(false);
  showExportModal  = signal(false);
  modalReview      = signal<Review|null>(null);
  exportFmt        = signal<'Excel'|'PDF'|'CSV'>('Excel');
  tooltip          = signal<TooltipInfo>({ visible:false, label:'', value:'', x:0, y:0 });

  /* ── Datos expuestos ──────────────────────────────────────── */
  dims    = DIMS;
  waiters = WAITERS;

  /* ── Computed ─────────────────────────────────────────────── */
  periodLabel = computed(() => PERIOD_LABEL[this.period()]);

  dimScores = computed(() => DIM_SCORES[this.period()]);
  dimDeltas = computed(() => DIM_DELTAS[this.period()]);
  trendData = computed(() => TREND_DATA[this.period()]);
  npsData   = computed(() => NPS_DATA[this.period()]);
  waiterScores = computed(() => WAITER_SCORES[this.period()]);

  totalReviews = computed(() => {
    const mult: Record<Period,number> = { week:.25, month:1, quarter:3 };
    return Math.round(ALL_REVIEWS.length * mult[this.period()]);
  });

  /* KPIs */
  bestDim  = computed(() => [...DIMS].sort((a,b) => this.dimScores()[b.id] - this.dimScores()[a.id])[0]);
  worstDim = computed(() => [...DIMS].sort((a,b) => this.dimScores()[a.id] - this.dimScores()[b.id])[0]);

  /* Score hero distribución */
  scoreDist = computed(() => {
    const total = this.totalReviews();
    return [
      { stars:5, count:Math.round(total*.36) },
      { stars:4, count:Math.round(total*.38) },
      { stars:3, count:Math.round(total*.14) },
      { stars:2, count:Math.round(total*.08) },
      { stars:1, count:Math.round(total*.04) },
    ];
  });

  scoreDistPct = computed(() => {
    const total = this.totalReviews();
    return this.scoreDist().map(d => ({ ...d, pct: Math.round((d.count / total) * 100) }));
  });

  /* NPS gauge paths */
  npsGaugeSvg = computed(() => {
    const n = this.npsData();
    const cx=90, cy=90, R=70;
    const toAngle = (pct: number) => -Math.PI + (pct/100)*Math.PI;
    const arc = (from: number, to: number, color: string) => {
      const x1=cx+R*Math.cos(from), y1=cy+R*Math.sin(from);
      const x2=cx+R*Math.cos(to),   y2=cy+R*Math.sin(to);
      const large=(to-from)>Math.PI?1:0;
      return `<path d="M${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${large},1 ${x2.toFixed(2)},${y2.toFixed(2)}" fill="none" stroke="${color}" stroke-width="14" stroke-linecap="round"/>`;
    };
    const needle = toAngle((n.score+100)/2);
    const nx = cx+R*0.8*Math.cos(needle), ny = cy+R*0.8*Math.sin(needle);
    const clr = n.score>=50 ? '#2E7D32' : n.score>=0 ? '#E65100' : '#B3261E';
    return `
      ${arc(toAngle(0),           toAngle(n.detractors),                '#FFCDD2')}
      ${arc(toAngle(n.detractors),toAngle(n.detractors+n.passives),     '#FFF9C4')}
      ${arc(toAngle(n.detractors+n.passives), toAngle(100),             '#C8E6C9')}
      <line x1="${cx}" y1="${cy}" x2="${nx.toFixed(2)}" y2="${ny.toFixed(2)}" stroke="#1C1B1F" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="5" fill="#1C1B1F"/>
      <text x="${cx}" y="${cy-16}" text-anchor="middle" font-size="20" font-family="Plus Jakarta Sans" font-weight="800" fill="${clr}">${n.score}</text>
      <text x="${cx}" y="${cy-3}"  text-anchor="middle" font-size="9"  font-family="Plus Jakarta Sans" fill="#49454F">NPS</text>
    `;
  });

  npsBreakdown = computed(() => {
    const n = this.npsData();
    return [
      { label:'Promotores',  pct:n.promoters,   fill:'#2E7D32' },
      { label:'Neutrales',   pct:n.passives,    fill:'#E65100' },
      { label:'Detractores', pct:n.detractors,  fill:'#B3261E' },
    ];
  });

  /* Waiter scores con ancho% */
  waiterRows = computed(() =>
    this.waiters.map((w,i) => ({
      ...w,
      score: this.waiterScores()[i],
      pct:   Math.round((this.waiterScores()[i]/5)*100),
    }))
  );

  /* Trend SVG */
  readonly SVG_W=560; readonly SVG_H=150;
  readonly PAD_L=40;  readonly PAD_R=10;
  readonly PAD_T=10;  readonly PAD_B=24;

  trendPts = computed(() => {
    const td = this.trendData();
    const n  = td.labels.length;
    const plotW = this.SVG_W - this.PAD_L - this.PAD_R;
    const plotH = this.SVG_H - this.PAD_T - this.PAD_B;
    const px = (i:number) => this.PAD_L + i*(plotW/(n-1));
    const py = (v:number) => this.PAD_T + plotH - ((v-3)/(5-3))*plotH;
    const pts = td.values.map((v,i) => ({ x:px(i), y:py(v), v, label:td.labels[i] }));
    return pts;
  });

  trendPolyline = computed(() =>
    this.trendPts().map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  );

  trendArea = computed(() => {
    const pts = this.trendPts();
    const plotBottom = this.PAD_T + (this.SVG_H - this.PAD_T - this.PAD_B);
    const fwd = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ');
    const rev = [...pts].reverse().map(p => `${p.x.toFixed(1)},${plotBottom.toFixed(1)}`).join(' L ');
    return `M ${fwd} L ${rev} Z`;
  });

  trendGridLines = computed(() => {
    const plotH = this.SVG_H - this.PAD_T - this.PAD_B;
    return [3,3.5,4,4.5,5].map(v => ({
      y: this.PAD_T + plotH - ((v-3)/(5-3))*plotH,
      label: String(v),
    }));
  });

  /* Reviews filtradas */
  filteredReviews = computed(() => {
    const f = this.reviewFilter();
    if (f === 'all') return ALL_REVIEWS;
    return ALL_REVIEWS.filter(r => Math.round(r.overall) === f);
  });

  reviewCounts = computed(() => ({
    all: ALL_REVIEWS.length,
    5: ALL_REVIEWS.filter(r=>Math.round(r.overall)===5).length,
    4: ALL_REVIEWS.filter(r=>Math.round(r.overall)===4).length,
    3: ALL_REVIEWS.filter(r=>Math.round(r.overall)===3).length,
    2: ALL_REVIEWS.filter(r=>Math.round(r.overall)===2).length,
    1: ALL_REVIEWS.filter(r=>Math.round(r.overall)===1).length,
  }));

  pagedReviews = computed(() => {
    const start = this.reviewPage() * REVIEW_PAGE_SIZE;
    return this.filteredReviews().slice(start, start + REVIEW_PAGE_SIZE);
  });

  reviewTotalPages = computed(() => Math.ceil(this.filteredReviews().length / REVIEW_PAGE_SIZE));

  reviewInfo = computed(() => {
    const start = this.reviewPage() * REVIEW_PAGE_SIZE + 1;
    const end   = Math.min(start + REVIEW_PAGE_SIZE - 1, this.filteredReviews().length);
    return `Mostrando ${start}–${end} de ${this.filteredReviews().length}`;
  });

  pageNumbers = computed(() => Array.from({length: this.reviewTotalPages()}, (_,i) => i));

  /* ── Helpers ──────────────────────────────────────────────── */
  ngOnInit() {}

  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar() { this.sidebarCollapsed.update(v => !v); }
  toggleStats()   { this.statsMenuOpen.update(v => !v); }
  logout()        { this.router.navigate(['/login']); }

  setPeriod(p: Period) { this.period.set(p); }

  setReviewFilter(f: 'all'|number) { this.reviewFilter.set(f); this.reviewPage.set(0); }
  goPage(p: number) {
    const max = this.reviewTotalPages() - 1;
    this.reviewPage.set(Math.max(0, Math.min(p, max)));
  }

  /* Dim score helpers */
  getDimScore(id: string) { return this.dimScores()[id]; }
  getDimDelta(id: string) { return this.dimDeltas()[id]; }
  getDimDir(id: string): 'up'|'down'|'flat' {
    const d = this.getDimDelta(id);
    return d>0?'up':d<0?'down':'flat';
  }
  getDimIcon(id: string) {
    const d = this.getDimDir(id);
    return d==='up'?'arrow_upward':d==='down'?'arrow_downward':'remove';
  }
  getDimSign(id: string) { return this.getDimDelta(id)>0?'+':''; }

  /* SVG ring */
  ringDash(score: number): string {
    const R=28, circ=2*Math.PI*R;
    const fill=(score/5)*circ;
    return `${fill.toFixed(2)} ${(circ-fill).toFixed(2)}`;
  }
  ringOffset(): string { return (2*Math.PI*28/4).toFixed(2); }

  /* Stars helper (returns array for *ngFor) */
  starRange(score: number): {type:'full'|'half'|'empty', delay:number}[] {
    const full  = Math.floor(score);
    const half  = (score-full)>=0.3 && (score-full)<0.8;
    const arr: {type:'full'|'half'|'empty', delay:number}[] = [];
    for(let i=0;i<full;i++)     arr.push({type:'full',  delay:i*.05});
    if(half)                    arr.push({type:'half',  delay:full*.05});
    const rest=5-(full+(half?1:0));
    for(let i=0;i<rest;i++)     arr.push({type:'empty', delay:0});
    return arr;
  }

  starIcon(type: 'full'|'half'|'empty'): string {
    return type==='full'?'star':type==='half'?'star_half':'star_border';
  }

  /* Score color */
  scoreColor(s: number): string {
    return s>=4?'var(--success)':s===3?'var(--warning)':'var(--error)';
  }
  scoreBg(s: number): string {
    return s>=4?'var(--success-container)':s===3?'var(--warning-container)':'var(--error-container)';
  }

  /* Review helpers */
  getWaiter(id: number): Waiter { return WAITERS.find(w=>w.id===id)!; }

  dimTagsForReview(r: Review): {label:string, value:number, color:string, bg:string}[] {
    return DIMS.filter(d=>d.id!=='overall').map(d => {
      const v = (r as any)[d.id] as number;
      return { label:d.label.split(' ')[0], value:v, color:this.scoreColor(v), bg:this.scoreBg(v) };
    });
  }

  /* Modal reseña */
  openReviewModal(r: Review) { this.modalReview.set(r); this.showReviewModal.set(true); }
  closeReviewModal()          { this.showReviewModal.set(false); }

  modalDims = computed(() => {
    const r = this.modalReview();
    if (!r) return [];
    return DIMS.map(d => ({
      label: d.label,
      value: (r as any)[d.id] as number,
      stars: this.starRange((r as any)[d.id]),
      color: this.scoreColor((r as any)[d.id]),
    }));
  });

  /* Export modal */
  openExportModal()  { this.showExportModal.set(true); }
  closeExportModal() { this.showExportModal.set(false); }

  /* Trend tooltip */
  showTooltip(event: MouseEvent, label: string, value: number) {
    const target = event.target as SVGElement;
    const svg    = target.closest('svg')!;
    const rect   = svg.getBoundingClientRect();
    const vbW    = this.SVG_W;
    const vbH    = this.SVG_H;
    const scaleX = vbW / rect.width;
    const scaleY = vbH / rect.height;
    const cx     = parseFloat(target.getAttribute('cx') ?? '0');
    const cy     = parseFloat(target.getAttribute('cy') ?? '0');
    this.tooltip.set({
      visible: true,
      label,
      value:   `★ ${value}`,
      x:       cx / scaleX,
      y:       cy / scaleY - 40,
    });
  }
  hideTooltip() { this.tooltip.update(t => ({...t, visible:false})); }

  starRepeat(n: number): string { return '★'.repeat(n); }
  getReviewCount(n: number): number { return (this.reviewCounts() as any)[n] ?? 0; }
  trackById(_: number, item: Review) { return item.id; }
}