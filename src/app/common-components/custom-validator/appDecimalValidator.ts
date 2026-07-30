import { Directive } from '@angular/core';
import { NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';

@Directive({
  selector: '[appDecimalValidator]',
  providers: [{
    provide: NG_VALIDATORS,
    useExisting: DecimalValidatorDirective,
    multi: true
  }]
})
export class DecimalValidatorDirective implements Validator {
  validate(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }

    const value = control.value.toString();
    const decimalRegex = /^\d+(\.\d{1,3})?$/;
    
    if (!decimalRegex.test(value)) {
      return { 'decimalPlaces': true };
    }

    const numValue = parseFloat(value);
    if (numValue > 50000000) {
      return { 'maxValue': true };
    }

    return null;
  }
}