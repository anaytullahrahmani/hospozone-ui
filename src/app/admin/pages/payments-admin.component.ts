import { Component, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Payment } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { PaymentService } from '../../core/services/hospital-data.service';
import { SHARED, TableState } from '../../shared';

@Component({
  selector: 'app-payments-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ...SHARED],
  templateUrl: './payments-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class PaymentsAdminComponent {
  h = inject(HospitalFacade);
  svc = inject(PaymentService);
  methods = ['Cash', 'UPI', 'Card', 'Insurance', 'Net Banking'];
  t = new TableState<Payment>(this.svc.items, {
    searchIn: p => [p.code, this.h.invoices.byId(p.invoiceId)?.code ?? '', this.h.patientName(p.patientId), p.reference].join(' '),
    filterFns: { method: (p, v) => p.method === v, type: (p, v) => p.type === v },
    defaultSort: { key: 'date', dir: 'desc' }
  });
  received = computed(() => this.svc.items().filter(p => p.type === 'Payment').reduce((s, p) => s + p.amount, 0));
  refunded = computed(() => this.svc.items().filter(p => p.type === 'Refund').reduce((s, p) => s + p.amount, 0));
  byMethod = computed(() => {
    const colors = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4'];
    return this.methods.map((m, i) => ({ label: m, color: colors[i], value: this.svc.items().filter(p => p.type === 'Payment' && p.method === m).length }));
  });
}
