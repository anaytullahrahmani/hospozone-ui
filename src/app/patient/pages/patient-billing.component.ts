import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Invoice, PaymentMethod } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { PaymentService } from '../../core/services/hospital-data.service';
import { ToastService } from '../../core/services/toast.service';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-patient-billing',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-billing.component.html',
  styles: [`.pay-opt { display: flex; align-items: center; border: 1.5px solid var(--mn-line); border-radius: 10px; padding: 10px 12px; cursor: pointer; font-weight: 600; font-size: .9rem; }
    .pay-opt.on { border-color: var(--mn-primary); background: var(--mn-primary-soft); }`]
})
export class PatientBillingComponent {
  h = inject(HospitalFacade);
  private paymentsSvc = inject(PaymentService);
  private toast = inject(ToastService);
  view = signal<Invoice | null>(null);
  pay = signal<Invoice | null>(null);
  paying = signal(false);
  method: PaymentMethod = 'UPI';
  methods: { key: PaymentMethod; icon: string }[] = [{ key: 'UPI', icon: 'phone' }, { key: 'Card', icon: 'credit-card' }, { key: 'Net Banking', icon: 'bank' }];

  list = computed(() => [...this.h.myInvoices()].sort((a, b) => b.date.localeCompare(a.date)));
  outstanding = computed(() => this.list().filter(i => i.status === 'Pending' || i.status === 'Partially Paid').reduce((s, i) => s + this.h.invoices.balance(i), 0));
  paid = computed(() => this.list().reduce((s, i) => s + i.amountPaid, 0));
  payments = computed(() => {
    const pid = this.h.currentPatient()?.id;
    return this.paymentsSvc.items().filter(p => p.patientId === pid).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  services(i: Invoice) {
    return ['Consultation', i.labCharges ? 'Lab' : '', i.medicineCharges ? 'Pharmacy' : '', ...i.otherServices.map(s => s.description)].filter(Boolean).join(', ');
  }
  openPay(i: Invoice) { this.method = 'UPI'; this.pay.set(i); }
  confirmPay() {
    const i = this.pay()!;
    this.paying.set(true);
    this.h.invoices.recordPayment(i.id, this.h.invoices.balance(i), this.method, '').pipe(stopSpinnerOnError(this.paying)).subscribe(() => {
      this.paying.set(false); this.pay.set(null); this.toast.success('Payment successful', `${i.code} is now paid.`);
    });
  }
  print() { window.print(); }
}
