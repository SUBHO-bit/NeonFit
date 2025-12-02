import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/UI';
import { User, ShieldCheck, ArrowRight } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-10">
      <div className="space-y-4 animate-fade-in-up">
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500">
          Track Progress.<br />
          <span className="text-neon-blue">Stay Consistent.</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-md mx-auto">
          The ultimate gym companion. Manage your workouts, track attendance, and achieve your fitness goals with NeonFit.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm sm:max-w-md">
        <Button 
            className="w-full h-14 text-lg" 
            onClick={() => navigate('/login?type=member')}
            icon={User}
        >
          Member Login
        </Button>
        <Button 
            variant="secondary" 
            className="w-full h-14 text-lg"
            onClick={() => navigate('/login?type=admin')}
            icon={ShieldCheck}
        >
          Admin Portal
        </Button>
      </div>

      <div className="pt-8">
        <p className="text-slate-500 mb-4">New here?</p>
        <Button variant="ghost" className="text-neon-green hover:text-neon-green/80 hover:bg-neon-green/10" onClick={() => navigate('/register')}>
           Register as a New Member <ArrowRight size={16} className="ml-1" />
        </Button>
      </div>
      
      {/* Decorative Blur */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-neon-blue/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
    </div>
  );
};

export default Home;