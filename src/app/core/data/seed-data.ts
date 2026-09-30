import {
  Appointment, AppointmentStatus, AppointmentType, AppNotification, Department, Doctor, Facility, Invoice,
  LabReport, MedicalRecord, NewsItem, Patient, Payment, PaymentMethod, Prescription, Staff, Testimonial, Weekday
} from '../models';
import { addDays, today } from '../utils/date.utils';
import { APP_CONFIG, HOSPITAL_NAME } from '../config/app-config';

/**
 * Realistic, relational seed data. Dates are generated relative to "today"
 * so the dashboards always look like an active hospital.
 */

const T = today();
const created = (offset: number) => addDays(T, offset) + 'T09:30:00';

// ─── Departments ────────────────────────────────────────────────────────────
export const SEED_DEPARTMENTS: Department[] = [
  {
    id: 'DEP-01', slug: 'cardiology', name: 'Cardiology', icon: 'heart-pulse', floor: '3rd Floor, Block A',
    shortDescription: 'Heart care from prevention to complex interventions.',
    description: 'Our Heart Institute brings together interventional cardiologists, cardiac surgeons and rehab specialists. We manage everything from blood pressure and cholesterol to angioplasty, pacemakers and heart-failure programmes with a 24×7 cath lab.',
    services: ['ECG & Holter monitoring', '2D Echo & Stress Test', 'Coronary Angiography', 'Angioplasty & Stenting', 'Pacemaker Implantation', 'Cardiac Rehabilitation'],
    facilities: ['24×7 Cath Lab', '12-bed Cardiac ICU', 'Non-invasive Cardiology Lab'],
    image: 'cardiology', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-01'
  },
  {
    id: 'DEP-02', slug: 'neurology', name: 'Neurology', icon: 'activity', floor: '4th Floor, Block A',
    shortDescription: 'Brain, spine and nerve disorders under one roof.',
    description: 'The Neurosciences team treats stroke, epilepsy, migraine, Parkinson\'s disease and neuropathies. A dedicated stroke-ready pathway ensures clot-busting treatment within the golden hour.',
    services: ['Stroke Care', 'EEG & EMG/NCV', 'Epilepsy Clinic', 'Headache & Migraine Clinic', 'Movement Disorder Clinic', 'Memory Clinic'],
    facilities: ['Neuro ICU', 'Video EEG Suite', '3T MRI access'],
    image: 'neurology', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-02'
  },
  {
    id: 'DEP-03', slug: 'orthopedics', name: 'Orthopedics', icon: 'person-walking', floor: '2nd Floor, Block B',
    shortDescription: 'Joints, bones, sports injuries and spine care.',
    description: 'From fractures to robotic-assisted joint replacement, our orthopaedic surgeons and physiotherapists work together to get you moving again — safely and quickly.',
    services: ['Knee & Hip Replacement', 'Arthroscopy', 'Sports Injury Clinic', 'Fracture Management', 'Spine Clinic', 'Physiotherapy'],
    facilities: ['Modular Laminar-flow OTs', 'Physiotherapy Gym', 'Digital X-ray'],
    image: 'orthopedics', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-03'
  },
  {
    id: 'DEP-04', slug: 'pediatrics', name: 'Pediatrics', icon: 'balloon-heart', floor: '1st Floor, Block C',
    shortDescription: 'Child-friendly care from newborns to teens.',
    description: 'Our paediatricians provide well-baby visits, vaccinations, developmental assessments and a Level-III NICU for premature and critically ill newborns.',
    services: ['Well-baby Clinic', 'Vaccination', 'Growth & Development', 'Pediatric Asthma Clinic', 'Neonatal Care', 'Adolescent Health'],
    facilities: ['Level-III NICU', 'PICU', 'Play Area & Feeding Room'],
    image: 'pediatrics', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-04'
  },
  {
    id: 'DEP-05', slug: 'gynecology', name: 'Gynecology & Obstetrics', icon: 'gender-female', floor: '1st Floor, Block B',
    shortDescription: 'Pregnancy, fertility and women\'s health.',
    description: 'Comprehensive women\'s health — antenatal care, high-risk pregnancy, painless delivery, laparoscopic gynae surgery and menopause clinics in a warm, private setting.',
    services: ['Antenatal Care', 'High-risk Pregnancy', 'Painless Delivery', 'Laparoscopic Surgery', 'PCOS Clinic', 'Menopause Clinic'],
    facilities: ['Labour, Delivery & Recovery Suites', 'Fetal Medicine Unit', 'Lactation Support'],
    image: 'gynecology', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-05'
  },
  {
    id: 'DEP-06', slug: 'dermatology', name: 'Dermatology', icon: 'droplet-half', floor: 'Ground Floor, Block C',
    shortDescription: 'Skin, hair and nail treatments backed by science.',
    description: 'Medical and aesthetic dermatology for acne, eczema, psoriasis, pigmentation and hair loss, including laser and procedure rooms.',
    services: ['Acne & Scar Treatment', 'Psoriasis & Eczema Care', 'Hair Loss Clinic', 'Laser Procedures', 'Allergy Patch Testing', 'Skin Biopsy'],
    facilities: ['Laser Suite', 'Phototherapy Unit'],
    image: 'dermatology', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-06'
  },
  {
    id: 'DEP-07', slug: 'ent', name: 'ENT', icon: 'ear', floor: 'Ground Floor, Block A',
    shortDescription: 'Ear, nose, throat and hearing care.',
    description: 'Endoscopic sinus surgery, hearing assessments, voice clinic and paediatric ENT — delivered with modern endoscopy and audiology equipment.',
    services: ['Sinus Surgery (FESS)', 'Audiometry', 'Tonsil & Adenoid Surgery', 'Vertigo Clinic', 'Voice Clinic', 'Hearing Aid Fitting'],
    facilities: ['Sound-treated Audiology Room', 'ENT Endoscopy Suite'],
    image: 'ent', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-07'
  },
  {
    id: 'DEP-08', slug: 'general-medicine', name: 'General Medicine', icon: 'clipboard2-pulse', floor: 'Ground Floor, Block B',
    shortDescription: 'Your first stop for fevers, diabetes and more.',
    description: 'Internal medicine specialists manage fevers, infections, diabetes, thyroid, hypertension and preventive health checks, coordinating referrals when you need a super-specialist.',
    services: ['Fever & Infection Clinic', 'Diabetes Clinic', 'Thyroid Clinic', 'Hypertension Clinic', 'Preventive Health Checks', 'Vaccination (Adult)'],
    facilities: ['Day-care Ward', 'Health Check Lounge'],
    image: 'general-medicine', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-08'
  },
  {
    id: 'DEP-09', slug: 'dentistry', name: 'Dentistry', icon: 'emoji-smile', floor: '2nd Floor, Block C',
    shortDescription: 'Healthy smiles for the whole family.',
    description: 'General, cosmetic and surgical dentistry — root canals, implants, aligners and children\'s dentistry in sterile, modern dental chairs.',
    services: ['Root Canal Treatment', 'Dental Implants', 'Clear Aligners', 'Scaling & Polishing', 'Tooth Extraction', 'Pediatric Dentistry'],
    facilities: ['Digital OPG X-ray', '6 Dental Chairs'],
    image: 'dentistry', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-09'
  },
  {
    id: 'DEP-10', slug: 'radiology', name: 'Radiology', icon: 'radioactive', floor: 'Basement 1',
    shortDescription: 'Accurate imaging, fast reports.',
    description: 'CT, MRI, ultrasound, mammography and digital X-ray with same-day reporting by experienced radiologists.',
    services: ['MRI (3 Tesla)', '128-slice CT', 'Ultrasound & Doppler', 'Digital Mammography', 'Digital X-ray', 'Image-guided Biopsy'],
    facilities: ['PACS reporting', 'Contrast Safety Room'],
    image: 'radiology', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-10'
  },
  {
    id: 'DEP-11', slug: 'emergency', name: 'Emergency & Trauma', icon: 'truck-front', floor: 'Ground Floor, Emergency Wing',
    shortDescription: '24×7 emergency, trauma and ambulance services.',
    description: 'A 20-bed emergency department staffed round the clock by emergency physicians, with triage, resuscitation bays, and advanced life-support ambulances.',
    services: ['24×7 Triage', 'Trauma Care', 'Cardiac & Stroke Emergencies', 'Poison Management', 'ALS Ambulance', 'Minor Procedures'],
    facilities: ['Resuscitation Bays', 'Point-of-care Lab', 'Helipad Access'],
    image: 'emergency', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-11'
  },
  {
    id: 'DEP-12', slug: 'general-surgery', name: 'General Surgery', icon: 'bandaid', floor: '3rd Floor, Block B',
    shortDescription: 'Minimally invasive and laparoscopic surgery.',
    description: 'Laparoscopic gall-bladder, hernia, appendix and bariatric procedures with enhanced recovery protocols for shorter hospital stays.',
    services: ['Laparoscopic Cholecystectomy', 'Hernia Repair', 'Appendectomy', 'Bariatric Surgery', 'Breast Surgery', 'Day-care Procedures'],
    facilities: ['4 Modular OTs', 'Post-op Recovery Unit'],
    image: 'general-surgery', status: 'Active', createdAt: created(-400), headDoctorId: 'DOC-12'
  }
];

// ─── Doctors ────────────────────────────────────────────────────────────────
const photo = (g: 'men' | 'women', n: number) => `https://randomuser.me/api/portraits/${g}/${n}.jpg`;
const WK: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function doc(
  id: string, name: string, gender: 'Male' | 'Female', img: string, qualification: string, specialization: string,
  departmentId: string, exp: number, fee: number, days: Weekday[], start: string, end: string, room: string,
  about: string, education: Doctor['education'], experience: Doctor['experience'], languages: string[], rating: number
): Doctor {
  const slug = name.toLowerCase().replace('dr. ', '').split(' ')[0];
  return {
    id, name, gender, qualification, specialization, departmentId, experienceYears: exp, consultationFee: fee,
    availableDays: days, startTime: start, endTime: end, slotMinutes: 20, room, about, education, experience,
    languages, rating, phone: '+91 98' + id.replace(/\D/g, '').padStart(2, '0') + '4 5' + (1000 + exp * 37).toString().slice(0, 4),
    email: `dr.${slug}@${APP_CONFIG.emailDomain}`, photo: img, status: 'Active', acceptingAppointments: true, createdAt: created(-380)
  };
}

export const SEED_DOCTORS: Doctor[] = [
  doc('DOC-01', 'Dr. Arjun Mehta', 'Male', photo('men', 32), 'MBBS, MD (Medicine), DM (Cardiology)', 'Interventional Cardiologist', 'DEP-01', 18, 1200, WK, '09:00', '14:00', 'A-301',
    'Dr. Mehta has performed over 4,000 angioplasties and leads the hospital\'s primary-PCI programme for heart attacks. He is passionate about preventive cardiology and patient education.',
    [{ degree: 'DM Cardiology', institute: 'AIIMS, New Delhi', year: 2009 }, { degree: 'MD General Medicine', institute: 'Maulana Azad Medical College', year: 2005 }, { degree: 'MBBS', institute: 'KGMU, Lucknow', year: 2001 }],
    [{ role: 'Senior Consultant & Head', place: `${APP_CONFIG.name} Heart Institute`, years: '2016 – Present' }, { role: 'Consultant Cardiologist', place: 'Fortis Escorts, Delhi', years: '2010 – 2016' }],
    ['English', 'Hindi', 'Punjabi'], 4.9),
  doc('DOC-02', 'Dr. Kavya Iyer', 'Female', photo('women', 44), 'MBBS, MD, DM (Neurology)', 'Neurologist — Stroke & Epilepsy', 'DEP-02', 14, 1000, ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'], '10:00', '16:00', 'A-405',
    'Dr. Iyer heads the stroke-ready pathway and epilepsy clinic. She has trained in video-EEG monitoring and believes in shared decision-making with families.',
    [{ degree: 'DM Neurology', institute: 'NIMHANS, Bengaluru', year: 2012 }, { degree: 'MD Medicine', institute: 'Madras Medical College', year: 2008 }],
    [{ role: 'Consultant Neurologist', place: HOSPITAL_NAME, years: '2017 – Present' }, { role: 'Assistant Professor', place: 'NIMHANS', years: '2012 – 2017' }],
    ['English', 'Hindi', 'Tamil'], 4.8),
  doc('DOC-03', 'Dr. Rohan Kapoor', 'Male', photo('men', 45), 'MBBS, MS (Ortho), Fellowship in Arthroplasty', 'Orthopedic & Joint Replacement Surgeon', 'DEP-03', 16, 900, ['Mon', 'Wed', 'Fri', 'Sat'], '09:30', '15:30', 'B-210',
    'Specialist in robotic-assisted knee and hip replacements and arthroscopic sports surgery. He has helped hundreds of patients walk pain-free again.',
    [{ degree: 'Fellowship Arthroplasty', institute: 'Royal National Orthopaedic Hospital, UK', year: 2011 }, { degree: 'MS Orthopaedics', institute: 'PGIMER Chandigarh', year: 2008 }],
    [{ role: 'Senior Consultant', place: HOSPITAL_NAME, years: '2015 – Present' }, { role: 'Consultant', place: 'Max Hospital, Saket', years: '2011 – 2015' }],
    ['English', 'Hindi'], 4.7),
  doc('DOC-04', 'Dr. Sneha Reddy', 'Female', photo('women', 65), 'MBBS, MD (Pediatrics), Fellowship Neonatology', 'Pediatrician & Neonatologist', 'DEP-04', 11, 700, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], '10:00', '17:00', 'C-104',
    'Dr. Reddy runs the well-baby and vaccination clinics and supervises the NICU. Parents love her calm, reassuring approach.',
    [{ degree: 'Fellowship Neonatology', institute: 'Rainbow Children\'s Hospital', year: 2015 }, { degree: 'MD Pediatrics', institute: 'Osmania Medical College', year: 2013 }],
    [{ role: 'Consultant Pediatrician', place: HOSPITAL_NAME, years: '2016 – Present' }],
    ['English', 'Hindi', 'Telugu'], 4.9),
  doc('DOC-05', 'Dr. Farah Khan', 'Female', photo('women', 68), 'MBBS, MS (OBG), DNB', 'Obstetrician & Gynecologist', 'DEP-05', 15, 900, ['Tue', 'Wed', 'Thu', 'Sat'], '11:00', '17:00', 'B-112',
    'Dr. Khan specialises in high-risk pregnancy and laparoscopic gynae surgery, with a strong focus on natural and painless childbirth.',
    [{ degree: 'DNB Obstetrics & Gynaecology', institute: 'National Board, New Delhi', year: 2011 }, { degree: 'MS OBG', institute: 'Aligarh Muslim University', year: 2009 }],
    [{ role: 'Senior Consultant', place: HOSPITAL_NAME, years: '2014 – Present' }, { role: 'Registrar', place: 'Cloudnine Hospital', years: '2011 – 2014' }],
    ['English', 'Hindi', 'Urdu'], 4.8),
  doc('DOC-06', 'Dr. Nikhil Bansal', 'Male', photo('men', 22), 'MBBS, MD (Dermatology)', 'Dermatologist & Cosmetologist', 'DEP-06', 9, 800, ['Mon', 'Wed', 'Thu', 'Sat'], '12:00', '18:00', 'C-012',
    'Dr. Bansal treats chronic skin conditions and performs laser and aesthetic procedures, with an evidence-first philosophy.',
    [{ degree: 'MD Dermatology', institute: 'Lady Hardinge Medical College', year: 2016 }],
    [{ role: 'Consultant Dermatologist', place: HOSPITAL_NAME, years: '2019 – Present' }],
    ['English', 'Hindi'], 4.6),
  doc('DOC-07', 'Dr. Priya Nair', 'Female', photo('women', 12), 'MBBS, MS (ENT)', 'ENT & Head-Neck Surgeon', 'DEP-07', 12, 750, ['Tue', 'Thu', 'Fri', 'Sat'], '09:00', '13:00', 'A-018',
    'Expert in endoscopic sinus surgery and pediatric ENT. Dr. Nair also runs the vertigo clinic.',
    [{ degree: 'MS ENT', institute: 'Government Medical College, Thiruvananthapuram', year: 2013 }],
    [{ role: 'Consultant ENT Surgeon', place: HOSPITAL_NAME, years: '2018 – Present' }],
    ['English', 'Hindi', 'Malayalam'], 4.7),
  doc('DOC-08', 'Dr. Imran Qureshi', 'Male', photo('men', 52), 'MBBS, MD (Internal Medicine)', 'Consultant Physician', 'DEP-08', 20, 600, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], '09:00', '17:00', 'B-005',
    'With two decades in internal medicine, Dr. Qureshi manages complex fevers, diabetes and hypertension and is known for thorough, unhurried consultations.',
    [{ degree: 'MD Internal Medicine', institute: 'Jawaharlal Nehru Medical College, Aligarh', year: 2005 }],
    [{ role: 'Head – Internal Medicine', place: HOSPITAL_NAME, years: '2013 – Present' }, { role: 'Consultant', place: 'Paras Hospital', years: '2006 – 2013' }],
    ['English', 'Hindi', 'Urdu'], 4.8),
  doc('DOC-09', 'Dr. Ananya Das', 'Female', photo('women', 29), 'BDS, MDS (Endodontics)', 'Dental Surgeon & Endodontist', 'DEP-09', 8, 500, ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'], '10:00', '18:00', 'C-220',
    'Dr. Das performs painless root canals and smile makeovers, and runs the kids\' dentistry clinic on Saturdays.',
    [{ degree: 'MDS Conservative Dentistry', institute: 'Manipal College of Dental Sciences', year: 2017 }],
    [{ role: 'Consultant Dentist', place: HOSPITAL_NAME, years: '2019 – Present' }],
    ['English', 'Hindi', 'Bengali'], 4.7),
  doc('DOC-10', 'Dr. Vikram Singh', 'Male', photo('men', 61), 'MBBS, MD (Radiodiagnosis)', 'Consultant Radiologist', 'DEP-10', 13, 650, WK, '08:00', '14:00', 'B1-02',
    'Dr. Singh leads imaging services and specialises in musculoskeletal MRI and image-guided biopsies.',
    [{ degree: 'MD Radiodiagnosis', institute: 'SMS Medical College, Jaipur', year: 2012 }],
    [{ role: 'Head – Radiology', place: HOSPITAL_NAME, years: '2016 – Present' }],
    ['English', 'Hindi', 'Rajasthani'], 4.6),
  doc('DOC-11', 'Dr. Suresh Menon', 'Male', photo('men', 76), 'MBBS, MEM (Emergency Medicine)', 'Emergency Physician', 'DEP-11', 17, 800, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], '08:00', '20:00', 'ER-01',
    'Dr. Menon heads the 24×7 emergency department and trains staff in advanced trauma and cardiac life support.',
    [{ degree: 'MEM Emergency Medicine', institute: 'George Washington University (Indian programme)', year: 2010 }],
    [{ role: 'Head – Emergency', place: HOSPITAL_NAME, years: '2014 – Present' }],
    ['English', 'Hindi', 'Malayalam'], 4.8),
  doc('DOC-12', 'Dr. Meera Joshi', 'Female', photo('women', 50), 'MBBS, MS (General Surgery), FMAS', 'Laparoscopic Surgeon', 'DEP-12', 14, 900, ['Mon', 'Tue', 'Thu', 'Fri'], '10:00', '15:00', 'B-318',
    'Dr. Joshi performs advanced laparoscopic and day-care surgeries with enhanced-recovery protocols so patients go home sooner.',
    [{ degree: 'FMAS', institute: 'Association of Minimal Access Surgeons of India', year: 2013 }, { degree: 'MS General Surgery', institute: 'BJ Medical College, Pune', year: 2011 }],
    [{ role: 'Senior Consultant', place: HOSPITAL_NAME, years: '2015 – Present' }],
    ['English', 'Hindi', 'Marathi'], 4.7),
  doc('DOC-13', 'Dr. Aditya Rao', 'Male', photo('men', 11), 'MBBS, MD, DNB (Cardiology)', 'Clinical Cardiologist', 'DEP-01', 8, 900, ['Tue', 'Wed', 'Thu', 'Sat'], '14:00', '19:00', 'A-306',
    'Focuses on hypertension, heart failure and cardiac imaging. Runs the evening cardiology clinic for working professionals.',
    [{ degree: 'DNB Cardiology', institute: 'Narayana Health, Bengaluru', year: 2018 }],
    [{ role: 'Consultant Cardiologist', place: `${APP_CONFIG.name} Heart Institute`, years: '2019 – Present' }],
    ['English', 'Hindi', 'Kannada'], 4.6),
  doc('DOC-14', 'Dr. Pooja Saxena', 'Female', photo('women', 33), 'MBBS, MD (Medicine), Fellowship in Diabetology', 'Diabetologist & Physician', 'DEP-08', 10, 700, ['Mon', 'Wed', 'Fri', 'Sat'], '15:00', '20:00', 'B-008',
    'Dr. Saxena runs the diabetes & thyroid clinic, with structured education programmes for newly diagnosed patients.',
    [{ degree: 'Fellowship Diabetology', institute: 'Dr. Mohan\'s Diabetes Education Academy', year: 2016 }, { degree: 'MD Medicine', institute: 'GSVM Kanpur', year: 2014 }],
    [{ role: 'Consultant Physician', place: HOSPITAL_NAME, years: '2017 – Present' }],
    ['English', 'Hindi'], 4.7)
];

// ─── Patients ───────────────────────────────────────────────────────────────
type PSeed = [string, 'Male' | 'Female', string, Patient['bloodGroup'], string, string[], string[], string, string];
const P: PSeed[] = [
  ['Aarav Sharma', 'Male', '1989-04-12', 'B+', 'Noida', ['Penicillin'], ['Hypertension'], 'Neha Sharma', 'Spouse'],
  ['Diya Patel', 'Female', '1994-09-02', 'O+', 'Ahmedabad', [], [], 'Kiran Patel', 'Father'],
  ['Vihaan Gupta', 'Male', '1978-01-25', 'A+', 'Ghaziabad', [], ['Type 2 Diabetes'], 'Ritu Gupta', 'Spouse'],
  ['Ananya Singh', 'Female', '2001-06-18', 'AB+', 'Delhi', ['Dust'], ['Asthma'], 'Rakesh Singh', 'Father'],
  ['Mohammed Faizan', 'Male', '1985-11-30', 'O-', 'Lucknow', [], [], 'Sana Faizan', 'Spouse'],
  ['Ishita Bose', 'Female', '1992-03-08', 'B-', 'Kolkata', ['Sulfa drugs'], ['Hypothyroidism'], 'Arnab Bose', 'Brother'],
  ['Kabir Malhotra', 'Male', '1968-07-21', 'A-', 'Gurugram', [], ['Coronary Artery Disease', 'Hyperlipidemia'], 'Anjali Malhotra', 'Spouse'],
  ['Saanvi Reddy', 'Female', '2018-02-14', 'O+', 'Hyderabad', ['Peanuts'], [], 'Sneha Reddy', 'Mother'],
  ['Reyansh Joshi', 'Male', '1999-12-05', 'B+', 'Pune', [], [], 'Suresh Joshi', 'Father'],
  ['Meera Nair', 'Female', '1975-05-27', 'A+', 'Kochi', [], ['Osteoarthritis'], 'Vinod Nair', 'Spouse'],
  ['Arjun Verma', 'Male', '1990-08-16', 'AB-', 'Noida', [], [], 'Pooja Verma', 'Spouse'],
  ['Kiara Kapoor', 'Female', '1996-10-10', 'O+', 'Delhi', ['Latex'], ['PCOS'], 'Raj Kapoor', 'Father'],
  ['Rudra Chatterjee', 'Male', '1958-03-03', 'B+', 'Kolkata', [], ['COPD', 'Hypertension'], 'Mitali Chatterjee', 'Daughter'],
  ['Aditi Kulkarni', 'Female', '1987-01-19', 'A+', 'Mumbai', [], [], 'Nikhil Kulkarni', 'Spouse'],
  ['Zoya Ansari', 'Female', '2004-04-22', 'B+', 'Ranchi', [], ['Migraine'], 'Tariq Ansari', 'Father'],
  ['Aryan Mishra', 'Male', '1982-06-09', 'O+', 'Patna', [], ['Type 2 Diabetes'], 'Kavita Mishra', 'Spouse'],
  ['Nandini Iyer', 'Female', '1970-09-28', 'AB+', 'Chennai', ['Aspirin'], ['Rheumatoid Arthritis'], 'Karthik Iyer', 'Son'],
  ['Harsh Agarwal', 'Male', '1993-02-11', 'A-', 'Jaipur', [], [], 'Sunita Agarwal', 'Mother'],
  ['Tanvi Deshmukh', 'Female', '1998-11-07', 'O-', 'Nagpur', [], [], 'Prakash Deshmukh', 'Father'],
  ['Siddharth Rao', 'Male', '1965-12-24', 'B-', 'Bengaluru', [], ['Atrial Fibrillation'], 'Lakshmi Rao', 'Spouse'],
  ['Pari Choudhary', 'Female', '2015-08-30', 'A+', 'Noida', [], [], 'Rohit Choudhary', 'Father'],
  ['Yusuf Siddiqui', 'Male', '1973-05-15', 'O+', 'Bhopal', ['Ibuprofen'], ['Gallstones'], 'Farida Siddiqui', 'Spouse']
];

const streets = ['Sector 62', 'MG Road', 'Park Street', 'Civil Lines', 'Banjara Hills', 'Koregaon Park', 'Salt Lake', 'Indiranagar', 'Gomti Nagar', 'Vaishali Nagar', 'Anna Nagar'];

export const SEED_PATIENTS: Patient[] = P.map((p, i) => {
  const [name, gender, dob, bloodGroup, city, allergies, chronic, ecName, ecRel] = p;
  const first = name.split(' ')[0].toLowerCase();
  const last = name.split(' ').slice(-1)[0].toLowerCase();
  return {
    id: 'PAT-' + String(1001 + i),
    name, gender, dob, bloodGroup, city,
    phone: `+91 9${(810000000 + i * 734129).toString().slice(0, 9)}`,
    email: `${first}.${last}@gmail.com`,
    address: `${100 + i * 7}, ${streets[i % streets.length]}, ${city}`,
    emergencyContact: { name: ecName, relation: ecRel, phone: `+91 8${(920000000 + i * 51277).toString().slice(0, 9)}` },
    allergies, chronicConditions: chronic,
    heightCm: gender === 'Male' ? 168 + (i % 12) : 154 + (i % 10),
    weightKg: gender === 'Male' ? 64 + (i % 20) : 52 + (i % 15),
    status: i === 18 ? 'Inactive' : 'Active',
    createdAt: created(-(170 - i * 7))
  } as Patient;
});

// ─── Clinical library (department → realistic scenario) ──────────────────────
interface Scenario {
  symptoms: string[]; diagnosis: string; history: string; notes: string; treatment: string;
  meds: Prescription['medicines']; lab: { test: string; result: string; range: string; flag: 'Normal' | 'High' | 'Low'; charge: number };
  reason: string;
}
const SC: Record<string, Scenario[]> = {
  'DEP-01': [
    { reason: 'Chest heaviness while climbing stairs', symptoms: ['Chest heaviness on exertion', 'Breathlessness', 'Fatigue'], diagnosis: 'Stable angina (CAD suspected)', history: 'Hypertension for 6 years, ex-smoker.', notes: 'ECG shows ST depression in lateral leads on stress. Advised angiography if symptoms persist.', treatment: 'Antiplatelet, statin and beta-blocker started. Lifestyle modification counselled.',
      meds: [{ medicine: 'Aspirin 75 mg', dosage: '1 tablet', frequency: 'Once daily (after lunch)', duration: '3 months', instructions: 'Do not take on empty stomach' }, { medicine: 'Atorvastatin 20 mg', dosage: '1 tablet', frequency: 'Once daily (bedtime)', duration: '3 months', instructions: 'Avoid grapefruit juice' }, { medicine: 'Metoprolol 25 mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '1 month', instructions: 'Check pulse before dose' }],
      lab: { test: 'Lipid Profile', result: 'LDL 162 mg/dL', range: '< 100 mg/dL', flag: 'High', charge: 900 } },
    { reason: 'Palpitations and dizziness', symptoms: ['Palpitations', 'Light-headedness'], diagnosis: 'Paroxysmal atrial fibrillation', history: 'No prior cardiac history.', notes: 'Holter shows AF episodes lasting up to 40 min. CHA2DS2-VASc 1.', treatment: 'Rate control initiated; anticoagulation discussed.',
      meds: [{ medicine: 'Diltiazem 30 mg', dosage: '1 tablet', frequency: 'Three times daily', duration: '1 month', instructions: 'Report if pulse < 55' }],
      lab: { test: 'Thyroid Profile (TSH)', result: 'TSH 2.4 mIU/L', range: '0.4 – 4.0 mIU/L', flag: 'Normal', charge: 650 } }
  ],
  'DEP-02': [
    { reason: 'Recurrent severe headaches', symptoms: ['Throbbing one-sided headache', 'Nausea', 'Light sensitivity'], diagnosis: 'Migraine without aura', history: 'Headaches since college, worse with poor sleep.', notes: 'Neurological exam normal. Headache diary advised.', treatment: 'Acute and preventive therapy; sleep hygiene counselling.',
      meds: [{ medicine: 'Naproxen 500 mg', dosage: '1 tablet', frequency: 'At onset of headache (max 2/day)', duration: 'As needed', instructions: 'Take after food' }, { medicine: 'Propranolol 20 mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '2 months', instructions: 'Do not stop abruptly' }],
      lab: { test: 'MRI Brain (Plain)', result: 'No structural abnormality', range: 'Normal study', flag: 'Normal', charge: 6500 } }
  ],
  'DEP-03': [
    { reason: 'Knee pain while walking', symptoms: ['Bilateral knee pain', 'Morning stiffness < 30 min', 'Crepitus'], diagnosis: 'Osteoarthritis of knee (Grade II)', history: 'Knee pain for 2 years, worse on stairs.', notes: 'X-ray shows medial joint space narrowing. BMI 29.', treatment: 'Physiotherapy, weight reduction, analgesics; review in 6 weeks.',
      meds: [{ medicine: 'Paracetamol 650 mg', dosage: '1 tablet', frequency: 'Three times daily', duration: '10 days', instructions: 'After meals' }, { medicine: 'Glucosamine + Chondroitin', dosage: '1 tablet', frequency: 'Once daily', duration: '3 months', instructions: '' }],
      lab: { test: 'Vitamin D (25-OH)', result: '14 ng/mL', range: '30 – 100 ng/mL', flag: 'Low', charge: 1400 } }
  ],
  'DEP-04': [
    { reason: 'Fever and cough for 3 days', symptoms: ['Fever 101°F', 'Dry cough', 'Runny nose'], diagnosis: 'Acute viral upper respiratory infection', history: 'Vaccinations up to date.', notes: 'Chest clear. Hydration and fever chart advised.', treatment: 'Symptomatic management; review if fever > 3 days.',
      meds: [{ medicine: 'Paracetamol syrup 250 mg/5 ml', dosage: '5 ml', frequency: 'Every 6 hours if fever', duration: '3 days', instructions: 'Max 4 doses/day' }, { medicine: 'Saline nasal drops', dosage: '2 drops each nostril', frequency: 'Three times daily', duration: '5 days', instructions: '' }],
      lab: { test: 'Complete Blood Count', result: 'WBC 7,800 /µL', range: '5,000 – 13,000 /µL', flag: 'Normal', charge: 400 } }
  ],
  'DEP-05': [
    { reason: 'Irregular periods and weight gain', symptoms: ['Irregular cycles', 'Acne', 'Weight gain'], diagnosis: 'Polycystic ovary syndrome (PCOS)', history: 'Cycles every 45–60 days for 2 years.', notes: 'USG shows polycystic ovarian morphology.', treatment: 'Lifestyle modification, metformin; follow-up in 3 months.',
      meds: [{ medicine: 'Metformin 500 mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '3 months', instructions: 'With meals' }, { medicine: 'Folic acid 5 mg', dosage: '1 tablet', frequency: 'Once daily', duration: '3 months', instructions: '' }],
      lab: { test: 'Ultrasound Pelvis', result: 'Bilateral polycystic ovaries', range: 'Normal ovarian morphology', flag: 'High', charge: 1800 } }
  ],
  'DEP-06': [
    { reason: 'Itchy red patches on elbows', symptoms: ['Scaly plaques', 'Itching'], diagnosis: 'Chronic plaque psoriasis', history: 'Flares in winter.', notes: 'BSA involvement ~4%. Nails normal.', treatment: 'Topical steroid + emollients; phototherapy if no response.',
      meds: [{ medicine: 'Clobetasol 0.05% cream', dosage: 'Thin layer', frequency: 'Twice daily', duration: '2 weeks', instructions: 'Not on face' }, { medicine: 'Liquid paraffin emollient', dosage: 'Apply liberally', frequency: 'Three times daily', duration: '1 month', instructions: 'After bath' }],
      lab: { test: 'Liver Function Test', result: 'ALT 28 U/L', range: '7 – 56 U/L', flag: 'Normal', charge: 750 } }
  ],
  'DEP-07': [
    { reason: 'Blocked nose and facial pain', symptoms: ['Nasal block', 'Facial heaviness', 'Post-nasal drip'], diagnosis: 'Chronic rhinosinusitis', history: 'Recurrent colds for 1 year.', notes: 'Diagnostic nasal endoscopy: DNS to left, mucopus in middle meatus.', treatment: 'Nasal steroid spray, saline irrigation; CT PNS if persists.',
      meds: [{ medicine: 'Fluticasone nasal spray', dosage: '2 puffs each nostril', frequency: 'Once daily', duration: '1 month', instructions: 'Aim away from septum' }, { medicine: 'Levocetirizine 5 mg', dosage: '1 tablet', frequency: 'Once daily (night)', duration: '10 days', instructions: 'May cause drowsiness' }],
      lab: { test: 'Absolute Eosinophil Count', result: '620 /µL', range: '40 – 440 /µL', flag: 'High', charge: 300 } }
  ],
  'DEP-08': [
    { reason: 'High sugar readings at home', symptoms: ['Increased thirst', 'Frequent urination', 'Tiredness'], diagnosis: 'Type 2 diabetes mellitus — uncontrolled', history: 'Diabetic for 5 years, irregular medication.', notes: 'Foot exam normal. Diet chart given.', treatment: 'Metformin dose optimised, DPP-4 inhibitor added; HbA1c after 3 months.',
      meds: [{ medicine: 'Metformin SR 1000 mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '3 months', instructions: 'With meals' }, { medicine: 'Sitagliptin 100 mg', dosage: '1 tablet', frequency: 'Once daily (morning)', duration: '3 months', instructions: '' }],
      lab: { test: 'HbA1c', result: '8.9 %', range: '< 5.7 %', flag: 'High', charge: 550 } },
    { reason: 'Fever with body ache', symptoms: ['High fever', 'Body ache', 'Headache'], diagnosis: 'Viral fever (Dengue NS1 negative)', history: 'No comorbidities.', notes: 'Platelets adequate. Hydration advised.', treatment: 'Antipyretics, oral fluids; repeat CBC in 48 h.',
      meds: [{ medicine: 'Paracetamol 650 mg', dosage: '1 tablet', frequency: 'Every 6 hours if fever', duration: '5 days', instructions: 'Avoid NSAIDs' }, { medicine: 'ORS sachets', dosage: '1 sachet in 1 L water', frequency: 'Through the day', duration: '3 days', instructions: '' }],
      lab: { test: 'Dengue NS1 Antigen + Platelets', result: 'NS1 Negative; Platelets 1.9 lakh/µL', range: 'Negative; 1.5 – 4.5 lakh/µL', flag: 'Normal', charge: 1100 } }
  ],
  'DEP-09': [
    { reason: 'Tooth pain while chewing', symptoms: ['Severe toothache', 'Sensitivity to hot'], diagnosis: 'Irreversible pulpitis — lower right molar (46)', history: 'Deep cavity noticed 6 months ago.', notes: 'IOPA shows deep caries approaching pulp.', treatment: 'Root canal treatment planned in 2 sittings, followed by crown.',
      meds: [{ medicine: 'Amoxicillin 500 mg', dosage: '1 capsule', frequency: 'Three times daily', duration: '5 days', instructions: 'Complete the course' }, { medicine: 'Ketorolac 10 mg', dosage: '1 tablet', frequency: 'Twice daily if pain', duration: '3 days', instructions: 'After food' }],
      lab: { test: 'Dental X-ray (IOPA)', result: 'Deep caries in 46 with periapical widening', range: 'No caries', flag: 'High', charge: 350 } }
  ],
  'DEP-12': [
    { reason: 'Pain in upper right abdomen after meals', symptoms: ['Right upper abdominal pain', 'Bloating after fatty food'], diagnosis: 'Symptomatic cholelithiasis (gallstones)', history: 'Two similar episodes in last 3 months.', notes: 'Murphy\'s sign positive. USG: multiple calculi, largest 12 mm.', treatment: 'Elective laparoscopic cholecystectomy advised.',
      meds: [{ medicine: 'Drotaverine 80 mg', dosage: '1 tablet', frequency: 'Twice daily if pain', duration: '5 days', instructions: '' }, { medicine: 'Pantoprazole 40 mg', dosage: '1 tablet', frequency: 'Once daily before breakfast', duration: '14 days', instructions: 'Empty stomach' }],
      lab: { test: 'Ultrasound Abdomen', result: 'Multiple gall bladder calculi (largest 12 mm)', range: 'No calculi', flag: 'High', charge: 1500 } }
  ]
};
SC['DEP-10'] = SC['DEP-03'];
SC['DEP-11'] = SC['DEP-08'];

// ─── Appointments (36) ──────────────────────────────────────────────────────
const consultDoctors = ['DOC-01', 'DOC-02', 'DOC-03', 'DOC-04', 'DOC-05', 'DOC-06', 'DOC-07', 'DOC-08', 'DOC-09', 'DOC-12', 'DOC-13', 'DOC-14'];
const doctorDept = (id: string) => SEED_DOCTORS.find(d => d.id === id)!.departmentId;
const times = ['09:00', '09:20', '09:40', '10:00', '10:20', '10:40', '11:00', '11:40', '12:00', '14:20', '15:00', '15:40', '16:20', '17:00'];

/** [patientIndex, doctorId, dayOffset] — carefully spread so every module has data */
const APPT_PLAN: [number, string, number][] = [
  [0, 'DOC-01', -58], [2, 'DOC-14', -55], [6, 'DOC-01', -52], [9, 'DOC-03', -49], [3, 'DOC-07', -46], [11, 'DOC-05', -43],
  [12, 'DOC-08', -40], [7, 'DOC-04', -37], [15, 'DOC-08', -34], [5, 'DOC-06', -31], [19, 'DOC-13', -28], [21, 'DOC-12', -25],
  [0, 'DOC-08', -22], [14, 'DOC-02', -19], [8, 'DOC-09', -16], [16, 'DOC-03', -13], [1, 'DOC-06', -11], [4, 'DOC-08', -9],
  [10, 'DOC-01', -7], [13, 'DOC-05', -5], [17, 'DOC-07', -3], [20, 'DOC-04', -2], [0, 'DOC-13', -1],
  [2, 'DOC-14', 0], [6, 'DOC-01', 0], [9, 'DOC-03', 0], [18, 'DOC-09', 0], [11, 'DOC-05', 0],
  [0, 'DOC-01', 2], [3, 'DOC-07', 3], [15, 'DOC-14', 4], [5, 'DOC-08', 5], [12, 'DOC-13', 7], [7, 'DOC-04', 9],
  [21, 'DOC-12', 11], [16, 'DOC-02', 14]
];

function statusFor(i: number, offset: number): AppointmentStatus {
  if (offset < 0) return i % 7 === 3 ? 'Cancelled' : 'Completed';
  if (offset === 0) return i % 3 === 0 ? 'Completed' : i % 3 === 1 ? 'Confirmed' : 'Pending';
  if (i === 33) return 'Cancelled';
  return i % 3 === 0 ? 'Pending' : 'Confirmed';
}

export const SEED_APPOINTMENTS: Appointment[] = APPT_PLAN.map(([pi, docId, off], i) => {
  const dept = doctorDept(docId);
  const sc = (SC[dept] ?? SC['DEP-08'])[i % (SC[dept]?.length ?? 1)];
  const type: AppointmentType = i % 5 === 4 ? 'Follow-up' : i % 11 === 6 ? 'Teleconsult' : 'New Consultation';
  return {
    id: 'APT-' + String(20001 + i), code: 'APT-' + String(20001 + i),
    patientId: SEED_PATIENTS[pi].id, doctorId: docId, departmentId: dept,
    date: addDays(T, off), time: times[i % times.length], type, reason: sc.reason,
    status: statusFor(i, off), bookedBy: i % 4 === 0 ? 'staff' : 'online',
    createdAt: created(off - 4)
  };
});

// ─── Medical records, prescriptions, labs, invoices (derived from completed visits) ─
const completed = SEED_APPOINTMENTS.filter(a => a.status === 'Completed');

export const SEED_RECORDS: MedicalRecord[] = completed.slice(0, 18).map((a, i) => {
  const sc = (SC[a.departmentId] ?? SC['DEP-08'])[i % (SC[a.departmentId]?.length ?? 1)];
  return {
    id: 'MR-' + String(5001 + i), patientId: a.patientId, doctorId: a.doctorId, appointmentId: a.id, visitDate: a.date,
    symptoms: sc.symptoms, diagnosis: sc.diagnosis, medicalHistory: sc.history, doctorNotes: sc.notes, treatment: sc.treatment,
    vitals: { bp: `${118 + (i % 6) * 4}/${76 + (i % 4) * 3}`, pulse: 72 + (i % 8) * 2, tempF: i % 5 === 0 ? 100.4 : 98.4, spo2: 97 + (i % 3) },
    followUpDate: addDays(a.date, 21 + (i % 3) * 7), createdAt: a.date + 'T12:00:00'
  };
});

export const SEED_PRESCRIPTIONS: Prescription[] = completed.slice(0, 20).map((a, i) => {
  const sc = (SC[a.departmentId] ?? SC['DEP-08'])[i % (SC[a.departmentId]?.length ?? 1)];
  return {
    id: 'RX-' + String(7001 + i), code: 'RX-' + String(7001 + i), patientId: a.patientId, doctorId: a.doctorId, appointmentId: a.id,
    date: a.date, diagnosis: sc.diagnosis, medicines: sc.meds,
    advice: i % 2 ? 'Drink plenty of water, 30 minutes of walking daily.' : 'Review with reports on follow-up date.',
    createdAt: a.date + 'T12:30:00'
  };
});

export const SEED_LABS: LabReport[] = completed.slice(0, 16).map((a, i) => {
  const sc = (SC[a.departmentId] ?? SC['DEP-08'])[i % (SC[a.departmentId]?.length ?? 1)];
  const recent = new Date(a.date).getTime() > Date.now() - 6 * 864e5;
  const status = i === 15 ? 'Pending' : recent ? 'Processing' : 'Completed';
  return {
    id: 'LAB-' + String(3001 + i), code: 'LAB-' + String(3001 + i), patientId: a.patientId, doctorId: a.doctorId,
    departmentId: a.departmentId, testName: sc.lab.test, testDate: a.date,
    result: status === 'Completed' ? sc.lab.result : '—', referenceRange: sc.lab.range,
    flag: status === 'Completed' ? sc.lab.flag : undefined, status, charge: sc.lab.charge, createdAt: a.date + 'T13:00:00'
  } as LabReport;
});

const methods: PaymentMethod[] = ['UPI', 'Card', 'Cash', 'Insurance', 'UPI', 'Net Banking'];

export const SEED_INVOICES: Invoice[] = [...completed, ...SEED_APPOINTMENTS.filter(a => a.status === 'Confirmed').slice(0, 3)]
  .slice(0, 22).map((a, i) => {
    const docFee = SEED_DOCTORS.find(d => d.id === a.doctorId)!.consultationFee;
    const lab = SEED_LABS.find(l => l.patientId === a.patientId && l.testDate === a.date);
    const medicine = SEED_PRESCRIPTIONS.find(p => p.appointmentId === a.id) ? 350 + (i % 5) * 120 : 0;
    const discount = i % 6 === 0 ? 200 : 0;
    const base = docFee + (lab?.charge ?? 0) + medicine + (i % 4 === 0 ? 250 : 0) - discount;
    const total = Math.round(base * 1.05);
    const status: Invoice['status'] = i === 5 ? 'Refunded' : i % 5 === 2 ? 'Partially Paid' : i % 4 === 1 || a.status !== 'Completed' ? 'Pending' : 'Paid';
    const paid = status === 'Paid' ? total : status === 'Partially Paid' ? Math.round(total * 0.5) : status === 'Refunded' ? 0 : 0;
    return {
      id: 'INV-' + String(9001 + i), code: 'INV-' + String(9001 + i), patientId: a.patientId, appointmentId: a.id, doctorId: a.doctorId,
      date: a.date, consultationCharge: docFee, labCharges: lab?.charge ?? 0, medicineCharges: medicine,
      otherServices: i % 4 === 0 ? [{ description: 'Registration & File Charges', amount: 250 }] : [],
      discount, taxPercent: 5, amountPaid: paid, status, dueDate: addDays(a.date, 15), createdAt: a.date + 'T14:00:00'
    };
  });

// Demo patient (Aarav) keeps one open bill so the "Pay" flow is visible in the portal.
{
  const open = SEED_INVOICES.filter(i => i.patientId === 'PAT-1001' && i.status !== 'Refunded').sort((a, b) => b.date.localeCompare(a.date))[0];
  if (open) { open.status = 'Pending'; open.amountPaid = 0; }
}

export const SEED_PAYMENTS: Payment[] = SEED_INVOICES
  .filter(inv => inv.amountPaid > 0 || inv.status === 'Refunded')
  .flatMap((inv, i) => {
    const total = invoiceTotal(inv);
    const pay: Payment = {
      id: 'PAY-' + String(4001 + i), code: 'PAY-' + String(4001 + i), invoiceId: inv.id, patientId: inv.patientId,
      amount: inv.status === 'Refunded' ? total : inv.amountPaid, method: methods[i % methods.length], date: inv.date,
      reference: 'TXN' + (8812300 + i * 97), type: 'Payment', createdAt: inv.date + 'T15:00:00'
    };
    if (inv.status !== 'Refunded') return [pay];
    return [pay, { ...pay, id: pay.id + '-R', code: pay.code + '-R', type: 'Refund' as const, date: addDays(inv.date, 2), reference: 'RFND' + (5521 + i) }];
  });

export function invoiceTotal(inv: Pick<Invoice, 'consultationCharge' | 'labCharges' | 'medicineCharges' | 'otherServices' | 'discount' | 'taxPercent'>): number {
  const sub = inv.consultationCharge + inv.labCharges + inv.medicineCharges + inv.otherServices.reduce((s, x) => s + x.amount, 0) - inv.discount;
  return Math.round(sub * (1 + inv.taxPercent / 100));
}

// ─── Staff ──────────────────────────────────────────────────────────────────
export const SEED_STAFF: Staff[] = ([
  ['Ritika Sharma', 'Receptionist', undefined, 'Morning'], ['Aman Tiwari', 'Receptionist', undefined, 'Evening'],
  ['Sister Mary Thomas', 'Nurse', 'DEP-01', 'Morning'], ['Pooja Yadav', 'Nurse', 'DEP-04', 'Night'], ['Rahul Pandey', 'Nurse', 'DEP-11', 'Night'],
  ['Deepak Kumar', 'Lab Technician', 'DEP-10', 'General'], ['Sunita Rawat', 'Lab Technician', 'DEP-08', 'Morning'],
  ['Mohit Arora', 'Pharmacist', undefined, 'General'], ['Farzana Begum', 'Pharmacist', undefined, 'Evening'],
  ['Kunal Bhatia', 'Administrator', undefined, 'General'], ['Ramesh Lal', 'Support Staff', 'DEP-11', 'Night'], ['Geeta Devi', 'Nurse', 'DEP-05', 'Evening']
] as [string, Staff['role'], string | undefined, Staff['shift']][]).map(([name, role, departmentId, shift], i) => ({
  id: 'STF-' + String(601 + i), name, role, departmentId, shift,
  phone: '+91 97' + String(11820000 + i * 3413).slice(0, 8), email: name.toLowerCase().replace(/[^a-z ]/g, '').split(' ').slice(-2).join('.') + '@' + APP_CONFIG.emailDomain,
  joinedOn: addDays(T, -(900 - i * 55)), status: i === 10 ? 'Inactive' : 'Active', createdAt: created(-(900 - i * 55))
}));

// ─── Notifications ──────────────────────────────────────────────────────────
const pn = (id: string) => SEED_PATIENTS.find(p => p.id === id)!.name;
const dn = (id: string) => SEED_DOCTORS.find(d => d.id === id)!.name;
const todays = SEED_APPOINTMENTS.filter(a => a.date === T);
const upcomingAarav = SEED_APPOINTMENTS.find(a => a.patientId === 'PAT-1001' && a.date > T)!;

export const SEED_NOTIFICATIONS: AppNotification[] = [
  { id: 'N-1', type: 'appointment_new', title: 'New appointment request', message: `${pn(todays[4].patientId)} requested ${dn(todays[4].doctorId)} today at ${todays[4].time}.`, audience: { roles: ['admin', 'receptionist'] }, link: '/admin/appointments', readBy: [], createdAt: new Date(Date.now() - 25 * 60e3).toISOString() },
  { id: 'N-2', type: 'payment_received', title: 'Payment received', message: 'UPI payment received against INV-9004.', audience: { roles: ['admin', 'receptionist'] }, link: '/admin/billing', readBy: [], createdAt: new Date(Date.now() - 2 * 3600e3).toISOString() },
  { id: 'N-3', type: 'lab_ready', title: 'Lab report ready', message: 'HbA1c report for Vihaan Gupta is now available.', audience: { roles: ['admin', 'doctor'], doctorId: 'DOC-14' }, link: '/admin/lab-reports', readBy: [], createdAt: new Date(Date.now() - 5 * 3600e3).toISOString() },
  { id: 'N-4', type: 'appointment_cancelled', title: 'Appointment cancelled', message: 'A follow-up for next week was cancelled by the patient.', audience: { roles: ['admin', 'receptionist'] }, link: '/admin/appointments', readBy: [], createdAt: new Date(Date.now() - 20 * 3600e3).toISOString() },
  { id: 'N-5', type: 'system', title: 'Scheduled maintenance', message: 'The billing module will be briefly unavailable Sunday 2:00–2:30 AM.', audience: { roles: ['admin', 'doctor', 'receptionist'] }, readBy: [], createdAt: new Date(Date.now() - 30 * 3600e3).toISOString() },
  { id: 'N-6', type: 'appointment_confirmed', title: 'Appointment confirmed', message: `Your appointment with ${dn(upcomingAarav.doctorId)} on ${upcomingAarav.date} at ${upcomingAarav.time} is confirmed.`, audience: { patientId: 'PAT-1001' }, link: '/patient/appointments', readBy: [], createdAt: new Date(Date.now() - 3 * 3600e3).toISOString() },
  { id: 'N-7', type: 'prescription_created', title: 'New prescription', message: 'Dr. Aditya Rao added a prescription after your recent visit.', audience: { patientId: 'PAT-1001' }, link: '/patient/prescriptions', readBy: [], createdAt: new Date(Date.now() - 26 * 3600e3).toISOString() },
  { id: 'N-8', type: 'lab_ready', title: 'Lab report available', message: 'Your Lipid Profile report is ready to view.', audience: { patientId: 'PAT-1001' }, link: '/patient/lab-reports', readBy: ['U-PAT-1001'], createdAt: new Date(Date.now() - 6 * 86400e3).toISOString() },
  { id: 'N-9', type: 'appointment_new', title: 'New patient assigned', message: 'Aarav Sharma is booked with you in 2 days.', audience: { doctorId: 'DOC-01' }, link: '/admin/appointments', readBy: [], createdAt: new Date(Date.now() - 4 * 3600e3).toISOString() },
  { id: 'N-10', type: 'system', title: 'Health check package', message: 'Your annual preventive health check is due this month. Book a slot at your convenience.', audience: { patientId: 'PAT-1001' }, link: '/book-appointment', readBy: [], createdAt: new Date(Date.now() - 3 * 86400e3).toISOString() },
  { id: 'N-11', type: 'payment_received', title: 'Refund processed', message: 'Refund issued for INV-9006 as per cancellation policy.', audience: { roles: ['admin'] }, link: '/admin/payments', readBy: [], createdAt: new Date(Date.now() - 50 * 3600e3).toISOString() }
];

// ─── Public content ─────────────────────────────────────────────────────────
export const TESTIMONIALS: Testimonial[] = [
  { name: 'Ramesh Khanna', city: 'Noida', department: 'Cardiology', rating: 5, text: 'I came in at 2 AM with chest pain. Within 40 minutes I was in the cath lab. The team explained every step to my family. I owe them my life.' },
  { name: 'Shalini Verma', city: 'Ghaziabad', department: 'Gynecology', rating: 5, text: 'From the first scan to delivery, Dr. Khan\'s team was patient and kind. The LDR suite felt more like home than a hospital.' },
  { name: 'Abdul Rehman', city: 'Delhi', department: 'Orthopedics', rating: 5, text: 'Knee replacement on Monday, walking with support on Tuesday. Physiotherapists were outstanding and the billing was transparent.' },
  { name: 'Lakshmi Pillai', city: 'Greater Noida', department: 'Pediatrics', rating: 4, text: 'My daughter hates hospitals but loved the play area. Online booking and reports on the portal saved us so many trips.' },
  { name: 'Gurpreet Sandhu', city: 'Faridabad', department: 'General Surgery', rating: 5, text: 'Laparoscopic gallbladder surgery and I was home the same evening. Follow-up reminders on the app were very helpful.' },
  { name: 'Neelam Joshi', city: 'Noida', department: 'General Medicine', rating: 5, text: 'Dr. Saxena\'s diabetes education session changed how I eat. My HbA1c came down from 9.1 to 6.8 in four months.' }
];

export const NEWS: NewsItem[] = [
  { id: 'n1', category: 'Heart Health', title: 'Five signs of a heart attack women often miss', excerpt: 'Jaw pain, nausea and unusual fatigue can be early warnings. Our cardiologists explain when to rush to the ER.', date: addDays(T, -3), readMins: 4, image: 'heart' },
  { id: 'n2', category: 'Monsoon Care', title: 'Dengue season: how to tell it apart from viral fever', excerpt: 'Warning signs, when to test platelets and why you should avoid painkillers like ibuprofen.', date: addDays(T, -8), readMins: 5, image: 'virus' },
  { id: 'n3', category: 'Hospital News', title: `${APP_CONFIG.name} opens a Level-III NICU with 18 new beds`, excerpt: 'The new unit brings advanced ventilation and a round-the-clock neonatal team for premature babies.', date: addDays(T, -12), readMins: 3, image: 'hospital' },
  { id: 'n4', category: 'Diabetes', title: 'Walking after meals: a 10-minute habit that helps sugar control', excerpt: 'New evidence suggests short post-meal walks blunt glucose spikes. Here\'s how to start.', date: addDays(T, -17), readMins: 3, image: 'walk' },
  { id: 'n5', category: 'Child Health', title: 'Vaccination schedule for children: 2026 update', excerpt: 'What changed in the latest IAP schedule and which catch-up doses your child may need.', date: addDays(T, -24), readMins: 6, image: 'child' },
  { id: 'n6', category: 'Orthopedics', title: 'Knee pain at 40? It may not be arthritis', excerpt: 'Ligament strain, vitamin D deficiency and weak thigh muscles are common, fixable causes.', date: addDays(T, -30), readMins: 4, image: 'bone' }
];

export const FACILITIES: Facility[] = [
  { name: '24×7 Emergency & Trauma', icon: 'hospital', image: 'emergency', description: '20-bed emergency wing with resuscitation bays and ALS ambulances.' },
  { name: 'Advanced Cath Lab', icon: 'heart-pulse', image: 'cardiology', description: 'Round-the-clock primary angioplasty for heart attacks.' },
  { name: '3T MRI & 128-slice CT', icon: 'radioactive', image: 'radiology', description: 'High-resolution imaging with same-day reporting.' },
  { name: 'Modular Operation Theatres', icon: 'bandaid', image: 'general-surgery', description: '8 laminar-flow OTs with HEPA filtration.' },
  { name: 'Level-III NICU & PICU', icon: 'balloon-heart', image: 'pediatrics', description: 'Specialised intensive care for newborns and children.' },
  { name: 'NABL-accredited Laboratory', icon: 'eyedropper', image: 'neurology', description: '1,200+ tests with online reports.' },
  { name: '24×7 Pharmacy', icon: 'capsule', image: 'dermatology', description: 'In-house pharmacy with home delivery within 10 km.' },
  { name: 'Physiotherapy & Rehab', icon: 'person-arms-up', image: 'orthopedics', description: 'Post-surgery, sports and neuro-rehabilitation.' }
];

export const HOSPITAL_INFO = {
  name: HOSPITAL_NAME,
  tagline: 'Multispeciality care, closer to you',
  address: 'Plot 14, Sector 128, Noida Expressway, Noida, Uttar Pradesh 201304',
  phone: '+91 120 456 7800',
  emergency: '1800 102 1066',
  ambulance: '108 / +91 120 456 7911',
  email: `care@${APP_CONFIG.emailDomain}`,
  hours: 'OPD: Mon–Sat 8:00 AM – 8:00 PM · Emergency: 24×7',
  beds: 350,
  founded: 2008
};
