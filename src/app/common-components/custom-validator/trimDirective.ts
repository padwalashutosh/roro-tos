// Add this directive to prevent leading/trailing spaces
import { Directive, ElementRef } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appTrim]'
})
export class TrimDirective {
  constructor(private el: ElementRef, private control: NgControl) {
    const element = this.el.nativeElement;
    element.addEventListener('blur', () => {
      if (this.control.control) {
        const currentValue = this.control.control.value;
        if (typeof currentValue === 'string') {
          this.control.control.setValue(currentValue.trim());
        }
      }
    });
  }
}
