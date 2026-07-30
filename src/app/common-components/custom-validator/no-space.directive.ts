import { Directive, HostListener } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[appNoSpace]'
})
export class NoSpaceDirective {

  constructor(private ngControl: NgControl) {}

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    // Prevent space key
    if (event.key === ' ' || event.keyCode === 32) {
      event.preventDefault();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    // Get pasted content
    const pastedContent = event.clipboardData?.getData('text');
    // Remove spaces from pasted content
    if (pastedContent) {
      const cleanedContent = pastedContent.replace(/\s+/g, '');
      event.preventDefault();
      this.ngControl.control?.setValue(cleanedContent);
    }
  }
}
