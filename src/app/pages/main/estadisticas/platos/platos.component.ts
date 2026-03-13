import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Cat, Dish } from '../../_interfaces/platos.interface';
import { Periodo, SortKey } from '../../_types/comon.type';
import { LISTA_CATS, LISTA_DISHES } from '../../../moks/platos.mok';

@Component({
  selector: 'app-platos',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './platos.component.html',
  styleUrl:    './platos.component.css',
})
export class PlatosComponent {
  private router    = inject(Router);
  private sanitizer = inject(DomSanitizer);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(true);
  activeRoute      = signal('est-platos');

  // ── Datos ─────────────────────────────────────────────────
  readonly CATS = LISTA_CATS;

  readonly DISHES =LISTA_DISHES;


  readonly PERIODS_META: Record<Periodo, { label:string; topSub:string; botSub:string; mult:number }> = {
    week:    { label:'Esta semana', topSub:'Esta semana · top 8 platos', botSub:'Esta semana · bottom 8 platos', mult:.25 },
    month:   { label:'Este mes',    topSub:'Este mes · top 8 platos',    botSub:'Este mes · bottom 8 platos',    mult:1   },
    quarter: { label:'Trimestre',   topSub:'Trimestre · top 8 platos',   botSub:'Trimestre · bottom 8 platos',   mult:3   },
  };

  // ── Estado ────────────────────────────────────────────────
  periodo     = signal<Periodo>('month');
  currentCat  = signal('all');
  currentSort = signal<SortKey>('units-desc');
  searchQuery = signal('');
  tablePage   = signal(0);
  PAGE_SIZE   = 10;

  selectedDish = signal<Dish | null>(null);
  showExportModal = signal(false);
  selectedExportFmt = signal('excel');

  // ── Computed ──────────────────────────────────────────────
  mult = computed(() => this.PERIODS_META[this.periodo()].mult);

  catTotals = computed(() => {
    const result: Record<string, number> = {};
    this.CATS.filter(c => c.id !== 'all').forEach(c => {
      result[c.id] = this.DISHES.filter(d => d.cat === c.id).reduce((s, d) => s + d.units, 0);
    });
    return result;
  });

  kpis = computed(() => {
    const m = this.mult();
    const totalUnits = this.DISHES.reduce((s, d) => s + Math.round(d.units * m), 0);
    const top  = [...this.DISHES].sort((a, b) => b.units - a.units)[0];
    const bot  = [...this.DISHES].sort((a, b) => a.units - b.units)[0];
    const rising = this.DISHES.filter(d => d.delta > 10).length;
    return { totalUnits, top, bot, rising, m };
  });

  filteredDishes = computed(() => {
    let list = this.currentCat() === 'all' ? [...this.DISHES] : this.DISHES.filter(d => d.cat === this.currentCat());
    const q = this.searchQuery().toLowerCase().trim();
    if (q) list = list.filter(d => d.name.toLowerCase().includes(q));
    return this.sortDishes(list);
  });

  topList = computed(() => {
    const list = this.currentCat() === 'all' ? [...this.DISHES] : this.DISHES.filter(d => d.cat === this.currentCat());
    return [...list].sort((a, b) => b.units - a.units).slice(0, 8);
  });

  botList = computed(() => {
    const list = this.currentCat() === 'all' ? [...this.DISHES] : this.DISHES.filter(d => d.cat === this.currentCat());
    return [...list].sort((a, b) => a.units - b.units).slice(0, 8);
  });

  top5 = computed(() => [...this.DISHES].sort((a, b) => b.units - a.units).slice(0, 5));

  tablePaged = computed(() => {
    const all = this.filteredDishes();
    const start = this.tablePage() * this.PAGE_SIZE;
    return all.slice(start, start + this.PAGE_SIZE);
  });

  totalPages = computed(() => Math.ceil(this.filteredDishes().length / this.PAGE_SIZE));

  tableInfo = computed(() => {
    const start = this.tablePage() * this.PAGE_SIZE + 1;
    const end   = Math.min((this.tablePage() + 1) * this.PAGE_SIZE, this.filteredDishes().length);
    return `Mostrando ${start}–${end} de ${this.filteredDishes().length} platos`;
  });

  tableMaxUnits = computed(() => Math.max(...this.filteredDishes().map(d => Math.round(d.units * this.mult()))) || 1);

  pageArray() { return Array.from({ length: this.totalPages() }, (_, i) => i); }

  // ── Helpers ───────────────────────────────────────────────
  catMeta(id: string): Cat { return this.CATS.find(c => c.id === id) || this.CATS[0]; }

  scaledUnits(d: Dish): number { return Math.round(d.units * this.mult()); }
  scaledRevenue(d: Dish): number { return Math.round(d.revenue * this.mult()); }
  perfPct(d: Dish): number { return Math.round((this.scaledUnits(d) / this.tableMaxUnits()) * 100); }

  deltaDir(delta: number): string { return delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'; }
  deltaIcon(delta: number): string { return delta > 0 ? 'arrow_upward' : delta < 0 ? 'arrow_downward' : 'remove'; }
  deltaSign(delta: number): string { return delta > 0 ? '+' : ''; }

  posCls(i: number): string { return i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : 'normal'; }

  rankBarPct(d: Dish, list: Dish[]): number {
    return Math.round((d.units / (list[0]?.units || 1)) * 100);
  }

  botBarPct(d: Dish, list: Dish[]): number {
    return Math.round((d.units / (list[list.length - 1]?.units || 1)) * 100);
  }

  // SVG sparkline
  sparkSvg(d: Dish, W = 60, H = 22): SafeHtml {
    const { pts } = this.sparkPath(d.trend, W, H);
    const cat = this.catMeta(d.cat);
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="spark-mini">
        <polyline points="${pts.join(' ')}" fill="none" stroke="${cat.color}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    );
  }

  trendSparkSvg(d: Dish): SafeHtml {
    const { pts, area } = this.sparkPath(d.trend, 80, 28);
    const cat = this.catMeta(d.cat);
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg viewBox="0 0 80 28" preserveAspectRatio="none" class="trend-spark">
        <defs><linearGradient id="tg${d.id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cat.color}" stop-opacity=".2"/>
          <stop offset="100%" stop-color="${cat.color}" stop-opacity="0"/>
        </linearGradient></defs>
        <path d="M ${pts.join(' L ')} L ${area.join(' L ')} Z" fill="url(#tg${d.id})"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${cat.color}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`
    );
  }

  modalSparkSvg = computed((): SafeHtml => {
    const d = this.selectedDish();
    if (!d) return this.sanitizer.bypassSecurityTrustHtml('');
    const { pts, area } = this.sparkPath(d.trend, 400, 56);
    const cat = this.catMeta(d.cat);
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg width="100%" height="60" viewBox="0 0 400 60" preserveAspectRatio="none">
        <defs><linearGradient id="mds" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${cat.color}" stop-opacity=".25"/>
          <stop offset="100%" stop-color="${cat.color}" stop-opacity="0"/>
        </linearGradient></defs>
        <path d="M ${pts.join(' L ')} L ${area.join(' L ')} Z" fill="url(#mds)"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${cat.color}" stroke-width="2.5" stroke-linecap="round"/>
        ${d.trend.map((v, i) => {
          const x = (i / (d.trend.length - 1)) * 400;
          const max = Math.max(...d.trend), min = Math.min(...d.trend), range = max - min || 1;
          const y = 56 - ((v - min) / range) * 52 - 2;
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${cat.color}" stroke="white" stroke-width="1.5"/>`;
        }).join('')}
      </svg>`
    );
  });

  donutSvg = computed((): SafeHtml => {
    const mult  = this.mult();
    const cats  = this.CATS.filter(c => c.id !== 'all');
    const totals = this.catTotals();
    const total = cats.reduce((s, c) => s + Math.round(totals[c.id] * mult), 0);
    const R = 58, r = 34, cx = 70, cy = 70;
    let startAngle = -Math.PI / 2;
    let slices = '';
    cats.forEach(c => {
      const val   = Math.round(totals[c.id] * mult);
      const angle = (val / total) * 2 * Math.PI;
      const end   = startAngle + angle;
      const x1 = cx + R * Math.cos(startAngle); const y1 = cy + R * Math.sin(startAngle);
      const x2 = cx + R * Math.cos(end);         const y2 = cy + R * Math.sin(end);
      const ix1= cx + r * Math.cos(startAngle);  const iy1= cy + r * Math.sin(startAngle);
      const ix2= cx + r * Math.cos(end);          const iy2= cy + r * Math.sin(end);
      const large = angle > Math.PI ? 1 : 0;
      slices += `<path d="M${x1},${y1} A${R},${R} 0 ${large},1 ${x2},${y2} L${ix2},${iy2} A${r},${r} 0 ${large},0 ${ix1},${iy1} Z" fill="${c.color}" opacity=".88"/>`;
      startAngle = end;
    });
    return this.sanitizer.bypassSecurityTrustHtml(
      `<svg width="140" height="140" viewBox="0 0 140 140">${slices}
        <text x="${cx}" y="${cy-5}" text-anchor="middle" font-size="12" font-family="Plus Jakarta Sans" font-weight="800" fill="#1C1B1F">${total.toLocaleString()}</text>
        <text x="${cx}" y="${cy+11}" text-anchor="middle" font-size="9" font-family="Plus Jakarta Sans" fill="#79747E">pedidos</text>
      </svg>`
    );
  });

  catLegend = computed(() => {
    const mult   = this.mult();
    const totals = this.catTotals();
    const cats   = this.CATS.filter(c => c.id !== 'all');
    const total  = cats.reduce((s, c) => s + Math.round(totals[c.id] * mult), 0);
    return cats.map(c => ({
      ...c,
      val: Math.round(totals[c.id] * mult),
      pct: Math.round((Math.round(totals[c.id] * mult) / total) * 100),
    }));
  });

  sparkPath(data: number[], W = 80, H = 28): { pts: string[]; area: string[] } {
    const max = Math.max(...data), min = Math.min(...data);
    const range = max - min || 1;
    const pts = data.map((v, i) => {
      const x = (i / (data.length - 1)) * W;
      const y = H - ((v - min) / range) * (H - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const area = data.map((_, i) => `${((i / (data.length - 1)) * W).toFixed(1)},${H}`).reverse();
    return { pts, area };
  }

  sortDishes(list: Dish[]): Dish[] {
    const [key, dir] = this.currentSort().split('-');
    const m = this.mult();
    return [...list].sort((a, b) => {
      const va: any = key === 'units' ? Math.round(a.units * m) : key === 'revenue' ? a.revenue * m : a.name;
      const vb: any = key === 'units' ? Math.round(b.units * m) : key === 'revenue' ? b.revenue * m : b.name;
      if (typeof va === 'string') return dir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
      return dir === 'asc' ? va - vb : vb - va;
    });
  }

  modalInsight(dir: string): string {
    const msgs: Record<string, string> = {
      up:   'En crecimiento. Este plato muestra una tendencia positiva sostenida. Considera destacarlo en el menú o incluirlo en combos.',
      down: 'Demanda decreciente. Las ventas han caído. Evalúa si el precio, la presentación o la visibilidad en el menú necesitan ajuste.',
      flat: 'Ventas estables. Este plato mantiene un ritmo constante sin variaciones significativas.',
    };
    return msgs[dir] || msgs['flat'];
  }

  // ── Controles ─────────────────────────────────────────────
  setPeriodo(p: Periodo) { this.periodo.set(p); this.tablePage.set(0); }
  setCat(id: string) { this.currentCat.set(id); this.tablePage.set(0); }
  setSort(v: SortKey) { this.currentSort.set(v); this.tablePage.set(0); }
  setSearch(v: string) { this.searchQuery.set(v); this.tablePage.set(0); }
  setExportFmt(fmt: string) { this.selectedExportFmt.set(fmt); }
  prevPage() { if (this.tablePage() > 0) this.tablePage.update(p => p - 1); }
  nextPage() { if (this.tablePage() < this.totalPages() - 1) this.tablePage.update(p => p + 1); }
  goPage(p: number) { this.tablePage.set(p); }

  openDishModal(d: Dish) { this.selectedDish.set(d); }
  closeDishModal() { this.selectedDish.set(null); }
}