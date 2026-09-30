import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgClass, NgIf } from '@angular/common';

/** Photo avatar with graceful initials fallback (offline / broken image). */
@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [NgIf, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './avatar.component.html',
  styles: [`
    .avatar { display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; overflow: hidden; flex-shrink: 0; font-weight: 700; }
    .avatar img { width: 100%; height: 100%; object-fit: cover; }
    .tone-0 { background: #e6f4f3; color: #0d7c7a; } .tone-1 { background: #eef0ff; color: #3f3cbb; }
    .tone-2 { background: #fff4e5; color: #b45309; } .tone-3 { background: #fdecf3; color: #be185d; }
  `]
})
export class AvatarComponent {
  @Input() src?: string;
  @Input() name = '';
  @Input() size = 40;
  failed = false;
  get initials() { return this.name.replace(/^Dr\.?\s*/i, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase(); }
  get tone() { return (this.name.length % 4); }
}
