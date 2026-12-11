import { Component, inject } from '@angular/core';
import { ErrorMonitorService } from './core/error-monitor.service';
import { RouterOutlet } from '@angular/router';
import { PwaStatusComponent } from './shared/pwa-status.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, PwaStatusComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly monitor=inject(ErrorMonitorService);
}
