import { Directive, HostListener } from '@angular/core';

@Directive({
    selector: '[appAutocompleteSpecial]'
})
export class AutocompleteSpecialDirective {
    private regex: RegExp = /^[a-zA-Z]+$/;

    @HostListener('keypress', ['$event'])
    onKeyPress(event: KeyboardEvent): void {
        const inputChar = event.key;
        if (!this.regex.test(inputChar)) {
            event.preventDefault(); // block non-letter input
        }
    }

    @HostListener('paste', ['$event'])
    onPaste(event: ClipboardEvent): void {
        const pastedText = event.clipboardData?.getData('text/plain') || '';
        if (!this.regex.test(pastedText)) {
            event.preventDefault(); // block invalid paste
        }
    }
}
