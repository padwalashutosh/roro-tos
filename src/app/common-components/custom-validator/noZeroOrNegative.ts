import { Directive, HostListener } from '@angular/core';

@Directive({
    selector: '[appNoZeroOrNegative]'
})
export class NoZeroOrNegativeDirective {

    // Prevent typing invalid characters
    @HostListener('keypress', ['$event'])
    onKeyPress(event: KeyboardEvent): void {
        const inputChar = event.key;
        const input = event.target as HTMLInputElement;
        const currentValue = input.value;

        if (inputChar === '-' || (inputChar === '0' && currentValue.length === 0)) {
            event.preventDefault();
            return;
        }

        if (!/[\d.]/.test(inputChar)) {
            event.preventDefault();
            return;
        }
    }

    // Prevent pasting invalid values
    @HostListener('paste', ['$event'])
    onPaste(event: ClipboardEvent): void {
        event.preventDefault();
        const pastedText = event.clipboardData?.getData('text/plain') || '';
        const input = event.target as HTMLInputElement;

        const start = input.selectionStart || 0;
        const end = input.selectionEnd || 0;
        const currentValue = input.value;
        const newValue = currentValue.slice(0, start) + pastedText + currentValue.slice(end);

        const num = Number(newValue);
        if (!isNaN(num) && num > 0) {
            input.value = newValue;
            input.dispatchEvent(new Event('input'));
        }
    }

    // 🚨 This handles spinner arrows (up/down) or programmatic input
    @HostListener('input', ['$event'])
    onInput(event: Event): void {
        const input = event.target as HTMLInputElement;
        const value = input.value;

        if (!value) return;

        const num = Number(value);

        if (isNaN(num) || num <= 0) {
            input.value = ''; // Clear invalid value
            input.dispatchEvent(new Event('input')); // notify Angular form control
        }
    }
}
