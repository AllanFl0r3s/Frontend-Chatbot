import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { CommercialPresentation } from './commercial-presentation';

@Component({
  standalone: true,
  selector: 'app-commercial-result',
  imports: [CommonModule],
  template: `
    <section [attr.aria-label]="result.title">
      <h3>{{ result.title }}</h3>
      <p *ngIf="result.subtitle" class="subtitle">{{ result.subtitle }}</p>
      <p *ngIf="result.notice" class="notice">{{ result.notice }}</p>
      <ul>
        <li *ngFor="let card of result.cards">
          <h4>{{ card.title }}</h4>
          <span *ngIf="card.status" class="status" [class.approved]="card.statusTone === 'approved'" [class.pending]="card.statusTone === 'pending'">{{ card.status }}</span>
          <p *ngIf="card.tag" class="tag">{{ card.tag }}</p>
          <p *ngIf="card.description">{{ card.description }}</p>
          <dl *ngIf="card.fields.length">
            <div *ngFor="let field of card.fields" [class.amount]="field.emphasis" [class.awaiting-approval]="field.value === 'Pendiente de aprobación'">
              <dt>{{ field.label }}:</dt> <dd>{{ field.value }}</dd>
            </div>
          </dl>
          <details *ngIf="card.details">
            <summary>Ver condiciones de la promoción</summary>
            <p>{{ card.details }}</p>
          </details>
        </li>
      </ul>
      <div class="metadata" *ngIf="result.metadata.length">
        <p *ngFor="let line of result.metadata">{{ line }}</p>
      </div>
      <details *ngIf="result.information" class="information">
        <summary>Información de la consulta</summary>
        <p>{{ result.information }}</p>
      </details>
      <p *ngFor="let line of result.navigation" class="navigation">{{ line }}</p>
    </section>
  `,
  styleUrls: ['./commercial-result.component.css'],
})
export class CommercialResultComponent {
  @Input({ required: true }) result!: CommercialPresentation;
}
