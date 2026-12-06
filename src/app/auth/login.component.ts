import { CommonModule } from '@angular/common';
import { afterNextRender, ChangeDetectorRef, Component, inject } from '@angular/core';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { privateLoginDestination } from '../core/login-destination';
import { AuthService } from '../core/auth.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  // Solo la compilación de Vercel usa este modo; el login local sigue habilitado.
  readonly isVisualPreview = environment.visualPreview;

  readonly form = this.fb.nonNullable.group({
    identifier: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  errorMessage = '';
  isSubmitting = false;
  showPassword = false;

  constructor() {
    if (this.isVisualPreview) this.form.disable();
    // Vercel entrega primero el login a todo enlace privado. El JWT sigue
    // viajando solo a la API; nunca se copia a cookies ni a la URL.
    afterNextRender(() => {
      if (!this.isVisualPreview && this.authService.token && this.requestedDestination()) {
        void this.router.navigateByUrl(this.requestedDestination()!, { replaceUrl: true });
      }
    });
  }

  private requestedDestination() {
    const params = this.route.snapshot.queryParams;
    const path = privateLoginDestination(params['returnTo'] ?? null);
    if (!path) return null;
    const { returnTo, ...queryParams } = params;
    return this.router.createUrlTree([path], { queryParams });
  }

  submit() {
    // La vista pública no recibe contraseñas ni intenta llamar a localhost.
    if (this.isVisualPreview) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.detectChanges();
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;
    this.cdr.detectChanges();

    const { identifier, password } = this.form.getRawValue();

    this.authService.login({ identifier, password }).subscribe({
      next: (res) => {
        this.isSubmitting = false;

        localStorage.setItem('manda_token', res.accessToken);
        localStorage.setItem('manda_user', JSON.stringify(res.user));

        const roleId =
          (res.user as any)?.roleId ??
          (res.user as any)?.Id_Rol ??
          (res.user as any)?.idRol ??
          (res.user as any)?.rolId;

        const isAdmin = Number(roleId) === 1;

        this.cdr.detectChanges();

        void this.router.navigateByUrl(this.requestedDestination() ?? (isAdmin ? '/users' : '/chat'), { replaceUrl: true });
      },

      error: (error) => {
        this.isSubmitting = false;

        if (error.status === 401) {
          this.errorMessage = 'Usuario o contraseña incorrectos';
        } else if (error.status === 403) {
          this.errorMessage = 'Usuario inactivo';
        } else {
          this.errorMessage = 'Error al conectar con el servidor';
        }

        this.cdr.detectChanges();

        console.error('Login error:', error);
      },
    });
  }
}
