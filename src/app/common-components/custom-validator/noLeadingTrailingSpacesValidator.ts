import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function noLeadingTrailingSpacesValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;

    // No error for empty or null values
    if (value == null || value === '') {
      return null; // No error for empty values
    }

    // Ensure value is a string
    if (typeof value !== 'string') {
      return { invalidFormat: true }; // Invalid if value is not a string
    }

    // Check if the value consists only of spaces
    if (value.trim() === '') {
      return { invalidFormat: true };
    }

    const trimmedValue = value.trim();

    // Check for leading or trailing spaces
    const hasLeadingTrailingSpaces = value !== trimmedValue;

    // Check if there are consecutive spaces
    const hasConsecutiveSpaces = / {2,}/.test(trimmedValue); // Adjusted regex to check for 2 or more spaces

    if (hasLeadingTrailingSpaces || hasConsecutiveSpaces) {
      return { invalidFormat: true };
    }

    return null; // Valid
  };
}
