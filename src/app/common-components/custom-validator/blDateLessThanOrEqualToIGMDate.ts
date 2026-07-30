import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

// Custom Validator - बिना date-fns के
export function blDateLessThanOrEqualToIGMDate(igmDateControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const blDateValue = control.value;                    // BL Date (string या Date object)
        const igmDateValue = control.parent?.get(igmDateControlName)?.value;

        // अगर कोई date नहीं भरा तो validation skip
        if (!blDateValue || !igmDateValue) {
            return null;
        }

        // दोनों dates को Date object में convert (mat-datepicker string 'YYYY-MM-DD' format देता है)
        const blDate = new Date(blDateValue);
        const igmDate = new Date(igmDateValue);

        // आज की तारीख (time को 00:00:00 करके सिर्फ date compare)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 1. Future date check (आज से आगे नहीं होनी चाहिए)
        if (blDate > today) {
            return { futureDateNotAllowed: true };
        }

        // 2. BL Date > IGM Date check
        if (blDate > igmDate) {
            return { blDateAfterIGMDate: true };
        }

        return null;
    };
}