import { Directive, ElementRef, Input, OnChanges, SimpleChanges, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appHighlightChange]',
  standalone: true
})
export class HighlightChangeDirective implements OnChanges {
  @Input() appHighlightChange: number = 0;

  private previousValue: number | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['appHighlightChange'] && this.previousValue !== null) {
      const currentValue = changes['appHighlightChange'].currentValue;
      const previous = this.previousValue;

      if (currentValue > previous) {
        this.flash('flash-green');
      } else if (currentValue < previous) {
        this.flash('flash-red');
      }
    }

    this.previousValue = this.appHighlightChange;
  }

  private flash(className: string): void {
    this.renderer.addClass(this.el.nativeElement, className);

    setTimeout(() => {
      this.renderer.removeClass(this.el.nativeElement, className);
    }, 600);
  }
}
