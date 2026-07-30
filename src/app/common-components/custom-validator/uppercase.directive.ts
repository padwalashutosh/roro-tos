import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appUppercase]'
})
export class UppercaseDirective {
  constructor(
    private el: ElementRef,
    private control: NgControl
  ) {}

  @HostListener('input', ['$event']) onInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const startPos = input.selectionStart;
    const endPos = input.selectionEnd;
    
    const upperValue = input.value.toUpperCase();
    if (this.control.control) {
      this.control.control.setValue(upperValue, { emitEvent: false });
    }
    input.value = upperValue;
    input.setSelectionRange(startPos, endPos);
  }
}