export type UserRole = 'president' | 'student';

export interface User {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  faculty: string;
  createdAt: number;
}

export type AppointmentType = 'meeting' | 'interview' | 'invite';
export type AppointmentStatus = 'pending' | 'approved' | 'declined' | 'completed';

export interface Appointment {
  id: string;
  studentName: string;
  matricNo: string;
  faculty: string;
  email: string;
  phone: string;
  type: AppointmentType;
  purpose: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string; // HH:MM or format like 9:00 AM, 11:00 AM, 2:30 PM
  location: string;
  status: AppointmentStatus;
  presidentNote: string;
  createdAt: number;
}

export interface Message {
  id: string;
  appointmentId: string;
  from: string; // 'president' or studentName
  content: string;
  sentAt: number;
}
