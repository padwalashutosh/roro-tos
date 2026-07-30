import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";
import { DatePipe } from '@angular/common';

export function dateOrderValidator(datePipe: DatePipe, firstDateField: string, secondDateField: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const firstDate = control.get(firstDateField)?.value;
    const secondDate = control.get(secondDateField)?.value;

    // Format the dates using DatePipe
    const formattedFirstDate = datePipe.transform(firstDate, 'dd-MM-yyyy');
    const formattedSecondDate = datePipe.transform(secondDate, 'dd-MM-yyyy');

    // Parse the formatted dates back into Date objects for comparison
    const firstDateObj = formattedFirstDate ? new Date(formattedFirstDate.split('-').reverse().join('-')) : null;
    const secondDateObj = formattedSecondDate ? new Date(formattedSecondDate.split('-').reverse().join('-')) : null;

    if (firstDateObj && secondDateObj) {
      if (secondDateObj < firstDateObj) {
        // Return error at the form level if second date is before the first date
        return { dateOrderInvalid: true };
      }
    }

    return null;
  };
}
