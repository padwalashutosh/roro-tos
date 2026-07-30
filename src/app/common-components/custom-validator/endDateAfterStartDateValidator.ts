import { AbstractControl, ValidatorFn } from "@angular/forms";

export function endDateAfterStartDateValidator(startDateField: string, endDateField: string): ValidatorFn {
    return (formGroup: AbstractControl): { [key: string]: any } | null => {
        console.log('Validator Running for:', startDateField, endDateField);
        const startDateControl = formGroup.get(startDateField);
        const endDateControl = formGroup.get(endDateField);

        if (!startDateControl || !endDateControl) {
            return null;
        }

        const startDate = startDateControl.value;
        const endDate = endDateControl.value;

        console.log('Start Date:', startDate);
        console.log('End Date:', endDate);

        if (!startDate || !endDate) {
            return null;
        }

        return new Date(startDate) <= new Date(endDate) ? null : { endBeforeStart: true };
    };
}