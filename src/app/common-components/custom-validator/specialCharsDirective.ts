import { Directive, ElementRef, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appSpecialChars]'
})
export class SpecialCharsDirective {
  // Allowed special characters: - . / _ and space
  private regex: RegExp = new RegExp(/^[a-zA-Z0-9-\s]*$/);

  // Special keys that we want to allow
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Delete'];

  constructor(private el: ElementRef, private control: NgControl) { }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    // Allow special keys
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }

    // Get the current value
    const current: string = this.el.nativeElement.value;
    // Get the position of the cursor
    const position = this.el.nativeElement.selectionStart;
    // Get the next value after key press
    const next: string = [current.slice(0, position), event.key, current.slice(position)].join('');

    // Check if the next value would start with 0
    if (next && next.length > 0 && next[0] === '0' && (position === 0 || current.length === 0)) {
      event.preventDefault();
      return;
    }

    // If the next value doesn't match the regex, prevent the keypress
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    // Get pasted data
    const clipboardData = event.clipboardData || (window as any).clipboardData;
    const pastedText = clipboardData.getData('text');

    // Check if pasted text starts with 0
    if (pastedText && pastedText.length > 0 && pastedText[0] === '0') {
      event.preventDefault();
      return;
    }

    // If pasted text contains invalid characters, prevent the paste
    if (!this.regex.test(pastedText)) {
      event.preventDefault();
    }
  }
}