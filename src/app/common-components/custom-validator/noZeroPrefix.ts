import { AbstractControl, ValidatorFn } from '@angular/forms';

export function noZeroPrefix(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const value = control.value;
    if (value && value.charAt(0) === '0') {
      return { 'noZeroPrefix': true };
    }
    return null;
  };
}
