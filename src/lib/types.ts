export type UserRole = 'user' | 'operator' | 'admin';

export interface DoctorMiniProfile {
  id: string;
  department: string;
  specialtyTitle: string;
  clinicName: string;
  city: string;
  consultationFee: number;
  isVerified: boolean;
  verificationStatus: 'Pending' | 'Approved' | 'Rejected';
  licenseNumber: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: UserRole;
  isSuspended: boolean;
  savedDoctors: string[];
  doctorProfile?: DoctorMiniProfile | null;
}

export interface SlotItem {
  id: string;
  doctorId: string;
  doctorName?: string;
  clinicName?: string;
  department?: string;
  date: string;
  startTime: string;
  endTime: string;
  timeSlot: string;
  fee: number;
  mode: 'In-Person' | 'Online';
  locationNote?: string;
  isBooked: boolean;
  isActive?: boolean;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  email: string;
  image: string;
  department: string;
  departmentSlug?: string;
  specialtyTitle: string;
  clinicName: string;
  city: string;
  address: string;
  consultationFee: number;
  experienceYears: number;
  qualifications: string;
  licenseNumber: string;
  licenseDocumentUrl?: string;
  bio: string;
  languages: string[];
  consultationModes: ('In-Person' | 'Online')[];
  isVerified: boolean;
  verificationStatus: 'Pending' | 'Approved' | 'Rejected';
  isSuspended?: boolean;
  averageRating: number;
  reviewCount: number;
  totalConsultations: number;
  featured: boolean;
  availableSlotsCount?: number;
  nextAvailableSlot?: {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    mode: 'In-Person' | 'Online';
    fee?: number;
  } | null;
}

export interface Department {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  doctorCount: number;
  minFee: number;
  avgRating: number;
}

export interface PrescriptionMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface DigitalPrescription {
  rxId: string;
  diagnosis: string;
  medications: PrescriptionMedication[];
  consultationNotes: string;
  followUpDate: string;
  issuedBy: string;
  licenseNumber: string;
  issuedAt: string;
}

export interface Appointment {
  id: string;
  bookingRef: string;
  slotId: string;
  doctorId: string;
  doctorUserId: string;
  doctorName: string;
  doctorImage: string;
  doctorLicenseNumber: string;
  department: string;
  clinicName: string;
  city: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientImage: string;
  date: string;
  startTime: string;
  endTime: string;
  timeSlot: string;
  mode: 'In-Person' | 'Online';
  fee: number;
  symptoms: string;
  medicalHistory: string;
  status: 'Pending' | 'Confirmed' | 'In-Progress' | 'Completed' | 'Cancelled';
  paymentStatus: 'Unpaid' | 'Paid' | 'Failed' | 'Cancelled' | 'Refunded';
  transactionId: string | null;
  attended: boolean;
  meetingLink: string | null;
  prescription: DigitalPrescription | null;
  hasReview: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  valId?: string | null;
  appointmentId: string;
  bookingRef: string;
  patientId?: string;
  patientName: string;
  patientEmail: string;
  doctorId?: string;
  doctorName: string;
  department: string;
  amount: number;
  currency: string;
  gateway: string;
  cardType: string;
  status: 'Unpaid' | 'Paid' | 'Failed' | 'Cancelled' | 'Refunded';
  paidAt: string | null;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  patientName: string;
  patientImage?: string;
  rating: number;
  comment: string;
  doctorName?: string;
  department?: string;
  createdAt: string;
}

export interface TriageResponse {
  reply: string;
  urgency: 'Routine' | 'Prompt' | 'Emergency' | null;
  recommendedDepartments: string[];
  careTips: string[];
  followUpQuestions: string[];
  recommendedSpecialists: Doctor[];
  disclaimer: string;
  provider?: string;
}
