/**
 * Domain models. Shapes mirror what a REST backend would return,
 * so services can later swap the in-memory store for HttpClient calls.
 */

export type Role = 'admin' | 'doctor' | 'receptionist' | 'patient';
export type Gender = 'Male' | 'Female' | 'Other';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type ActiveStatus = 'Active' | 'Inactive';

export interface BaseEntity {
  id: string;
  createdAt: string; // ISO
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** linked entity: patientId for patients, doctorId for doctors, staffId for staff */
  refId?: string;
  avatar?: string;
}

export interface Patient extends BaseEntity {
  name: string;
  gender: Gender;
  dob: string;
  phone: string;
  email: string;
  bloodGroup: BloodGroup;
  address: string;
  city: string;
  emergencyContact: { name: string; relation: string; phone: string };
  allergies: string[];
  chronicConditions: string[];
  heightCm?: number;
  weightKg?: number;
  status: ActiveStatus;
  avatar?: string;
}

export interface DaySlot { day: Weekday; start: string; end: string; }
export type Weekday = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface Doctor extends BaseEntity {
  name: string;
  gender: Gender;
  qualification: string;
  specialization: string;
  departmentId: string;
  experienceYears: number;
  consultationFee: number;
  availableDays: Weekday[];
  startTime: string; // 'HH:mm'
  endTime: string;
  slotMinutes: number;
  room: string;
  about: string;
  education: { degree: string; institute: string; year: number }[];
  experience: { role: string; place: string; years: string }[];
  languages: string[];
  rating: number;
  phone: string;
  email: string;
  photo: string;
  status: ActiveStatus;
  acceptingAppointments: boolean;
}

export interface Department extends BaseEntity {
  name: string;
  slug: string;
  icon: string; // bootstrap-icon name
  shortDescription: string;
  description: string;
  services: string[];
  facilities: string[];
  floor: string;
  headDoctorId?: string;
  image: string;
  status: ActiveStatus;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type AppointmentType = 'New Consultation' | 'Follow-up' | 'Teleconsult' | 'Procedure';

export interface Appointment extends BaseEntity {
  code: string; // human readable e.g. APT-10231
  patientId: string;
  doctorId: string;
  departmentId: string;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm
  type: AppointmentType;
  reason: string;
  status: AppointmentStatus;
  notes?: string;
  bookedBy: 'patient' | 'staff' | 'online';
}

export interface MedicalRecord extends BaseEntity {
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  visitDate: string;
  symptoms: string[];
  diagnosis: string;
  medicalHistory: string;
  doctorNotes: string;
  treatment: string;
  vitals?: { bp: string; pulse: number; tempF: number; spo2: number };
  followUpDate?: string;
}

export interface MedicineLine {
  medicine: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription extends BaseEntity {
  code: string;
  patientId: string;
  doctorId: string;
  appointmentId?: string;
  date: string;
  diagnosis: string;
  medicines: MedicineLine[];
  advice?: string;
}

export type LabStatus = 'Pending' | 'Processing' | 'Completed';

export interface LabReport extends BaseEntity {
  code: string;
  patientId: string;
  doctorId: string;
  departmentId: string;
  testName: string;
  testDate: string;
  result: string;
  referenceRange: string;
  flag?: 'Normal' | 'High' | 'Low';
  status: LabStatus;
  charge: number;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Partially Paid' | 'Refunded';
export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'Insurance' | 'Net Banking';

export interface InvoiceLine { description: string; amount: number; }

export interface Invoice extends BaseEntity {
  code: string;
  patientId: string;
  appointmentId?: string;
  doctorId: string;
  date: string;
  consultationCharge: number;
  labCharges: number;
  medicineCharges: number;
  otherServices: InvoiceLine[];
  discount: number;
  taxPercent: number;
  amountPaid: number;
  status: PaymentStatus;
  dueDate: string;
}

export interface Payment extends BaseEntity {
  code: string;
  invoiceId: string;
  patientId: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  reference: string;
  type: 'Payment' | 'Refund';
}

export type StaffRole = 'Receptionist' | 'Nurse' | 'Lab Technician' | 'Pharmacist' | 'Administrator' | 'Support Staff';

export interface Staff extends BaseEntity {
  name: string;
  role: StaffRole;
  departmentId?: string;
  phone: string;
  email: string;
  shift: 'Morning' | 'Evening' | 'Night' | 'General';
  joinedOn: string;
  status: ActiveStatus;
}

export type NotificationType =
  | 'appointment_new' | 'appointment_confirmed' | 'appointment_cancelled'
  | 'lab_ready' | 'payment_received' | 'prescription_created' | 'system';

export interface AppNotification extends BaseEntity {
  type: NotificationType;
  title: string;
  message: string;
  /** audience: role-wide or specific user refId */
  audience: { roles?: Role[]; patientId?: string; doctorId?: string };
  link?: string;
  readBy: string[]; // user ids
}

export interface Testimonial { name: string; city: string; text: string; department: string; rating: number; }
export interface NewsItem { id: string; title: string; excerpt: string; category: string; date: string; readMins: number; image: string; }
export interface Facility { name: string; icon: string; description: string; image: string; }

/** Helpers */
export interface PageQuery { page: number; pageSize: number; }
