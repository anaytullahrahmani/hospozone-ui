import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';

export interface ChartSeries { name: string; values: number[]; color: string; }

/** Categorical slots (validated order) — assigned by entity, never cycled. */
export const SERIES_COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#4a3aa7', '#e34948'];

const PAD_L = 44, PAD_R = 12, PAD_T = 12, PAD_B = 28;

/** Axis max = 4 × a "nice" step (1, 2, 2.5, 5 × 10^n), so every tick is a round number. */
function niceMax(v: number): number {
  if (v <= 0) return 4;
  const raw = v / 4;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  return Math.max(4, step * 4);
}

function compact(v: number): string {
  if (v >= 1e7) return (v / 1e7).toFixed(1).replace(/\.0$/, '') + 'Cr';
  if (v >= 1e5) return (v / 1e5).toFixed(1).replace(/\.0$/, '') + 'L';
  if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
}

/** Measures its host so SVG is drawn at real pixel width (crisp text on every screen size). */
@Directive()
abstract class AxisChart implements AfterViewInit, OnDestroy {
  private host = inject(ElementRef<HTMLElement>);
  private cdr = inject(ChangeDetectorRef);
  private ro?: ResizeObserver;
  W = 640;
  ngAfterViewInit() {
    if (typeof ResizeObserver === 'undefined') return;
    this.ro = new ResizeObserver(entries => {
      const w = Math.round(entries[0].contentRect.width);
      if (w > 0 && w !== this.W) { this.W = w; this.cdr.markForCheck(); }
    });
    this.ro.observe(this.host.nativeElement);
  }
  ngOnDestroy() { this.ro?.disconnect(); }

  @Input() labels: string[] = [];
  @Input() series: ChartSeries[] = [];
  @Input() height = 240;
  @Input() prefix = '';
  @Input() ariaLabel = 'Chart';
  hover: number | null = null;

  readonly PAD_L = PAD_L; readonly PAD_T = PAD_T;
  get plotW() { return this.W - PAD_L - PAD_R; }
  get plotH() { return this.height - PAD_T - PAD_B; }
  get max() { return niceMax(Math.max(0, ...this.series.flatMap(s => s.values))); }
  get ticks() { return [0, 0.25, 0.5, 0.75, 1].map(f => ({ y: PAD_T + this.plotH * (1 - f), label: compact(this.max * f) })); }
  get band() { return this.plotW / Math.max(1, this.labels.length); }
  y(v: number) { return PAD_T + this.plotH * (1 - v / this.max); }
  fmt(v: number) { return this.prefix + v.toLocaleString('en-IN'); }
  tipLeft(i: number) { return Math.min(85, Math.max(15, ((PAD_L + this.band * (i + 0.5)) / this.W) * 100)); }
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [NgFor, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./charts.scss']
})
export class BarChartComponent extends AxisChart {
  /** Rounded-top bar path anchored to the baseline, 2px gap between grouped bars. */
  bar(i: number, si: number, v: number): string {
    const n = this.series.length;
    const groupW = Math.min(this.band * 0.62, 22 * n + 2 * (n - 1));
    const bw = (groupW - 2 * (n - 1)) / n;
    const x = PAD_L + this.band * i + (this.band - groupW) / 2 + si * (bw + 2);
    const base = PAD_T + this.plotH;
    const top = this.y(v || 0);
    const h = base - top;
    if (h <= 0) return '';
    const r = Math.min(4, bw / 2, h);
    return `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${base} Z`;
  }
}

@Component({
  selector: 'app-line-chart',
  standalone: true,
  imports: [NgFor, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './line-chart.component.html',
  styleUrls: ['./charts.scss']
})
export class LineChartComponent extends AxisChart {
  gid = 'lg' + Math.random().toString(36).slice(2, 7);
  x(i: number) { return PAD_L + this.band * (i + 0.5); }
  line(v: number[]) { return v.map((val, i) => `${i ? 'L' : 'M'}${this.x(i)},${this.y(val)}`).join(' '); }
  area(v: number[]) {
    if (!v.length) return '';
    const base = PAD_T + this.plotH;
    return `${this.line(v)} L${this.x(v.length - 1)},${base} L${this.x(0)},${base} Z`;
  }
}

export interface DonutSegment { label: string; value: number; color: string; }

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './donut-chart.component.html',
  styleUrls: ['./charts.scss']
})
export class DonutChartComponent {
  @Input() segments: DonutSegment[] = [];
  @Input() centerLabel = 'Total';
  @Input() ariaLabel = 'Distribution';
  hover: number | null = null;
  get total() { return this.segments.reduce((s, x) => s + x.value, 0); }
  get arcs() {
    const C = 2 * Math.PI * 46;
    let acc = 0;
    return this.segments.map(s => {
      const len = this.total ? (s.value / this.total) * C : 0;
      const gap = this.segments.filter(x => x.value > 0).length > 1 ? Math.min(2, len) : 0; // 2px surface gap
      const out = { color: s.color, dash: `${Math.max(0, len - gap)} ${C}`, offset: -acc };
      acc += len;
      return out;
    });
  }
}
