import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DepartmentService } from '../../core/services/hospital-data.service';
import { SHARED } from '../../shared';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, RouterLink, ...SHARED],
  templateUrl: './departments.component.html',
  styles: [`
    .search-inline { background: #fff; border-radius: 12px; display: flex; align-items: center; gap: 10px; padding: 4px 16px; max-width: 520px; margin-top: 18px; }
    .search-inline i { color: var(--mn-muted); }
    .search-inline input { border: 0; outline: none; padding: 10px 0; flex: 1; min-width: 0; }
  `]
})
export class DepartmentsComponent implements OnInit {
  departments = inject(DepartmentService);
  private route = inject(ActivatedRoute);
  q = signal('');
  list = computed(() => {
    const q = this.q().toLowerCase().trim();
    return this.departments.active().filter(d => !q || [d.name, d.description, ...d.services].join(' ').toLowerCase().includes(q));
  });
  ngOnInit() {
    this.q.set(this.route.snapshot.queryParamMap.get('q') ?? '');
    this.departments.list().subscribe();
  }
}
