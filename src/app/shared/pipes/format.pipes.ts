import { Pipe, PipeTransform } from '@angular/core';
import { formatTime12 } from '../../core/utils/date.utils';

/** ₹ formatting in the Indian numbering system (1,23,456). */
@Pipe({ name: 'inr', standalone: true })
export class InrPipe implements PipeTransform {
  transform(value: number | null | undefined, compact = false): string {
    const v = value ?? 0;
    if (compact && Math.abs(v) >= 100000) return '₹' + (v / 100000).toFixed(v >= 1e7 ? 0 : 2).replace(/\.00$/, '') + ' L';
    return '₹' + Math.round(v).toLocaleString('en-IN');
  }
}

@Pipe({ name: 'time12', standalone: true })
export class Time12Pipe implements PipeTransform {
  transform(value: string | null | undefined): string { return value ? formatTime12(value) : ''; }
}

@Pipe({ name: 'timeAgo', standalone: true })
export class TimeAgoPipe implements PipeTransform {
  transform(iso: string): string {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' h ago';
    if (diff < 7 * 86400) return Math.floor(diff / 86400) + ' d ago';
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
}

/** yyyy-MM-dd → '12 Oct 2026' (or with weekday). */
@Pipe({ name: 'niceDate', standalone: true })
export class NiceDatePipe implements PipeTransform {
  transform(iso: string | null | undefined, withDay = false): string {
    if (!iso) return '—';
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
    return d.toLocaleDateString('en-IN', { ...(withDay ? { weekday: 'short' } : {}), day: 'numeric', month: 'short', year: 'numeric' });
  }
}

export const SHARED_PIPES = [InrPipe, Time12Pipe, TimeAgoPipe, NiceDatePipe] as const;
