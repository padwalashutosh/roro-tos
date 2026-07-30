import { AbstractControl, ValidationErrors, ValidatorFn, FormGroup } from '@angular/forms';

/**
 * DO Order Qty <= Gross Weight OR Gross Volume
 */
export const doOrderQtyLimitValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  if (!control.parent) return null;

  const group = control.parent as FormGroup;

  const doOrderQty = Number(control.value);
  const grossWeight = Number(group.get('grossWeight')?.value);
  const grossVolume = Number(group.get('grossVolume')?.value);

  if (!doOrderQty) return null;

  if (
    (grossWeight && doOrderQty > grossWeight) ||
    (grossVolume && doOrderQty > grossVolume)
  ) {
    return { doQtyExceedsGross: true };
  }

  return null;
};


/**
 * Transporter Qty <= DO Order Qty
 */
export const transporterQtyValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  if (!control.parent?.parent?.parent) return null;

  const mainForm = control.parent.parent.parent as FormGroup;

  const transporterQty = Number(control.value);
  const doLineItems = mainForm.get('doLineItems') as any;

  if (!transporterQty || !doLineItems?.length) return null;

  const totalDoQty = doLineItems.controls.reduce(
    (sum: number, item: FormGroup) =>
      sum + Number(item.get('doOrderQty')?.value || 0),
    0
  );

  if (transporterQty > totalDoQty) {
    return { transporterQtyExceedsDoQty: true };
  }

  return null;
};
