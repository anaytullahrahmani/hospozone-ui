import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [NgFor, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './pagination.component.html'
})
export class PaginationComponent {
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() total = 0;
  @Output() pageChange = new EventEmitter<number>();

  get pages() { return Math.max(1, Math.ceil(this.total / this.pageSize)); }
  get from() { return Math.min(this.total, (this.page - 1) * this.pageSize + 1); }
  get to() { return Math.min(this.total, this.page * this.pageSize); }
  get pageList(): number[] {
    const n = this.pages, p = this.page;
    if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
    const set = [1, p - 1, p, p + 1, n].filter(x => x >= 1 && x <= n);
    const out: number[] = [];
    [...new Set(set)].sort((a, b) => a - b).forEach((x, i, arr) => { if (i && x - arr[i - 1] > 1) out.push(0); out.push(x); });
    return out;
  }
  go(p: number) { if (p >= 1 && p <= this.pages && p !== this.page) this.pageChange.emit(p); }
}
