import { Directive, ElementRef, HostListener } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, ValidationErrors, Validator } from '@angular/forms';

@Directive({
  selector: '[appLoaValidator]',
  providers: [{
    provide: NG_VALIDATORS,
    useExisting: LoaValidatorDirective,
    multi: true
  }]
})
export class LoaValidatorDirective implements Validator {
  constructor(private el: ElementRef) { }

  @HostListener('input', ['$event']) onInputChange(event: Event) {
    const initialValue = this.el.nativeElement.value;
    // Allow only numbers and single decimal point
    this.el.nativeElement.value = initialValue.replace(/[^0-9.]/g, '');
    // Allow only one decimal point
    this.el.nativeElement.value = this.el.nativeElement.value.replace(/\.(?=.*\.)/g, '');

    if (initialValue !== this.el.nativeElement.value) {
      event.stopPropagation();
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (value === null || value === undefined || value === '') {
      return null; // Let required validator handle empty values
    }

    const numValue = Number(value);

    const valueStr = value.toString();

    // Check decimal places (max 3 allowed)
    if (valueStr.includes('.')) {
      const decimalPart = valueStr.split('.')[1];
      if (decimalPart.length > 3) {
        return { decimalLimit: { allowed: 3 } };
      }
    }

    if (isNaN(numValue)) {
      return { invalidNumber: true };
    }

    if (numValue === 0) {
      return { zeroValue: true };
    }

    if (numValue < 0.01) {
      return { minLoa: { min: 0.01, actual: numValue } };
    }

    if (numValue > 999.999) {
      return { maxLoa: { max: 999.999, actual: numValue } };
    }

    return null;
  }
}