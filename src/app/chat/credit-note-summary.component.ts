import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CreditNoteSummary } from './credit-note-summary';

@Component({
  standalone: true,
  selector: 'app-credit-note-summary',
  imports: [CommonModule],
  template: `
    <section aria-label="Clientes con notas de crédito">
      <h3>{{ summary.title }}</h3>
      <ul>
        <li *ngFor="let client of summary.clients">
          <div class="client-name">{{ client.name }}</div>
          <div class="client-code">{{ client.code }}</div>
          <dl>
            <div><dt>Notas de crédito</dt><dd>{{ client.count }}</dd></div>
            <div class="total"><dt>Total</dt><dd>{{ client.total }}</dd></div>
          </dl>
        </li>
      </ul>
      <p *ngIf="summary.footer">{{ summary.footer }}</p>
    </section>
  `,
  styleUrls: ['./credit-note-summary.component.css'],
})
export class CreditNoteSummaryComponent {
  @Input({ required: true }) summary!: CreditNoteSummary;
}
