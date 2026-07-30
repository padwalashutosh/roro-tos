import { Directive, HostListener } from '@angular/core';

@Directive({
    selector: '[appNoNumbers]'
})
export class NoNumbersDirective {

    @HostListener('keydown', ['$event'])
    onKeyDown(event: KeyboardEvent): void {
        const blockedKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

        // Allow navigation, backspace, etc.
        const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];

        if (blockedKeys.includes(event.key) && !allowedKeys.includes(event.key)) {
            event.preventDefault();
        }
    }

    @HostListener('paste', ['$event'])
    onPaste(event: ClipboardEvent): void {
        const pastedInput: string = event.clipboardData?.getData('text') ?? '';

        // Sirf numbers check karein - agar pure text mein koi number hai
        if (/\d/.test(pastedInput)) {
            event.preventDefault();

            // Numbers hata kar filtered text paste karein
            const filteredText = pastedInput.replace(/\d/g, '');
            if (filteredText) {
                const target = event.target as HTMLInputElement;
                document.execCommand('insertText', false, filteredText);
            }
        }
    }
}
