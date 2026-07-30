import { Directive, ElementRef, HostListener, Renderer2, OnInit } from '@angular/core';

@Directive({
  selector: 'input[matDatepicker], input[mat-mdc-datepicker]'
})
export class DisableDatepickerInputDirective implements OnInit {
  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit() {
    // Triple protection
    this.renderer.setAttribute(this.el.nativeElement, 'readonly', 'true');
    this.renderer.setProperty(this.el.nativeElement, 'readOnly', true);
    this.el.nativeElement.autocomplete = 'off';
    
    // Additional MDC-specific class handling
    this.renderer.addClass(this.el.nativeElement, 'mdc-text-field__input');
    
    // Disable cursor and selection
    this.renderer.setStyle(this.el.nativeElement, 'caret-color', 'transparent');
    this.renderer.setStyle(this.el.nativeElement, 'cursor', 'default');
  }

  @HostListener('keydown', ['$event']) 
  onKeyDown(event: KeyboardEvent) {
    if (!['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  @HostListener('drop', ['$event'])
  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {
    // Allow clicks for datepicker toggle
    const isToggle = (event.target as Element).closest('.mat-datepicker-toggle, .mat-mdc-datepicker-toggle');
    if (!isToggle) {
      event.preventDefault();
      // Prevent text selection
      this.renderer.setStyle(this.el.nativeElement, 'user-select', 'none');
    }
  }

  @HostListener('focus', ['$event'])
  onFocus(event: FocusEvent) {
    // Remove focus outline/blink
    this.renderer.setStyle(this.el.nativeElement, 'outline', 'none');
  }
}