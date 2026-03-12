import { Component, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { MatIconModule }    from '@angular/material/icon';
import { MatButtonModule }  from '@angular/material/button';
import { MatRippleModule }  from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule }    from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';

export type UserRole   = 'Administrador' | 'Mesero' | 'Cocinero';
export type UserEstado = 'Activo' | 'Inactivo';

export interface Usuario {
  id:        number;
  nombre:    string;
  apellido:  string;
  rol:       UserRole;
  username:  string;
  estado:    UserEstado;
  ingreso:   string;
  initials:  string;
  color:     string;
  expiraEn:  string | null;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatIconModule, MatButtonModule, MatRippleModule,
    MatTooltipModule, MatMenuModule, MatDividerModule,
  ],
  templateUrl: './usuarios.component.html',
  styleUrl:    './usuarios.component.css',
})
export class UsuariosComponent {
  private router = inject(Router);

  sidebarCollapsed = signal(false);
  statsMenuOpen    = signal(false);
  activeRoute      = signal('usuarios');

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

  busqueda         = signal('');
  filtroRol        = signal<UserRole | 'Todos'>('Todos');
  filtroEstado     = signal<UserEstado | 'Todos'>('Todos');
  showModal        = signal(false);
  showDeleteModal  = signal(false);
  editandoId       = signal<number | null>(null);
  usuarioAEliminar = signal<Usuario | null>(null);
  rolModal         = signal<'Mesero' | 'Cocinero'>('Mesero');

  roles:   (UserRole | 'Todos')[]   = ['Todos', 'Administrador', 'Mesero', 'Cocinero'];
  estados: (UserEstado | 'Todos')[] = ['Todos', 'Activo', 'Inactivo'];

  form = { nombre: '', apellido: '', username: '', password: '', estado: 'Activo' as UserEstado };

  usuarios = signal<Usuario[]>([
    { id:1, nombre:'William', apellido:'García',  rol:'Administrador', username:'admin',    estado:'Activo',  ingreso:'12/01/2023', initials:'WG', color:'#7C4DFF', expiraEn: null },
    { id:2, nombre:'José',    apellido:'Ríos',    rol:'Cocinero',      username:'jrios',    estado:'Activo',  ingreso:'20/08/2023', initials:'JR', color:'#E65100', expiraEn: null },
    { id:3, nombre:'Carlos',  apellido:'Mendoza', rol:'Mesero',        username:'cmendoza', estado:'Activo',  ingreso:'03/05/2023', initials:'CM', color:'#1565C0', expiraEn: this.getExpira() },
  ]);

  usuariosFiltrados = computed(() => {
    const q   = this.busqueda().toLowerCase();
    const rol = this.filtroRol();
    const est = this.filtroEstado();
    return this.usuarios().filter(u =>
      (`${u.nombre} ${u.apellido}`.toLowerCase().includes(q) || u.username.toLowerCase().includes(q)) &&
      (rol === 'Todos' || u.rol === rol) &&
      (est === 'Todos' || u.estado === est)
    );
  });

  totalActivos   = computed(() => this.usuarios().filter(u => u.estado === 'Activo').length);
  totalInactivos = computed(() => this.usuarios().filter(u => u.estado === 'Inactivo').length);
  totalMeseros   = computed(() => this.usuarios().filter(u => u.rol === 'Mesero').length);

  getExpira(): string {
    const d = new Date();
    d.setHours(d.getHours() + 24);
    return d.toLocaleString('es-PE');
  }

  autoUsername() {
    if (this.form.nombre && this.form.apellido) {
      this.form.username = (this.form.nombre[0] + this.form.apellido).toLowerCase().replace(/\s/g, '');
    }
  }

  navigate(ruta: string) { this.router.navigate([ruta]); }
  toggleSidebar()  { this.sidebarCollapsed.update(v => !v); }
  toggleStats()    { this.statsMenuOpen.update(v => !v); }
  logout()         { this.router.navigate(['/login']); }

  abrirModal(rol: 'Mesero' | 'Cocinero', usuario?: Usuario) {
    this.rolModal.set(rol);
    if (usuario) {
      this.editandoId.set(usuario.id);
      this.form = { nombre: usuario.nombre, apellido: usuario.apellido, username: usuario.username, password: '', estado: usuario.estado };
    } else {
      this.editandoId.set(null);
      this.form = { nombre:'', apellido:'', username:'', password:'', estado:'Activo' };
    }
    this.showModal.set(true);
  }

  cerrarModal() { this.showModal.set(false); }

  guardar() {
    if (!this.form.nombre || !this.form.apellido || !this.form.username) return;
    const rol      = this.rolModal();
    const initials = (this.form.nombre[0] + this.form.apellido[0]).toUpperCase();
    const color    = rol === 'Cocinero' ? '#E65100' : '#1565C0';

    if (this.editandoId()) {
      this.usuarios.update(list => list.map(u =>
        u.id === this.editandoId()
          ? { ...u, nombre: this.form.nombre, apellido: this.form.apellido, username: this.form.username, estado: this.form.estado, initials, color }
          : u
      ));
    } else {
      this.usuarios.update(list => [...list, {
        id: Date.now(), nombre: this.form.nombre, apellido: this.form.apellido,
        rol, username: this.form.username, estado: 'Activo',
        ingreso: new Date().toLocaleDateString('es-PE'),
        initials, color, expiraEn: rol === 'Mesero' ? this.getExpira() : null,
      }]);
    }
    this.cerrarModal();
  }

  confirmarEliminar(usuario: Usuario) {
    this.usuarioAEliminar.set(usuario);
    this.showDeleteModal.set(true);
  }

  eliminar() {
    const u = this.usuarioAEliminar();
    if (u) this.usuarios.update(list => list.filter(x => x.id !== u.id));
    this.showDeleteModal.set(false);
    this.usuarioAEliminar.set(null);
  }

  toggleEstado(usuario: Usuario) {
    if (usuario.rol === 'Administrador') return;
    this.usuarios.update(list => list.map(u =>
      u.id === usuario.id ? { ...u, estado: u.estado === 'Activo' ? 'Inactivo' : 'Activo' } : u
    ));
  }

  getRolClass(rol: UserRole): string {
    return { 'Administrador':'rol-admin', 'Mesero':'rol-mesero', 'Cocinero':'rol-cocinero' }[rol];
  }
}