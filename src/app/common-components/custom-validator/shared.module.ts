// shared.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PreventPasteDirective } from './preventpastedirective';
import { CapitalizeFirstLetterDirective } from './CapitalizeFirstLetterDirective';
import { UppercaseDirective } from './uppercase.directive';
import { TrimDirective } from './trimDirective';
import { SpecialCharsDirective } from './specialCharsDirective';
import { AutocompleteSpecialDirective } from './AutocompleteSpecialDirective';
import { NumbersOnlyDirective } from './NumbersOnlyDirective';
import { NoNumbersDirective } from './NoNumbersDirective';
import { NumberRangeDirective } from './NumberRangeDirective';
import { NoPastDateDirective } from './NoPastDateDirective';
import { AutocompleteValidatorDirective } from './autocomplete-validator.directive';
import { LoaValidatorDirective } from './vessel-dimensions-number-range.directive';
import { DisableDatepickerInputDirective } from './datepicker-input-disable.directive';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { NotificationBadgeComponent } from '../notification-badge/notification-badge.component';
import { ClickOutsideDirective } from './click-outside.directive';
import { NoZeroOrNegativeDirective } from './noZeroOrNegative';
import { NrtValidatorDirective } from './nrtValidatorDirective';


@NgModule({
  declarations: [PreventPasteDirective, CapitalizeFirstLetterDirective, UppercaseDirective, TrimDirective, SpecialCharsDirective, AutocompleteSpecialDirective, NumbersOnlyDirective, NoNumbersDirective, NumberRangeDirective, NoPastDateDirective, AutocompleteValidatorDirective, AutocompleteValidatorDirective, LoaValidatorDirective, NrtValidatorDirective, DisableDatepickerInputDirective, NotificationBadgeComponent, ClickOutsideDirective, NoZeroOrNegativeDirective],
  imports: [CommonModule,
    MatIconModule,
    MatBadgeModule],
  exports: [PreventPasteDirective, CapitalizeFirstLetterDirective, UppercaseDirective, TrimDirective, SpecialCharsDirective, AutocompleteSpecialDirective, NumbersOnlyDirective, NoNumbersDirective, NumberRangeDirective, NoPastDateDirective, AutocompleteValidatorDirective, AutocompleteValidatorDirective, LoaValidatorDirective, NrtValidatorDirective, DisableDatepickerInputDirective, NotificationBadgeComponent, ClickOutsideDirective, NoZeroOrNegativeDirective]
})
export class SharedModule { }
