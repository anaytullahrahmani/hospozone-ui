import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Invoice, LabReport, MedicalRecord, Prescription } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { HOSPITAL_INFO, invoiceTotal } from '../../core/data/seed-data';
import { InrPipe, NiceDatePipe } from '../pipes/format.pipes';
import { StatusBadgeComponent } from './status-badge.component';

/** Printable letterhead shared by clinical documents. */
@Component({
  selector: 'app-doc-letterhead',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './doc-letterhead.component.html',
  styles: [`.lh { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 14px; margin-bottom: 16px; border-bottom: 2px solid var(--mn-primary); }
    .lh small { font-size: .72rem; } .mk { width: 34px; height: 34px; border-radius: 9px; background: var(--mn-gradient); color: #fff; display: inline-flex; align-items: center; justify-content: center; }`]
})
export class DocLetterheadComponent {
  @Input() docTitle = '';
  @Input() code = '';
  info = HOSPITAL_INFO;
}

@Component({
  selector: 'app-prescription-view',
  standalone: true,
  imports: [NgFor, NgIf, NiceDatePipe, DocLetterheadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './prescription-view.component.html',
  styles: [`.rx-sym { font-size: 1.8rem; font-weight: 700; color: var(--mn-primary); line-height: 1; margin-bottom: 6px; }
    .sig { margin-top: 28px; text-align: right; } .sig span { display: inline-block; border-top: 1px solid #98a2b3; padding-top: 4px; font-weight: 600; } .sig small { display: block; color: var(--mn-muted); font-size: .72rem; }`]
})
export class PrescriptionViewComponent {
  @Input({ required: true }) rx!: Prescription;
  h = inject(HospitalFacade);
}

@Component({
  selector: 'app-lab-view',
  standalone: true,
  imports: [NgIf, NiceDatePipe, StatusBadgeComponent, DocLetterheadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lab-view.component.html'
})
export class LabViewComponent {
  @Input({ required: true }) lab!: LabReport;
  h = inject(HospitalFacade);
}

@Component({
  selector: 'app-invoice-view',
  standalone: true,
  imports: [NgFor, NgIf, InrPipe, NiceDatePipe, StatusBadgeComponent, DocLetterheadComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-view.component.html',
  styles: [`.tot td { font-weight: 800; font-size: 1.05rem; border-top: 2px solid var(--mn-ink); } .bal td { font-weight: 700; color: var(--mn-primary); }`]
})
export class InvoiceViewComponent {
  @Input({ required: true }) inv!: Invoice;
  h = inject(HospitalFacade);
  get total() { return invoiceTotal(this.inv); }
  get subtotal() { return this.inv.consultationCharge + this.inv.labCharges + this.inv.medicineCharges + this.inv.otherServices.reduce((s, x) => s + x.amount, 0) - this.inv.discount; }
  get tax() { return this.total - this.subtotal; }
}

@Component({
  selector: 'app-record-view',
  standalone: true,
  imports: [NgIf, NgFor, NiceDatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './record-view.component.html',
  styles: [`.vitals { display: flex; flex-wrap: wrap; gap: 8px; } .vitals span { background: var(--mn-canvas); border-radius: 10px; padding: 6px 12px; font-size: .82rem; } .vitals i { color: var(--mn-primary); margin-right: 6px; }
    .rec dt { font-size: .72rem; text-transform: uppercase; letter-spacing: .04em; color: var(--mn-muted); font-weight: 600; margin-top: 12px; }
    .rec dd { margin: 2px 0 0; font-size: .92rem; }
    .chip { display: inline-block; background: #fff4e0; color: #9a5b00; border-radius: 50rem; padding: 2px 10px; font-size: .78rem; margin: 2px 4px 2px 0; }`]
})
export class RecordViewComponent {
  @Input({ required: true }) rec!: MedicalRecord;
  h = inject(HospitalFacade);
}

export const CLINICAL_VIEWS = [PrescriptionViewComponent, LabViewComponent, InvoiceViewComponent, RecordViewComponent] as const;
