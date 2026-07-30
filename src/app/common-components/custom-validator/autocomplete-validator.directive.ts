import { Directive, Input, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';
import { MatAutocompleteTrigger } from '@angular/material/autocomplete';

@Directive({
  selector: '[appAutocompleteValidator]',
})
export class AutocompleteValidatorDirective {
  @Input() appAutocompleteValidator: any[] = [];
  @Input() displayProperty?: string; // New: specify which property to use for display

  constructor(
    private el: ElementRef,
    private control: NgControl,
    private autocompleteTrigger: MatAutocompleteTrigger
  ) {}

  @HostListener('blur')
  onBlur() {
    this.validateAutocomplete();
  }

  @HostListener('input')
  onInput() {
    if (this.control.errors?.['invalidAutocomplete']) {
      this.control.control?.setErrors(null);
    }
  }

  validateAutocomplete(): void {
    if (!this.appAutocompleteValidator || this.appAutocompleteValidator.length === 0) {
      return;
    }

    const inputValue = this.control.value;
    if (!inputValue) {
      return;
    }

    // Check if the input value exists in the options
    const optionExists = this.appAutocompleteValidator.some(option => 
      this.compareValues(option, inputValue)
    );

    if (!optionExists) {
      this.control.control?.setErrors({
        invalidAutocomplete: {
          value: inputValue,
          message: 'Please select a valid option from the list.'
        }
      });
    }
  }

  private compareValues(option: any, inputValue: any): boolean {
    // Handle direct matches first
    if (option === inputValue) return true;
    
    // Handle object comparison
    if (typeof option === 'object' && option !== null) {
      // Use displayProperty if specified
      if (this.displayProperty) {
        return this.getPropertyValue(option, this.displayProperty) === inputValue ||
               this.getPropertyValue(option, this.displayProperty) === this.getDisplayValue(inputValue);
      }
      // Fallback to any property match
      return Object.values(option).some(val => val === inputValue);
    }
    
    // Handle string/number comparison
    return option == inputValue; // Loose equality for type conversion
  }

  private getDisplayValue(value: any): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') {
      return this.displayProperty ? this.getPropertyValue(value, this.displayProperty) : JSON.stringify(value);
    }
    return value.toString();
  }

  private getPropertyValue(obj: any, prop: string): any {
    if (!obj || !prop) return null;
    return prop.split('.').reduce((o, i) => o?.[i], obj);
  }
}