import { Directive, HostListener } from '@angular/core';

@Directive({
  selector: '[appPreventPaste]'
})
export class PreventPasteDirective {

  constructor() {}

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
  }
}
