import { Pipe, PipeTransform } from '@angular/core';
import { parseCommercialPresentation } from './commercial-presentation';
import { parseCreditNoteSummary } from './credit-note-summary';

@Pipe({ name: 'commercialResult', standalone: true, pure: true })
export class CommercialPresentationPipe implements PipeTransform {
  transform(text: string) { return parseCommercialPresentation(text); }
}

@Pipe({ name: 'creditNotes', standalone: true, pure: true })
export class CreditNoteSummaryPipe implements PipeTransform {
  transform(text: string) { return parseCreditNoteSummary(text); }
}
