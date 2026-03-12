import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';


export type Categoria  = 'drinks' | 'supplies' | 'furniture' | 'cleaning';
export type StockEstado = 'ok' | 'low' | 'critical' | 'out';

export interface Movimiento {
  tipo:   'entrada' | 'salida';
  qty:    number;
  razon:  string;
  fecha:  string;
  user:   string;
}

export interface Producto {
  id:          string;
  nombre:      string;
  cat:         Categoria;
  unidad:      string;
  stock:       number;
  min:         number;
  max:         number;
  precio:      number;
  proveedor:   string;
  ultimaRepo:  string;
  notas:       string;
  historial:   Movimiento[];
}

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, MatRippleModule, MatTooltipModule],
  templateUrl: './inventario.component.html',
  styleUrl:    './inventario.component.css',
})
export class InventarioComponent {
  private router = inject(Router);

  // ── Sidebar ──────────────────────────────────────────────
  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('inventario');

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

  // ── Filtros ───────────────────────────────────────────────
  busqueda      = signal('');
  filtroCat     = signal<Categoria | 'all'>('all');
  filtroEstado  = signal<StockEstado | 'all'>('all');

  // ── Modales ───────────────────────────────────────────────
  showAdd      = signal(false);
  showEdit     = signal(false);
  showStock    = signal(false);
  showDetalle  = signal(false);
  showDelete   = signal(false);
  productoActivo = signal<Producto | null>(null);
  deleteConfirm  = signal('');

  // ── Formularios ───────────────────────────────────────────
  formAdd = { nombre:'', cat:'' as Categoria | '', unidad:'unid.', stock:0, min:0, max:0, precio:0, proveedor:'', notas:'' };
  formEdit = { nombre:'', cat:'' as Categoria, unidad:'unid.', min:0, max:0, precio:0, proveedor:'' };
  formStock = { tipo: 'entrada' as 'entrada' | 'salida', qty: 0, razon: '' };

  categorias: { id: Categoria; label: string; icon: string }[] = [
    { id:'drinks',    label:'Bebidas',    icon:'local_bar'          },
    { id:'supplies',  label:'Insumos',    icon:'set_meal'           },
    { id:'furniture', label:'Mobiliario', icon:'chair'              },
    { id:'cleaning',  label:'Limpieza',   icon:'cleaning_services'  },
  ];

  unidades = ['unid.', 'kg', 'L', 'caja', 'bolsa', 'rollo'];

  // ── Datos mock ────────────────────────────────────────────
  productos = signal<Producto[]>([
    { id:'I001', nombre:'Inca Kola 500ml',      cat:'drinks',    unidad:'unid.', stock:120, min:30,  max:200, precio:2.50,  proveedor:'Lindley',          ultimaRepo:'01 Mar 2025', notas:'', historial:[] },
    { id:'I002', nombre:'Coca-Cola 500ml',       cat:'drinks',    unidad:'unid.', stock:85,  min:30,  max:200, precio:2.50,  proveedor:'Lindley',          ultimaRepo:'01 Mar 2025', notas:'', historial:[] },
    { id:'I003', nombre:'Chicha Morada 1L',      cat:'drinks',    unidad:'unid.', stock:18,  min:20,  max:60,  precio:6.00,  proveedor:'Elaboración propia',ultimaRepo:'28 Feb 2025', notas:'Producción diaria', historial:[
      { tipo:'salida',  qty:12, razon:'Consumo en cocina',    fecha:'Hoy 11:30',    user:'José Ríos'      },
      { tipo:'entrada', qty:30, razon:'Compra / Reposición',  fecha:'28 Feb 09:00', user:'William García' },
    ]},
    { id:'I004', nombre:'Agua San Mateo 625ml',  cat:'drinks',    unidad:'unid.', stock:60,  min:24,  max:120, precio:1.20,  proveedor:'Backus',           ultimaRepo:'01 Mar 2025', notas:'', historial:[] },
    { id:'I005', nombre:'Cerveza Pilsen 330ml',  cat:'drinks',    unidad:'unid.', stock:5,   min:24,  max:96,  precio:3.80,  proveedor:'Backus',           ultimaRepo:'20 Feb 2025', notas:'', historial:[
      { tipo:'salida',  qty:19, razon:'Consumo en cocina',    fecha:'Ayer 21:00',   user:'José Ríos'      },
      { tipo:'entrada', qty:24, razon:'Compra / Reposición',  fecha:'20 Feb 10:00', user:'William García' },
    ]},
    { id:'I006', nombre:'Jugo de Maracuyá 1L',   cat:'drinks',    unidad:'unid.', stock:0,   min:10,  max:30,  precio:4.50,  proveedor:'La Floresta',      ultimaRepo:'15 Feb 2025', notas:'Pedido pendiente', historial:[] },
    { id:'I007', nombre:'Limón sutil (kg)',       cat:'supplies',  unidad:'kg',    stock:15,  min:5,   max:30,  precio:3.00,  proveedor:'Mercado Mayorista',ultimaRepo:'02 Mar 2025', notas:'', historial:[] },
    { id:'I008', nombre:'Cebolla roja (kg)',      cat:'supplies',  unidad:'kg',    stock:22,  min:8,   max:40,  precio:2.50,  proveedor:'Mercado Mayorista',ultimaRepo:'02 Mar 2025', notas:'', historial:[] },
    { id:'I009', nombre:'Ají amarillo (kg)',      cat:'supplies',  unidad:'kg',    stock:3,   min:5,   max:20,  precio:7.00,  proveedor:'Mercado Mayorista',ultimaRepo:'25 Feb 2025', notas:'', historial:[] },
    { id:'I010', nombre:'Culantro (atado)',       cat:'supplies',  unidad:'unid.', stock:8,   min:5,   max:20,  precio:1.50,  proveedor:'Mercado Mayorista',ultimaRepo:'02 Mar 2025', notas:'', historial:[] },
    { id:'I011', nombre:'Sal (kg)',               cat:'supplies',  unidad:'kg',    stock:12,  min:3,   max:25,  precio:1.00,  proveedor:'Gloria',           ultimaRepo:'15 Feb 2025', notas:'', historial:[] },
    { id:'I012', nombre:'Aceite vegetal (L)',     cat:'supplies',  unidad:'L',     stock:9,   min:5,   max:25,  precio:5.50,  proveedor:'Cocinero',         ultimaRepo:'20 Feb 2025', notas:'', historial:[] },
    { id:'I013', nombre:'Arroz (kg)',             cat:'supplies',  unidad:'kg',    stock:35,  min:10,  max:50,  precio:2.80,  proveedor:'Costeño',          ultimaRepo:'28 Feb 2025', notas:'', historial:[] },
    { id:'I014', nombre:'Leche evaporada',        cat:'supplies',  unidad:'unid.', stock:24,  min:12,  max:48,  precio:3.50,  proveedor:'Gloria',           ultimaRepo:'25 Feb 2025', notas:'', historial:[] },
    { id:'I015', nombre:'Mesas de madera',        cat:'furniture', unidad:'unid.', stock:12,  min:10,  max:14,  precio:350.00,proveedor:'Muebles Lima',     ultimaRepo:'01 Ene 2025', notas:'Capacidad máx 4 personas', historial:[] },
    { id:'I016', nombre:'Sillas de madera',       cat:'furniture', unidad:'unid.', stock:48,  min:40,  max:56,  precio:85.00, proveedor:'Muebles Lima',     ultimaRepo:'01 Ene 2025', notas:'4 por mesa', historial:[] },
    { id:'I017', nombre:'Taburetes de barra',     cat:'furniture', unidad:'unid.', stock:6,   min:4,   max:8,   precio:120.00,proveedor:'Muebles Lima',     ultimaRepo:'15 Ene 2025', notas:'', historial:[] },
    { id:'I018', nombre:'Mantelería (juego)',      cat:'furniture', unidad:'unid.', stock:30,  min:15,  max:40,  precio:25.00, proveedor:'Textil Sur',       ultimaRepo:'10 Feb 2025', notas:'Mantel + servilletas', historial:[] },
    { id:'I019', nombre:'Vajilla (set 4 pzas)',   cat:'furniture', unidad:'unid.', stock:15,  min:10,  max:20,  precio:45.00, proveedor:'Porcelana Fine',   ultimaRepo:'01 Feb 2025', notas:'', historial:[] },
    { id:'I020', nombre:'Cubiertos (set 4)',      cat:'furniture', unidad:'unid.', stock:18,  min:12,  max:24,  precio:32.00, proveedor:'Porcelana Fine',   ultimaRepo:'01 Feb 2025', notas:'', historial:[] },
    { id:'I021', nombre:'Detergente (kg)',        cat:'cleaning',  unidad:'kg',    stock:8,   min:3,   max:15,  precio:12.00, proveedor:'Intradevco',       ultimaRepo:'20 Feb 2025', notas:'', historial:[] },
    { id:'I022', nombre:'Lejía (L)',              cat:'cleaning',  unidad:'L',     stock:5,   min:4,   max:12,  precio:4.50,  proveedor:'Clorox',           ultimaRepo:'15 Feb 2025', notas:'', historial:[] },
    { id:'I023', nombre:'Papel toalla (rollo)',   cat:'cleaning',  unidad:'rollo', stock:2,   min:6,   max:24,  precio:8.50,  proveedor:'Scott',            ultimaRepo:'10 Feb 2025', notas:'¡Stock crítico!', historial:[
      { tipo:'salida',  qty:22, razon:'Consumo en limpieza',  fecha:'Hoy 08:00',    user:'William García' },
      { tipo:'entrada', qty:24, razon:'Compra / Reposición',  fecha:'10 Feb 09:00', user:'William García' },
    ]},
    { id:'I024', nombre:'Bolsas de basura',       cat:'cleaning',  unidad:'bolsa', stock:4,   min:3,   max:10,  precio:6.00,  proveedor:'Intradevco',       ultimaRepo:'20 Feb 2025', notas:'', historial:[] },
    { id:'I025', nombre:'Limpiavidrios (L)',       cat:'cleaning',  unidad:'unid.', stock:3,   min:2,   max:8,   precio:9.00,  proveedor:'Sapolio',          ultimaRepo:'25 Feb 2025', notas:'', historial:[] },
  ]);

  // ── Computed ──────────────────────────────────────────────
  productosFiltrados = computed(() => {
    const q   = this.busqueda().toLowerCase();
    const cat = this.filtroCat();
    const est = this.filtroEstado();
    return this.productos().filter(p =>
      (cat === 'all' || p.cat === cat) &&
      (est === 'all' || this.getEstado(p) === est) &&
      (p.nombre.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.proveedor.toLowerCase().includes(q))
    );
  });

  countTotal    = computed(() => this.productos().length);
  countOk       = computed(() => this.productos().filter(p => this.getEstado(p) === 'ok').length);
  countLow      = computed(() => this.productos().filter(p => this.getEstado(p) === 'low').length);
  countCritical = computed(() => this.productos().filter(p => this.getEstado(p) === 'critical' || this.getEstado(p) === 'out').length);

  // ── Helpers ───────────────────────────────────────────────
  getEstado(p: Producto): StockEstado {
    if (p.stock === 0)        return 'out';
    if (p.stock < p.min)      return 'critical';
    if (p.stock < p.min * 1.5) return 'low';
    return 'ok';
  }

  getEstadoLabel(e: StockEstado): string {
    return { ok:'Stock OK', low:'Stock bajo', critical:'Crítico', out:'Sin stock' }[e];
  }

  getEstadoClass(e: StockEstado): string {
    return { ok:'badge-ok', low:'badge-low', critical:'badge-critical', out:'badge-out' }[e];
  }

  getCatLabel(c: Categoria): string {
    return { drinks:'Bebidas', supplies:'Insumos', furniture:'Mobiliario', cleaning:'Limpieza' }[c];
  }

  getCatIcon(c: Categoria): string {
    return { drinks:'local_bar', supplies:'set_meal', furniture:'chair', cleaning:'cleaning_services' }[c];
  }

  getCatClass(c: Categoria): string {
    return { drinks:'cat-drinks', supplies:'cat-supplies', furniture:'cat-furniture', cleaning:'cat-cleaning' }[c];
  }

  stockPct(p: Producto): number {
    return Math.min(100, Math.round((p.stock / p.max) * 100));
  }

  // ── Sidebar ───────────────────────────────────────────────
  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar()  { this.sidebarCollapsed.update(v => !v); }
  toggleStats()    { this.statsMenuOpen.update(v => !v); }
  logout()         { this.router.navigate(['/login']); }

  // ── Acciones modales ──────────────────────────────────────
  abrirAdd() {
    this.formAdd = { nombre:'', cat:'', unidad:'unid.', stock:0, min:0, max:0, precio:0, proveedor:'', notas:'' };
    this.showAdd.set(true);
  }

  agregarProducto() {
    if (!this.formAdd.nombre || !this.formAdd.cat) return;
    const newId = 'I' + String(this.productos().length + 1).padStart(3, '0');
    this.productos.update(list => [...list, {
      id: newId,
      nombre:     this.formAdd.nombre,
      cat:        this.formAdd.cat as Categoria,
      unidad:     this.formAdd.unidad,
      stock:      this.formAdd.stock,
      min:        this.formAdd.min,
      max:        this.formAdd.max,
      precio:     this.formAdd.precio,
      proveedor:  this.formAdd.proveedor,
      ultimaRepo: new Date().toLocaleDateString('es-PE'),
      notas:      this.formAdd.notas,
      historial:  [],
    }]);
    this.showAdd.set(false);
  }

  abrirEdit(p: Producto) {
    this.productoActivo.set(p);
    this.formEdit = { nombre:p.nombre, cat:p.cat, unidad:p.unidad, min:p.min, max:p.max, precio:p.precio, proveedor:p.proveedor };
    this.showEdit.set(true);
  }

  guardarEdit() {
    const p = this.productoActivo();
    if (!p) return;
    this.productos.update(list => list.map(x =>
      x.id === p.id ? { ...x, ...this.formEdit } : x
    ));
    this.showEdit.set(false);
  }

  abrirStock(p: Producto) {
    this.productoActivo.set(p);
    this.formStock = { tipo:'entrada', qty:0, razon:'' };
    this.showStock.set(true);
  }

  ajustarStock() {
    const p = this.productoActivo();
    if (!p || !this.formStock.qty) return;
    const delta = this.formStock.tipo === 'entrada' ? this.formStock.qty : -this.formStock.qty;
    const nuevaFecha = new Date().toLocaleString('es-PE', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit' });
    const mov: Movimiento = {
      tipo:  this.formStock.tipo,
      qty:   this.formStock.qty,
      razon: this.formStock.razon || (this.formStock.tipo === 'entrada' ? 'Reposición' : 'Consumo'),
      fecha: nuevaFecha,
      user:  'William García',
    };
    this.productos.update(list => list.map(x =>
      x.id === p.id
        ? { ...x, stock: Math.max(0, x.stock + delta), historial: [mov, ...x.historial], ultimaRepo: this.formStock.tipo === 'entrada' ? nuevaFecha : x.ultimaRepo }
        : x
    ));
    this.showStock.set(false);
  }

  abrirDetalle(p: Producto) {
    this.productoActivo.set(p);
    this.showDetalle.set(true);
  }

  abrirDelete(p: Producto) {
    this.productoActivo.set(p);
    this.deleteConfirm.set('');
    this.showDelete.set(true);
  }

  confirmarDelete() {
    if (this.deleteConfirm() !== 'ELIMINAR') return;
    const p = this.productoActivo();
    if (p) this.productos.update(list => list.filter(x => x.id !== p.id));
    this.showDelete.set(false);
  }

  get canDelete(): boolean { return this.deleteConfirm() === 'ELIMINAR'; }
}
