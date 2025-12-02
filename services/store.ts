import { Member, WorkoutPlan, AttendanceRecord } from '../types';

const KEYS = {
  MEMBERS: 'neonfit_members',
  WORKOUTS: 'neonfit_workouts',
  ATTENDANCE: 'neonfit_attendance',
};

// Initial Mock Data
const INITIAL_WORKOUTS: WorkoutPlan[] = [
  {
    id: 'wp_1',
    name: 'Beginner Full Body',
    description: 'A great starting point for new gym goers focusing on compound movements.',
    weeklyGoal: 3,
    exercises: [
      { name: 'Squats', sets: 3, reps: '10-12' },
      { name: 'Push-ups', sets: 3, reps: 'Max' },
      { name: 'Dumbbell Rows', sets: 3, reps: '12' },
      { name: 'Plank', sets: 3, reps: '30s' },
    ]
  },
  {
    id: 'wp_2',
    name: 'Advanced Hypertrophy',
    description: 'High volume routine for muscle growth.',
    weeklyGoal: 5,
    exercises: [
      { name: 'Bench Press', sets: 4, reps: '8-10' },
      { name: 'Deadlift', sets: 3, reps: '5' },
      { name: 'Overhead Press', sets: 4, reps: '8-12' },
      { name: 'Pull-ups', sets: 3, reps: 'Failure' },
    ]
  }
];

export const getStoredMembers = (): Member[] => {
  const data = localStorage.getItem(KEYS.MEMBERS);
  return data ? JSON.parse(data) : [];
};

export const saveMember = (member: Member): void => {
  const members = getStoredMembers();
  const existingIndex = members.findIndex(m => m.id === member.id);
  if (existingIndex >= 0) {
    members[existingIndex] = member;
  } else {
    members.push(member);
  }
  localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
};

export const deleteMember = (id: string): void => {
  const members = getStoredMembers().filter(m => m.id !== id);
  localStorage.setItem(KEYS.MEMBERS, JSON.stringify(members));
};

export const getStoredWorkouts = (): WorkoutPlan[] => {
  const data = localStorage.getItem(KEYS.WORKOUTS);
  if (!data) {
    localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(INITIAL_WORKOUTS));
    return INITIAL_WORKOUTS;
  }
  return JSON.parse(data);
};

export const saveWorkout = (plan: WorkoutPlan): void => {
  const plans = getStoredWorkouts();
  const existingIndex = plans.findIndex(p => p.id === plan.id);
  if (existingIndex >= 0) {
    plans[existingIndex] = plan;
  } else {
    plans.push(plan);
  }
  localStorage.setItem(KEYS.WORKOUTS, JSON.stringify(plans));
};

export const getAttendance = (): AttendanceRecord[] => {
  const data = localStorage.getItem(KEYS.ATTENDANCE);
  return data ? JSON.parse(data) : [];
};

export const markAttendance = (memberId: string): boolean => {
  const history = getAttendance();
  const today = new Date().toISOString().split('T')[0];
  
  // Check if already marked today
  const exists = history.find(r => r.memberId === memberId && r.date === today);
  if (exists) return false;

  const newRecord: AttendanceRecord = {
    id: crypto.randomUUID(),
    memberId,
    date: today,
    timestamp: new Date().toISOString()
  };
  
  history.push(newRecord);
  localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify(history));
  return true;
};

export const generateMemberId = (): string => {
  return 'GYM-' + Math.floor(1000 + Math.random() * 9000).toString();
};