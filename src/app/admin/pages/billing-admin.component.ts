import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormArray, FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { invoiceTotal } from '../../core/data/seed-data';
import { Invoice, PaymentMethod, PaymentStatus } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { addDays, today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-billing-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './billing-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class BillingAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  statuses: PaymentStatus[] = ['Pending', 'Partially Paid', 'Paid', 'Refunded'];
  methods: PaymentMethod[] = ['Cash', 'UPI', 'Card', 'Insurance', 'Net Banking'];
  total = invoiceTotal;
  view = signal<Invoice | null>(null);
  pay = signal<Invoice | null>(null);
  paying = signal(false);
  payAmount = 0; payMethod: PaymentMethod = 'UPI'; payRef = '';
  formOpen = signal(false); editing = signal<Invoice | null>(null); saving = signal(false);

  t = new TableState<Invoice>(this.h.invoices.items, {
    searchIn: i => [i.code, this.h.patientName(i.patientId), i.appointmentId ?? '', i.patientId].join(' '),
    filterFns: { status: (i, v) => i.status === v, from: (i, v) => i.date >= v, to: (i, v) => i.date <= v },
    sortValue: (i, k) => (k === 'total' ? invoiceTotal(i) : (i as never)[k]),
    defaultSort: { key: 'date', dir: 'desc' }
  });
  cnt = (s: string) => this.h.invoices.items().filter(i => !s || i.status === s).length;
  billed = computed(() => this.h.invoices.items().filter(i => i.status !== 'Refunded').reduce((s, i) => s + invoiceTotal(i), 0));
  outstanding = computed(() => this.h.invoices.items().filter(i => i.status === 'Pending' || i.status === 'Partially Paid').reduce((s, i) => s + this.h.invoices.balance(i), 0));
  overdue = computed(() => this.h.invoices.items().filter(i => this.isOverdue(i)).length);
  isOverdue = (i: Invoice) => (i.status === 'Pending' || i.status === 'Partially Paid') && i.dueDate < today();

  line = (d = '', a = 0) => this.fb.nonNullable.group({ description: [d, Validators.required], amount: [a, [Validators.required, Validators.min(0)]] });
  form = this.fb.nonNullable.group({
    patientId: ['', Validators.required], appointmentId: [''], doctorId: ['', Validators.required],
    date: [today()], dueDate: [addDays(today(), 15)],
    consultationCharge: [0, Validators.min(0)], labCharges: [0, Validators.min(0)], medicineCharges: [0, Validators.min(0)],
    otherServices: this.fb.array([] as ReturnType<BillingAdminComponent['line']>[]),
    discount: [0, Validators.min(0)], taxPercent: [5, [Validators.min(0), Validators.max(28)]]
  });
  get lines() { return this.form.controls.otherServices as FormArray; }
  private fv = signal(this.form.getRawValue());
  preview = computed(() => invoiceTotal(this.fv() as never));
  patientAppts = computed(() => this.h.appointments.items().filter(a => a.patientId === this.fv().patientId).sort((a, b) => b.date.localeCompare(a.date)));

  constructor() { this.form.valueChanges.subscribe(() => this.fv.set(this.form.getRawValue())); }
  ngOnInit() { this.h.invoices.list().subscribe(); }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }
  addLine() { this.lines.push(this.line()); }
  pickAppt() {
    const a = this.h.appointments.byId(this.form.controls.appointmentId.value);
    if (a) this.form.patchValue({ doctorId: a.doctorId, consultationCharge: this.h.doctor(a.doctorId)?.consultationFee ?? 0 });
  }

  openForm(i: Invoice | null) {
    this.editing.set(i);
    this.lines.clear();
    i?.otherServices.forEach(s => this.lines.push(this.line(s.description, s.amount)));
    this.form.reset(i ? { ...i, appointmentId: i.appointmentId ?? '' } as never : { date: today(), dueDate: addDays(today(), 15), taxPercent: 5 } as never);
    this.fv.set(this.form.getRawValue());
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please fix the highlighted fields'); return; }
    const v = this.form.getRawValue();
    if (invoiceTotal(v as never) <= 0) { this.toast.error('Invoice total must be greater than zero'); return; }
    const e = this.editing();
    if (e && invoiceTotal(v as never) < e.amountPaid) { this.toast.error('Total cannot be less than the amount already paid'); return; }
    if (!e && v.appointmentId && this.h.invoices.forAppointment(v.appointmentId)) { this.toast.warning('Invoice exists', 'This appointment already has an invoice — edit that instead.'); return; }
    const data = { ...v, appointmentId: v.appointmentId || undefined };
    this.saving.set(true);
    const req = e ? this.h.invoices.update(e.id, data) : this.h.invoices.createManual(data);
    req.pipe(stopSpinnerOnError(this.saving)).subscribe(inv => {
      this.saving.set(false); this.formOpen.set(false); this.toast.success(e ? 'Invoice updated' : 'Invoice created', inv.id);
    });
  }

  openPay(i: Invoice) { this.payAmount = this.h.invoices.balance(i); this.payMethod = 'UPI'; this.payRef = ''; this.pay.set(i); }
  confirmPay() {
    const i = this.pay()!;
    this.paying.set(true);
    this.h.invoices.recordPayment(i.id, this.payAmount, this.payMethod, this.payRef).pipe(stopSpinnerOnError(this.paying)).subscribe(u => {
      this.paying.set(false); this.pay.set(null); this.toast.success('Payment recorded', `${i.code} is now ${u.status.toLowerCase()}`);
    });
  }

  async refund(i: Invoice) {
    if (!(await this.confirm.ask({ title: 'Refund invoice?', message: `₹${i.amountPaid.toLocaleString('en-IN')} paid against ${i.code} will be refunded to the patient.`, confirmText: 'Issue refund', tone: 'danger' }))) return;
    this.h.invoices.refund(i.id).subscribe(() => this.toast.success('Refund issued', i.code));
  }
  print() { window.print(); }
}
