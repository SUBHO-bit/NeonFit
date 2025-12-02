import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Badge } from '../../components/UI';
import * as Store from '../../services/store';
import { generateAIWorkoutPlan } from '../../services/geminiService';
import { WorkoutPlan, Exercise } from '../../types';
import { Plus, Sparkles, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

const AdminWorkouts: React.FC = () => {
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Form State
  const [isGenerating, setIsGenerating] = useState(false);
  const [newPlan, setNewPlan] = useState<Partial<WorkoutPlan>>({
      name: '', description: '', weeklyGoal: 3, exercises: []
  });

  useEffect(() => {
    setPlans(Store.getStoredWorkouts());
  }, []);

  const handleAIAutoFill = async () => {
      const goal = prompt("What is the primary goal of this plan? (e.g. Weight Loss, Muscle Gain)");
      if (!goal) return;
      const level = prompt("Difficulty level? (Beginner, Intermediate, Advanced)", "Beginner");
      
      setIsGenerating(true);
      try {
          const result = await generateAIWorkoutPlan(goal, level || "Beginner", newPlan.weeklyGoal || 3);
          setNewPlan(prev => ({ ...prev, ...result }));
      } catch (e) {
          alert('Failed to generate plan');
      } finally {
          setIsGenerating(false);
      }
  };

  const savePlan = () => {
      if(!newPlan.name) return alert('Name required');
      const plan: WorkoutPlan = {
          id: crypto.randomUUID(),
          name: newPlan.name!,
          description: newPlan.description || '',
          weeklyGoal: newPlan.weeklyGoal || 3,
          exercises: newPlan.exercises || []
      };
      Store.saveWorkout(plan);
      setPlans(Store.getStoredWorkouts());
      setIsCreating(false);
      setNewPlan({ name: '', description: '', weeklyGoal: 3, exercises: [] });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Workout Plans</h1>
        {!isCreating && <Button onClick={() => setIsCreating(true)} icon={Plus}>Create Plan</Button>}
      </div>

      {isCreating ? (
          <Card title="Create New Plan" className="animate-fade-in-up">
              <div className="space-y-4">
                  <div className="flex gap-2 justify-end">
                      <Button variant="ghost" onClick={handleAIAutoFill} isLoading={isGenerating} className="text-neon-purple border border-neon-purple/30 bg-neon-purple/10 hover:bg-neon-purple/20">
                          <Sparkles size={16} className="mr-2" /> Auto-Fill with AI
                      </Button>
                  </div>
                  <Input 
                    label="Plan Name" 
                    value={newPlan.name} 
                    onChange={e => setNewPlan({...newPlan, name: e.target.value})} 
                    placeholder="e.g. Summer Shred"
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm text-slate-400">Description</label>
                    <textarea 
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 outline-none focus:border-neon-blue"
                        rows={3}
                        value={newPlan.description}
                        onChange={e => setNewPlan({...newPlan, description: e.target.value})}
                    />
                  </div>
                  <Input 
                    label="Days Per Week" 
                    type="number"
                    value={newPlan.weeklyGoal} 
                    onChange={e => setNewPlan({...newPlan, weeklyGoal: parseInt(e.target.value)})} 
                  />
                  
                  <div className="pt-4 border-t border-slate-800">
                      <h4 className="text-white mb-2 font-medium">Exercises Preview</h4>
                      {newPlan.exercises?.length === 0 ? (
                          <p className="text-sm text-slate-500 italic">No exercises yet. Use AI or add manually (manual add not impl in this demo).</p>
                      ) : (
                          <ul className="space-y-2">
                              {newPlan.exercises?.map((ex, i) => (
                                  <li key={i} className="text-sm text-slate-300 bg-slate-800 p-2 rounded flex justify-between">
                                      <span>{ex.name}</span>
                                      <span className="text-slate-500">{ex.sets}x{ex.reps}</span>
                                  </li>
                              ))}
                          </ul>
                      )}
                  </div>

                  <div className="flex gap-3 mt-4">
                      <Button variant="secondary" onClick={() => setIsCreating(false)} className="flex-1">Cancel</Button>
                      <Button onClick={savePlan} className="flex-1">Save Plan</Button>
                  </div>
              </div>
          </Card>
      ) : (
          <div className="grid gap-4">
              {plans.map(plan => (
                  <div key={plan.id} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === plan.id ? null : plan.id)}>
                          <div>
                              <h3 className="font-semibold text-white">{plan.name}</h3>
                              <p className="text-sm text-slate-500">{plan.weeklyGoal} days/week • {plan.exercises.length} Exercises</p>
                          </div>
                          {expandedId === plan.id ? <ChevronUp className="text-slate-500" /> : <ChevronDown className="text-slate-500" />}
                      </div>
                      
                      {expandedId === plan.id && (
                          <div className="px-4 pb-4 border-t border-slate-800 pt-4 bg-slate-900/50">
                              <p className="text-sm text-slate-400 mb-4">{plan.description}</p>
                              <div className="space-y-2">
                                  {plan.exercises.map((ex, i) => (
                                      <div key={i} className="flex justify-between text-sm py-1 border-b border-slate-800/50 last:border-0">
                                          <span className="text-slate-300">{ex.name}</span>
                                          <span className="font-mono text-neon-blue">{ex.sets} x {ex.reps}</span>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}
                  </div>
              ))}
          </div>
      )}
    </div>
  );
};

export default AdminWorkouts;