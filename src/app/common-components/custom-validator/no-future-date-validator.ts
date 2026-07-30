import { AbstractControl, ValidatorFn } from '@angular/forms';

export function noFutureDateValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    if (!control.value) {
      return null; // Skip validation if empty
    }

    const selectedDate = new Date(control.value);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of day to include today

    if (selectedDate > today) {
      return { futureDate: true }; // Error if date is in the future
    }
    return null; // Valid if past or today
  };
}