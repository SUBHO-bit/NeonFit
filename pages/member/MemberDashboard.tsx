import React, { useState, useEffect } from 'react';
import { Member, AttendanceRecord, WorkoutPlan } from '../../types';
import * as Store from '../../services/store';
import { Card, Button, Badge } from '../../components/UI';
import { CheckCircle, AlertCircle, Dumbbell, Calendar, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface Props {
  member: Member;
}

const MemberDashboard: React.FC<Props> = ({ member }) => {
  const navigate = useNavigate();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [todayMarked, setTodayMarked] = useState(false);
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);

  useEffect(() => {
    const allRecords = Store.getAttendance();
    const myRecords = allRecords.filter(r => r.memberId === member.id);
    setAttendance(myRecords);

    const today = new Date().toISOString().split('T')[0];
    setTodayMarked(myRecords.some(r => r.date === today));

    const allWorkouts = Store.getStoredWorkouts();
    setWorkout(allWorkouts.find(w => w.id === member.workoutPlanId) || null);
  }, [member.id, member.workoutPlanId]);

  const handleMarkAttendance = () => {
    const success = Store.markAttendance(member.id);
    if (success) {
      setTodayMarked(true);
      // Refresh local state
      const allRecords = Store.getAttendance();
      setAttendance(allRecords.filter(r => r.memberId === member.id));
    }
  };

  // Calculate stats
  const totalDays = 30; // Assuming 30 day view for percentage
  const presentDays = attendance.length; 
  // Simple attendance score logic for demo
  const attendanceScore = Math.min(100, Math.round((presentDays / (totalDays / 2)) * 100)); // Assuming goal is 15 days/mo
  
  const chartData = [
    { name: 'Present', value: attendanceScore },
    { name: 'Absent', value: 100 - attendanceScore },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex items-center gap-4 mb-8">
        <img 
          src={member.photoUrl || `https://ui-avatars.com/api/?name=${member.fullName}&background=0d8abc&color=fff`} 
          alt="Profile" 
          className="w-16 h-16 rounded-full border-2 border-neon-blue shadow-[0_0_15px_rgba(6,182,212,0.4)]"
        />
        <div>
          <h1 className="text-2xl font-bold text-white">{member.fullName}</h1>
          <div className="flex gap-2 text-sm text-slate-400 mt-1">
            <span className="flex items-center gap-1"><Badge color="green">Active</Badge></span>
            <span>• ID: {member.id}</span>
          </div>
        </div>
      </div>

      {/* Quick Action: Mark Attendance */}
      <Card className={`border-l-4 ${todayMarked ? 'border-l-green-500' : 'border-l-orange-500'}`}>
        <div className="flex items-center justify-between">
           <div>
             <h3 className="text-lg font-semibold text-white mb-1">
               {todayMarked ? "You're checked in!" : "Mark Today's Attendance"}
             </h3>
             <p className="text-sm text-slate-400">
               {todayMarked ? `Checked in at ${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : "Don't forget to log your workout."}
             </p>
           </div>
           
           {!todayMarked ? (
             <Button onClick={handleMarkAttendance} className="bg-orange-500 hover:bg-orange-600 shadow-orange-500/20">
               Check In
             </Button>
           ) : (
             <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
               <CheckCircle className="text-green-500" />
             </div>
           )}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Attendance Stats */}
        <Card title="Attendance Score">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 relative">
                   <ResponsiveContainer width="100%" height="100%">
                     <PieChart>
                       <Pie
                         data={chartData}
                         innerRadius={35}
                         outerRadius={45}
                         startAngle={90}
                         endAngle={-270}
                         paddingAngle={0}
                         dataKey="value"
                         stroke="none"
                       >
                         <Cell fill="#06b6d4" />
                         <Cell fill="#1e293b" />
                       </Pie>
                     </PieChart>
                   </ResponsiveContainer>
                   <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-white">{attendanceScore}%</span>
                   </div>
                </div>
                <div>
                   <p className="text-slate-400 text-sm mb-2">You've worked out</p>
                   <p className="text-2xl font-bold text-white">{presentDays} <span className="text-sm font-normal text-slate-500">times</span></p>
                   <p className="text-xs text-slate-500">Keep it up to reach your goals.</p>
                </div>
            </div>
            <Button variant="ghost" className="w-full mt-4 text-sm" onClick={() => navigate('/member/attendance')}>View History</Button>
        </Card>

        {/* Workout Plan Preview */}
        <Card title="Your Plan">
            {workout ? (
              <>
                 <div className="mb-4">
                    <h4 className="text-neon-blue font-medium text-lg">{workout.name}</h4>
                    <p className="text-slate-400 text-sm line-clamp-2">{workout.description}</p>
                 </div>
                 <div className="space-y-2 mb-4">
                    {workout.exercises.slice(0, 3).map((ex, i) => (
                      <div key={i} className="flex justify-between text-sm py-1 border-b border-slate-800 last:border-0">
                        <span className="text-slate-300">{ex.name}</span>
                        <span className="text-slate-500">{ex.sets} x {ex.reps}</span>
                      </div>
                    ))}
                    {workout.exercises.length > 3 && (
                      <p className="text-xs text-center text-slate-600 italic">+ {workout.exercises.length - 3} more exercises</p>
                    )}
                 </div>
                 <Button variant="secondary" className="w-full" onClick={() => navigate('/member/workout')}>
                   View Full Workout
                 </Button>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-slate-500">
                <AlertCircle size={32} className="mb-2 opacity-50" />
                <p>No workout plan assigned.</p>
              </div>
            )}
        </Card>
      </div>
    </div>
  );
};

export default MemberDashboard;