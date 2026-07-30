import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appCapitalizeFirstLetter]'
})
export class CapitalizeFirstLetterDirective {
  constructor(private el: ElementRef, private control: NgControl) {}

  @HostListener('input', ['$event']) onInput(event: Event): void {
    this.capitalizeFirstLetter();
  }

  @HostListener('blur', ['$event']) onBlur(event: Event): void {
    this.capitalizeFirstLetter();
  }

  private capitalizeFirstLetter(): void {
    const input = this.el.nativeElement;
    const value = input.value;
    if (value && value.length > 0) {
      const capitalizedValue = value.charAt(0).toUpperCase() + value.slice(1);
      if (this.control && this.control.control) {
        this.control.control.setValue(capitalizedValue, { emitEvent: false });
      }
    }
  }
}
