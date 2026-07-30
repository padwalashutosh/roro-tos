import { Directive, forwardRef } from '@angular/core';
import {
    AbstractControl,
    NG_VALIDATORS,
    ValidationErrors,
    Validator
} from '@angular/forms';

@Directive({
    selector: '[appNoPastDate]',
    providers: [
        {
            provide: NG_VALIDATORS,
            useExisting: forwardRef(() => NoPastDateDirective),
            multi: true
        }
    ]
})
export class NoPastDateDirective implements Validator {
    validate(control: AbstractControl): ValidationErrors | null {
        if (!control.value) return null;

        const selectedDate = new Date(control.value);
        const today = new Date();

        // Remove time part
        selectedDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);

        return selectedDate < today ? { noPastDate: true } : null;
    }
}
