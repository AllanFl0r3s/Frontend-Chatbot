import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NavigationComponent } from './navigation.component';

/** Mantiene la misma marca y menu lateral en todas las pantallas privadas. */
@Component({
  selector: 'app-platform-header',
  standalone: true,
  imports: [CommonModule, RouterLink, NavigationComponent],
  templateUrl: './platform-header.component.html',
  styleUrl: './platform-header.component.scss',
})
export class PlatformHeaderComponent {
  readonly subtitle = input('Asistente comercial');
  readonly logoUrl = input('assets/istmania-logo-grande.webp');
  readonly profileButton = input(false);
  readonly profileOpen = output<void>();
}
