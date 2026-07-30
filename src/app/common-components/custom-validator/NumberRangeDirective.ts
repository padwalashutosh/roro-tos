import { Directive, HostListener, Input } from '@angular/core';
import {
  AbstractControl,
  NG_VALIDATORS,
  ValidationErrors,
  Validator
} from '@angular/forms';

@Directive({
  selector: '[appNumberRange]',
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: NumberRangeDirective,
      multi: true
    }
  ]
})
export class NumberRangeDirective implements Validator {
  @Input() min: number = 0.01;
  @Input() max: number = 999999.99;

  // Main validation logic
  validate(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    
    // Handle empty or null values
    if (value === null || value === undefined || value === '') {
      return null; // Let required validator handle empty values
    }

    const numericValue = typeof value === 'number' ? value : parseFloat(value);
    
    // Check if it's a valid number
    if (isNaN(numericValue)) {
      return { invalidNumber: true };
    }

    // Range check
    if (numericValue < this.min) {
      return { min: { requiredMin: this.min, actual: numericValue } };
    }

    if (numericValue > this.max) {
      return { max: { requiredMax: this.max, actual: numericValue } };
    }

    // Decimal precision check (max 2 digits after decimal)
    // For number inputs, we need to check the string representation
    const stringValue = value.toString();
    const decimalMatch = stringValue.match(/^\d+(\.\d{0,2})?$/);
    if (!decimalMatch) {
      return { decimalPrecision: true };
    }

    return null;
  }

  // For text inputs: Allow only digits and max one dot
  @HostListener('keypress', ['$event'])
  onKeyPress(event: KeyboardEvent): void {
    const element = event.target as HTMLInputElement;
    
    // Skip validation for number inputs as browser handles basic numeric input
    if (element.type === 'number') {
      return;
    }

    const inputChar = event.key;
    const currentValue = element.value;

    // Prevent non-numeric characters and multiple dots
    if (!/[0-9.]/.test(inputChar) || (inputChar === '.' && currentValue.includes('.'))) {
      event.preventDefault();
      return;
    }

    // Restrict to two digits after decimal
    const selectionStart = element.selectionStart ?? 0;
    const selectionEnd = element.selectionEnd ?? 0;
    const newValue = currentValue.substring(0, selectionStart) + inputChar + currentValue.substring(selectionEnd);

    const decimalIndex = newValue.indexOf('.');
    if (decimalIndex !== -1 && newValue.length - decimalIndex > 3) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    const element = event.target as HTMLInputElement;
    
    // Skip validation for number inputs
    if (element.type === 'number') {
      return;
    }

    const pasteData = event.clipboardData?.getData('text') || '';
    const regex = /^\d+(\.\d{0,2})?$/;
    if (!regex.test(pasteData)) {
      event.preventDefault();
    }
  }

  // Additional listener for number inputs to handle step restrictions
  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const element = event.target as HTMLInputElement;
    
    if (element.type === 'number') {
      const value = parseFloat(element.value);
      
      // If it's a valid number, check decimal places
      if (!isNaN(value)) {
        const stringValue = element.value;
        const decimalIndex = stringValue.indexOf('.');
        
        // Truncate to 2 decimal places if necessary
        if (decimalIndex !== -1 && stringValue.length - decimalIndex > 3) {
          const truncated = value.toFixed(2);
          element.value = truncated;
          
          // Trigger change detection
          element.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    }
  }
}