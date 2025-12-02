import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '../components/UI';
import * as Store from '../services/store';
import { Member, WorkoutPlan } from '../types';
import { ArrowLeft, CheckCircle, Upload } from 'lucide-react';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [generatedId, setGeneratedId] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    age: '',
    gender: 'Male',
    workoutPlanId: '',
    validityMonths: '1'
  });

  useEffect(() => {
    setPlans(Store.getStoredWorkouts());
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = Store.generateMemberId();
    
    const newMember: Member = {
      id: newId,
      fullName: formData.fullName,
      phone: formData.phone,
      age: parseInt(formData.age),
      gender: formData.gender as any,
      startDate: new Date().toISOString(),
      validityMonths: parseInt(formData.validityMonths),
      workoutPlanId: formData.workoutPlanId || plans[0]?.id || '',
      status: 'Active',
      photoUrl: photoPreview || `https://picsum.photos/seed/${newId}/200/200`
    };

    Store.saveMember(newMember);
    setGeneratedId(newId);
    setIsSuccess(true);
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center pt-10 px-4 text-center">
        <div className="w-20 h-20 bg-neon-green/20 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="text-neon-green" size={40} />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Registration Successful!</h2>
        <p className="text-slate-400 mb-6">Welcome to the gym, {formData.fullName}.</p>
        
        <Card className="w-full max-w-sm mb-8 bg-slate-800/50">
          <p className="text-sm text-slate-500 uppercase tracking-wider mb-2">Your Member ID</p>
          <p className="text-3xl font-mono font-bold text-neon-blue tracking-widest">{generatedId}</p>
          <p className="text-xs text-slate-500 mt-2">Please save this ID to login.</p>
        </Card>

        <Button onClick={() => navigate('/login?type=member')} className="w-full max-w-sm">
          Proceed to Login
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <Button variant="ghost" onClick={() => navigate('/')} className="mb-4 pl-0">
        <ArrowLeft size={20} className="mr-2" /> Back
      </Button>
      
      <Card title="New Member Registration" className="max-w-xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Photo Upload Section */}
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="relative group cursor-pointer w-28 h-28 mb-3">
              <div className="w-full h-full rounded-full overflow-hidden border-2 border-slate-700 bg-slate-800 flex items-center justify-center">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile Preview" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="text-slate-500" size={32} />
                )}
              </div>
              <input 
                type="file" 
                accept="image/*" 
                onChange={handlePhotoChange} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="absolute bottom-0 right-0 bg-neon-blue text-white p-1.5 rounded-full shadow-lg pointer-events-none">
                 <Upload size={14} />
              </div>
            </div>
            <p className="text-sm text-slate-400">Tap to upload profile photo</p>
          </div>

          <Input 
            label="Full Name" 
            name="fullName" 
            value={formData.fullName} 
            onChange={handleChange} 
            required 
            placeholder="John Doe"
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Phone" 
              name="phone" 
              type="tel"
              value={formData.phone} 
              onChange={handleChange} 
              required 
              placeholder="555-0123"
            />
             <Input 
              label="Age" 
              name="age" 
              type="number"
              value={formData.age} 
              onChange={handleChange} 
              required 
              placeholder="25"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-400 ml-1">Gender</label>
                <select 
                  name="gender" 
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-neon-blue"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
             </div>
             <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-400 ml-1">Membership Duration</label>
                <select 
                  name="validityMonths" 
                  value={formData.validityMonths}
                  onChange={handleChange}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-neon-blue"
                >
                  <option value="1">1 Month</option>
                  <option value="3">3 Months</option>
                  <option value="6">6 Months</option>
                  <option value="12">1 Year</option>
                </select>
             </div>
          </div>

          <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-400 ml-1">Assigned Workout Plan</label>
              <select 
                name="workoutPlanId" 
                value={formData.workoutPlanId}
                onChange={handleChange}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 outline-none focus:border-neon-blue"
              >
                <option value="" disabled>Select a plan...</option>
                {plans.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.weeklyGoal} days/wk)</option>
                ))}
              </select>
           </div>

           <Button type="submit" className="w-full mt-4">Complete Registration</Button>
        </form>
      </Card>
    </div>
  );
};

export default Register;