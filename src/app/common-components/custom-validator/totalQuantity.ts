// total-quantity-validator.directive.ts
import { Directive, ElementRef } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
    selector: '[appTotalQuantityValidator]'
})
export class TotalQuantityValidatorDirective {
    constructor(private el: ElementRef, private control: NgControl) {
        const element = this.el.nativeElement;

        element.addEventListener('blur', () => {
            if (this.control.control) {
                const value = this.control.control.value;

                if (value !== null && value !== undefined && value !== '') {
                    const strValue = value.toString();
                    const regex = /^\d{1,8}(\.\d{1,3})?$/;

                    const isValid = regex.test(strValue) && parseFloat(value) <= 99999999.999;

                    if (!isValid) {
                        this.control.control.setErrors({ invalidDecimal: true });
                    } else {
                        const existingErrors = this.control.control.errors;
                        if (existingErrors) {
                            delete existingErrors['invalidDecimal'];

                            if (Object.keys(existingErrors).length === 0) {
                                this.control.control.setErrors(null);
                            } else {
                                this.control.control.setErrors(existingErrors);
                            }
                        }
                    }
                }
            }
        });
    }
}
