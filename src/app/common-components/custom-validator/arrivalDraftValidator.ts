import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function arrivalDraftValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const fore = group.get('arrivaldraftfore')?.value;
    const aft = group.get('arrivaldraftaft')?.value;

    if (fore == null || aft == null || fore === '' || aft === '') {
      return null; // skip validation if one is empty
    }

    const foreNum = Number(fore);
    const aftNum = Number(aft);

    // 🚨 If Aft <= Fore → invalid
    if (aftNum <= foreNum) {
      group.get('arrivaldraftaft')?.setErrors({ aftNotGreater: true });
      return { aftNotGreater: true };
    } else {
      // ✅ remove error when valid
      if (group.get('arrivaldraftaft')?.hasError('aftNotGreater')) {
        group.get('arrivaldraftaft')?.updateValueAndValidity({ onlySelf: true, emitEvent: false });
        group.get('arrivaldraftaft')?.setErrors(null);
      }
      return null;
    }
  };
}
