import React, { useState, useEffect } from 'react';
import { Member, WorkoutPlan } from '../../types';
import * as Store from '../../services/store';
import { Card, Badge } from '../../components/UI';
import { Dumbbell, Target, Info } from 'lucide-react';

const MemberWorkout: React.FC<{ member: Member }> = ({ member }) => {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);

  useEffect(() => {
    const plans = Store.getStoredWorkouts();
    const assigned = plans.find(p => p.id === member.workoutPlanId);
    setPlan(assigned || null);
  }, [member.workoutPlanId]);

  if (!plan) {
    return (
        <div className="text-center py-20">
            <h2 className="text-xl text-slate-400">No workout plan found.</h2>
            <p className="text-slate-500">Please ask an admin to assign one to you.</p>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 border border-slate-700">
         <div className="flex justify-between items-start">
             <div>
                <h1 className="text-2xl font-bold text-white mb-2">{plan.name}</h1>
                <p className="text-slate-400">{plan.description}</p>
             </div>
             <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                <p className="text-2xl font-bold text-neon-blue">{plan.weeklyGoal}</p>
                <p className="text-[10px] uppercase text-slate-500 font-bold">Days/Week</p>
             </div>
         </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Dumbbell size={20} className="text-neon-orange" /> 
            Exercises
        </h3>
        
        {plan.exercises.map((ex, idx) => (
            <Card key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-500">
                      {idx + 1}
                   </div>
                   <div>
                      <h4 className="font-semibold text-lg text-slate-200">{ex.name}</h4>
                   </div>
                </div>
                
                <div className="flex gap-4 sm:gap-8 ml-14 sm:ml-0">
                    <div className="text-center">
                        <span className="block text-xs text-slate-500 uppercase">Sets</span>
                        <span className="text-xl font-bold text-neon-green">{ex.sets}</span>
                    </div>
                    <div className="text-center">
                        <span className="block text-xs text-slate-500 uppercase">Reps</span>
                        <span className="text-xl font-bold text-neon-blue">{ex.reps}</span>
                    </div>
                </div>
            </Card>
        ))}
      </div>
    </div>
  );
};

export default MemberWorkout;