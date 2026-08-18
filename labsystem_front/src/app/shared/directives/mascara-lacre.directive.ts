import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appMascaraLacre]',
  standalone: true,
})
export class MascaraLacreDirective {
  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input', ['$event'])
  onInput(_event: Event): void {
    const input = this.el.nativeElement;
    const sanitized = input.value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (sanitized === input.value) return;
    input.value = sanitized;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
