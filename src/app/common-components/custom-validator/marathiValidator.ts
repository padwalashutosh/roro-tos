import { AbstractControl, ValidationErrors } from '@angular/forms';

export function marathiValidator(control: AbstractControl): ValidationErrors | null {
  const marathiRegEx = /^[\u0900-\u097F\s]*$/;  // Regular expression for Marathi characters
  const value = control.value;

  if (value && !marathiRegEx.test(value)) {
    return { 'notMarathi': true };  // Custom error if input is not in Marathi
  }
  return null;
}
