import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, PLATFORM_ID, ViewChild, inject, input, output } from '@angular/core';

/** El diálogo nativo retiene el foco y bloquea el fondo hasta confirmar con Listo o Escape. */
@Component({
  selector: 'app-save-confirmation', standalone: true,
  template: `
    <dialog #dialog aria-labelledby="saved-title" aria-describedby="saved-message" (cancel)="$event.preventDefault(); acknowledge()">
      <div class="success-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="m6 12 4 4 8-8" /></svg></div>
      <h2 id="saved-title">{{ title() }}</h2>
      <p id="saved-message">{{ message() }}</p>
      <button type="button" autofocus (click)="acknowledge()">Listo</button>
    </dialog>
  `,
  styleUrl: './save-confirmation.component.scss',
})
export class SaveConfirmationComponent implements AfterViewInit {
  @ViewChild('dialog', {static: true}) private dialog!: ElementRef<HTMLDialogElement>;
  private readonly platform = inject(PLATFORM_ID);
  private confirmed = false;
  readonly title = input('Cambios guardados');
  readonly message = input('La información se guardó correctamente.');
  readonly acknowledged = output<void>();

  /** Solo se abre al montarse después de una respuesta exitosa del servidor. */
  ngAfterViewInit() { if (isPlatformBrowser(this.platform)) this.dialog.nativeElement.showModal(); }

  /** Emite una sola confirmación, incluso si se pulsa varias veces. */
  acknowledge() {
    if (this.confirmed) return;
    this.confirmed = true;
    this.dialog.nativeElement.close();
    this.acknowledged.emit();
  }
}
