import { of, Subject, throwError } from 'rxjs';
import { ChatComponent } from './chat.component';

describe('Acceso guiado a la cartera de la ruta asignada', () => {
  let api: { sendMessage: jasmine.Spy };
  let chat: ChatComponent;
  beforeEach(() => {
    api = { sendMessage: jasmine.createSpy('sendMessage') };
    chat = new ChatComponent({} as any, api as any, {});
  });
  it('muestra el HTML recibido como texto y solo resalta los importes', () => {
    const formatted = chat.formatMessage('<img src=x onerror="alert(1)"><script>alert(2)</script> L 3,200.00 & saldo');
    expect(formatted).not.toContain('<img');
    expect(formatted).not.toContain('<script');
    expect(formatted).toContain('&lt;img');
    expect(formatted).toContain('<b>L 3,200.00</b> &amp; saldo');
    expect(chat.formatMessage('')).toBe('');
  });
  it('presenta la etiqueta de promoción sin cambiar el mensaje del usuario ni permitir HTML', () => {
    const text = 'Futura, no debe mostrarse en noviembre <img src=x> L 25.00';
    expect(chat.formatMessage(text, 'bot')).toContain('Promoción de diciembre de demostración &lt;img');
    expect(chat.formatMessage(text, 'user')).toContain('Futura, no debe mostrarse en noviembre &lt;img');
    expect(chat.formatMessage(text, 'bot')).toContain('<b>L 25.00</b>');
  });
  it('muestra el saldo del servidor y conserva el borrador del usuario', () => {
    api.sendMessage.and.returnValues(of({ reply: 'Menú' }), of({ reply: 'Cartera y vencimientos' }), of({ reply: 'Saldo pendiente: L 3,200.00' }));
    chat.input = 'CLI-001'; chat.viewWallet();
    expect(chat.messages().at(-1)?.text).toBe('Saldo pendiente: L 3,200.00');
    expect(chat.input).toBe('CLI-001'); expect(chat.sending()).toBeFalse();
    expect(api.sendMessage.calls.allArgs()).toEqual([['menu'], ['7'], ['7']]);
  });
  it('una cuenta sin permiso no dispara la opción 1 de otro menú', () => {
    api.sendMessage.and.returnValues(of({ reply: 'Menú' }), of({ reply: 'No tienes permiso para esa ruta' }));
    chat.viewWallet();
    expect(api.sendMessage.calls.allArgs()).toEqual([['menu'], ['7']]);
    expect(chat.messages().at(-1)?.text).toContain('No tienes permiso');
    expect(chat.sending()).toBeFalse();
  });
  it('un fallo del servidor no fabrica saldo ni continúa la secuencia', () => {
    api.sendMessage.and.returnValue(throwError(() => ({ error: { message: 'Servicio no disponible' } })));
    chat.viewWallet();
    expect(chat.error()).toBe('Servicio no disponible');
    expect(api.sendMessage).toHaveBeenCalledTimes(1);
    expect(chat.messages().some(message => message.text.includes('Saldo pendiente'))).toBeFalse();
    expect(chat.sending()).toBeFalse();
  });
  it('doble clic no duplica una consulta pendiente', () => {
    const pending = new Subject<{ reply: string }>(); api.sendMessage.and.returnValue(pending);
    chat.viewWallet(); chat.viewWallet();
    expect(api.sendMessage).toHaveBeenCalledTimes(1);
    pending.error({}); expect(chat.sending()).toBeFalse();
  });

  it('abre cotizaciones desde el menú principal y conserva el borrador',()=>{
    api.sendMessage.and.returnValues(of({reply:'Menú principal'}),of({reply:'Cotizaciones'}));
    chat.input='Mi consulta';chat.viewCommercialMenu('11');
    expect(api.sendMessage.calls.allArgs()).toEqual([['menu'],['11']]);
    expect(chat.messages().at(-1)?.text).toBe('Cotizaciones');expect(chat.input).toBe('Mi consulta');
  });

  it('el menú automático sigue al saludo sin inventar mensajes del usuario y conserva el borrador', () => {
    api.sendMessage.and.returnValue(of({ reply: 'Menú principal del servidor', followUp: 'Selecciona una opción' }));
    chat.input = 'Consulta pendiente';
    chat.showMainMenu();
    expect(api.sendMessage.calls.allArgs()).toEqual([['menu']]);
    expect(chat.messages().map(message => message.from)).toEqual(['bot', 'bot', 'bot']);
    expect(chat.messages().at(-2)?.text).toBe('Menú principal del servidor');
    expect(chat.input).toBe('Consulta pendiente');
    expect(chat.sending()).toBeFalse();
  });

  it('un fallo al cargar el menú conserva el saludo y permite reintentar', () => {
    api.sendMessage.and.returnValue(throwError(() => new Error('Sin conexión')));
    chat.showMainMenu();
    expect(chat.messages().length).toBe(1);
    expect(chat.error()).toContain('reintentar');
    expect(chat.sending()).toBeFalse();
    api.sendMessage.and.returnValue(of({ reply: 'Menú recuperado' }));
    chat.showMainMenu();
    expect(chat.messages().at(-1)?.text).toBe('Menú recuperado');
    expect(chat.error()).toBeNull();
  });

  it('el menú pendiente bloquea un segundo inicio y consultas simultáneas de cartera', () => {
    const pending = new Subject<{ reply: string }>();
    api.sendMessage.and.returnValue(pending);
    chat.showMainMenu(); chat.showMainMenu(); chat.viewWallet();
    expect(api.sendMessage).toHaveBeenCalledTimes(1);
    pending.next({ reply: 'Menú' }); pending.complete();
    expect(chat.sending()).toBeFalse();
  });
});
