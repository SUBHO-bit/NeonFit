export enum UserRole {
  GUEST = 'GUEST',
  MEMBER = 'MEMBER',
  ADMIN = 'ADMIN'
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
}

export interface WorkoutPlan {
  id: string;
  name: string;
  description: string;
  exercises: Exercise[];
  weeklyGoal: number; // days per week
}

export interface Member {
  id: string;
  fullName: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  startDate: string; // ISO Date string
  validityMonths: number;
  workoutPlanId: string;
  photoUrl?: string; // Placeholder mostly
  status: 'Active' | 'Inactive';
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO String
}

export interface AppState {
  members: Member[];
  workoutPlans: WorkoutPlan[];
  attendance: AttendanceRecord[];
  currentUser: Member | null; // For member login
  role: UserRole;
}

export const ADMIN_CREDENTIALS = {
  email: 'dasram98081@gmail.com',
  password: '1234'
};