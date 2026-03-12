import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRippleModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

type UserRole = 'administrador' | 'cocinero';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatRippleModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {

  selectedRole = signal<UserRole>('administrador');
  loading      = signal(false);
  hidePassword = signal(true);
  showRecovery = signal(false);
  recoveryStep = signal<1|2|3>(1);
  currentYear  = new Date().getFullYear();

  roles = [
    { value: 'administrador' as UserRole, label: 'Administrador', icon: 'admin_panel_settings', desc: 'Acceso completo' },
    { value: 'cocinero'      as UserRole, label: 'Cocinero',      icon: 'outdoor_grill',        desc: 'Panel de cocina' },
  ];

  private USERS = [
    { username: 'admin',  password: '1234', role: 'administrador' as UserRole, ruta: '/dashboard' },
    { username: 'cocina', password: '1234', role: 'cocinero'      as UserRole, ruta: '/cocina'    },
  ];

  
  private fb     = inject(FormBuilder);
  private router = inject(Router);
  private snack  = inject(MatSnackBar);

    form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

recoveryForm = this.fb.group({
  username: ['', Validators.required],
  code:     ['', [Validators.required, Validators.minLength(6)]],
  newPass:  ['', [Validators.required, Validators.minLength(4)]],
});

get usernameError(): string {
  const ctrl = this.form.get('username');
  if (ctrl?.hasError('required'))  return 'El usuario es requerido';
  if (ctrl?.hasError('minlength')) return 'Mínimo 3 caracteres';
  return '';
}

get passwordError(): string {
  const ctrl = this.form.get('password');
  if (ctrl?.hasError('required'))  return 'La contraseña es requerida';
  if (ctrl?.hasError('minlength')) return 'Mínimo 4 caracteres';
  return '';
}

togglePassword() {
  this.hidePassword.update(v => !v);
}


  selectRole(role: UserRole) {
    this.selectedRole.set(role);
    this.form.reset();
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    setTimeout(() => {
      const user = this.USERS.find(u =>
        u.username === this.form.value.username &&
        u.password === this.form.value.password &&
        u.role     === this.selectedRole()
      );
      this.loading.set(false);
      if (user) {
        this.snack.open('¡Bienvenido!', '', { duration: 2000 });
        this.router.navigate([user.ruta]);
      } else {
        this.snack.open('Usuario o contraseña incorrectos', 'Cerrar', { duration: 4000 });
        this.form.get('password')?.reset();
      }
    }, 800);
  }

  openRecovery()  { this.showRecovery.set(true); this.recoveryStep.set(1); }
  closeRecovery() { this.showRecovery.set(false); }

  nextStep() {
    if (this.recoveryStep() < 3) {
      this.recoveryStep.set((this.recoveryStep() + 1) as 1|2|3);
    } else {
      this.closeRecovery();
      this.snack.open('Contraseña actualizada', '', { duration: 3000 });
    }
  }
}