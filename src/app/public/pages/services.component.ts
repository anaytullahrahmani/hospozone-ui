import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DepartmentService } from '../../core/services/hospital-data.service';
import { SHARED, toneFor } from '../../shared';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, RouterLink, ...SHARED],
  templateUrl: './services.component.html',
  styles: [`
    .ico { width: 40px; height: 40px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.15rem; }
    .svc-list { list-style: none; margin: 0; padding: 8px 16px 12px; }
    .svc-list li { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed var(--mn-line); font-size: .9rem; }
    .svc-list li:last-child { border: 0; }
  `]
})
export class ServicesComponent implements OnInit {
  departments = inject(DepartmentService);
  private route = inject(ActivatedRoute);
  q = signal('');
  tone = toneFor;
  groups = computed(() => {
    const q = this.q().toLowerCase().trim();
    return this.departments.active()
      .map(dep => ({ dep, services: dep.services.filter(s => !q || s.toLowerCase().includes(q) || dep.name.toLowerCase().includes(q)) }))
      .filter(g => g.services.length);
  });
  total = computed(() => this.departments.active().reduce((s, d) => s + d.services.length, 0));
  ngOnInit() { this.q.set(this.route.snapshot.queryParamMap.get('q') ?? ''); }
}
