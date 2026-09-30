import { computed, signal, Signal } from '@angular/core';

export type SortDir = 'asc' | 'desc';

/**
 * Reusable client-side table state: search, filters, sort and pagination as signals.
 * When a real API arrives, the same signals can be mapped to query params.
 */
export class TableState<T> {
  readonly search = signal('');
  readonly filters = signal<Record<string, string>>({});
  readonly sortKey = signal<string>('');
  readonly sortDir = signal<SortDir>('asc');
  readonly page = signal(1);
  readonly pageSize = signal(10);

  constructor(
    private source: Signal<T[]>,
    private opts: {
      searchIn: (row: T) => string;
      filterFns?: Record<string, (row: T, value: string) => boolean>;
      sortValue?: (row: T, key: string) => string | number;
      defaultSort?: { key: string; dir: SortDir };
      pageSize?: number;
    }
  ) {
    if (opts.defaultSort) { this.sortKey.set(opts.defaultSort.key); this.sortDir.set(opts.defaultSort.dir); }
    if (opts.pageSize) this.pageSize.set(opts.pageSize);
  }

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const f = this.filters();
    let rows = this.source().filter(r => !q || this.opts.searchIn(r).toLowerCase().includes(q));
    for (const [k, v] of Object.entries(f)) {
      const fn = this.opts.filterFns?.[k];
      if (v && fn) rows = rows.filter(r => fn(r, v));
    }
    const key = this.sortKey();
    if (key) {
      const dir = this.sortDir() === 'asc' ? 1 : -1;
      const val = this.opts.sortValue ?? ((r: T, k: string) => (r as Record<string, unknown>)[k] as string);
      rows = [...rows].sort((a, b) => {
        const x = val(a, key), y = val(b, key);
        return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * dir;
      });
    }
    return rows;
  });

  readonly total = computed(() => this.filtered().length);
  readonly pageRows = computed(() => {
    const size = this.pageSize();
    const maxPage = Math.max(1, Math.ceil(this.total() / size));
    const p = Math.min(this.page(), maxPage);
    return this.filtered().slice((p - 1) * size, p * size);
  });

  setSearch(v: string) { this.search.set(v); this.page.set(1); }
  setFilter(key: string, value: string) { this.filters.update(f => ({ ...f, [key]: value })); this.page.set(1); }
  filter(key: string): string { return this.filters()[key] ?? ''; }
  clear() { this.search.set(''); this.filters.set({}); this.page.set(1); }
  hasActiveFilters = computed(() => !!this.search() || Object.values(this.filters()).some(Boolean));

  sortBy(key: string) {
    if (this.sortKey() === key) this.sortDir.update(d => (d === 'asc' ? 'desc' : 'asc'));
    else { this.sortKey.set(key); this.sortDir.set('asc'); }
  }
  sortIcon(key: string): string {
    if (this.sortKey() !== key) return 'bi-arrow-down-up opacity-25';
    return this.sortDir() === 'asc' ? 'bi-sort-up' : 'bi-sort-down';
  }
  ariaSort(key: string): 'ascending' | 'descending' | 'none' {
    return this.sortKey() !== key ? 'none' : this.sortDir() === 'asc' ? 'ascending' : 'descending';
  }
}
