import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PlatformHeaderComponent } from '../shared/platform-header.component';

@Component({
  selector: 'app-users-layout',
  standalone: true,
  imports: [RouterOutlet, PlatformHeaderComponent],
  templateUrl: './users-layout.component.html',
  styleUrl: './users-layout.component.scss',
})
export class UsersLayoutComponent {}
