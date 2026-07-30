import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function enrollmentNumberValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value || '';
    const pattern = /^[a-zA-Z0-9\-\/]*$/;
    const isValid = pattern.test(value);
    return isValid ? null : { invalidFormat: true };
  };
}
