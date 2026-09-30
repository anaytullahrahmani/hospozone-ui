import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, Output, ViewChild } from '@angular/core';
import { NgClass, NgIf } from '@angular/common';

/**
 * Accessible modal without Bootstrap JS: role=dialog, Esc to close,
 * focus moved into the dialog on open, body scroll locked.
 * Projects `[modal-footer]` content into the footer slot.
 */
@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [NgIf, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements OnChanges {
  @Input() open = false;
  @Input() title = '';
  @Input() subtitle = '';
  @Input() size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
  @Output() close = new EventEmitter<void>();
  @ViewChild('dialog') dialog?: ElementRef<HTMLElement>;

  ngOnChanges(): void {
    document.body.style.overflow = this.open ? 'hidden' : '';
    if (this.open) setTimeout(() => this.dialog?.nativeElement.focus(), 30);
  }

  @HostListener('document:keydown.escape')
  onEsc() { if (this.open) this.close.emit(); }

  onWrapClick(e: MouseEvent) {
    if (e.target === e.currentTarget) this.close.emit();
  }
}
