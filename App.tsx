import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { UserRole, Member, WorkoutPlan, ADMIN_CREDENTIALS } from './types';
import * as Store from './services/store';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MemberDashboard from './pages/member/MemberDashboard';
import MemberAttendance from './pages/member/MemberAttendance';
import MemberWorkout from './pages/member/MemberWorkout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMembers from './pages/admin/AdminMembers';
import AdminWorkouts from './pages/admin/AdminWorkouts';

// Icons
import { LayoutDashboard, Users, Dumbbell, CalendarCheck, User, LogOut } from 'lucide-react';

const AppContent: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.GUEST);
  const [currentMember, setCurrentMember] = useState<Member | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Load user from session if exists (simple mock)
  useEffect(() => {
    const sessionRole = localStorage.getItem('session_role');
    const sessionMemberId = localStorage.getItem('session_member_id');
    
    if (sessionRole === UserRole.ADMIN) {
      setRole(UserRole.ADMIN);
    } else if (sessionRole === UserRole.MEMBER && sessionMemberId) {
      const members = Store.getStoredMembers();
      const member = members.find(m => m.id === sessionMemberId);
      if (member) {
        setRole(UserRole.MEMBER);
        setCurrentMember(member);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('session_role');
    localStorage.removeItem('session_member_id');
    setRole(UserRole.GUEST);
    setCurrentMember(null);
    navigate('/');
  };

  const isAuth = role !== UserRole.GUEST;
  const showBottomNav = isAuth;

  // Navigation Items
  const memberNav = [
    { icon: LayoutDashboard, label: 'Dash', path: '/member/dashboard' },
    { icon: CalendarCheck, label: 'History', path: '/member/attendance' },
    { icon: Dumbbell, label: 'Plan', path: '/member/workout' },
  ];

  const adminNav = [
    { icon: LayoutDashboard, label: 'Dash', path: '/admin/dashboard' },
    { icon: Users, label: 'Members', path: '/admin/members' },
    { icon: Dumbbell, label: 'Plans', path: '/admin/workouts' },
  ];

  const currentNav = role === UserRole.ADMIN ? adminNav : memberNav;

  return (
    <div className="min-h-screen pb-20 md:pb-0 relative flex flex-col">
      {/* Sticky Top Bar */}
      <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-neon-blue to-neon-green flex items-center justify-center">
            <Dumbbell className="text-white" size={18} />
          </div>
          <span className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 hidden sm:block">NeonFit</span>
        </div>

        {isAuth && (
            <div className="flex items-center gap-3">
               <span className="text-sm text-slate-400 hidden sm:block">
                 {role === UserRole.ADMIN ? 'Administrator' : currentMember?.fullName}
               </span>
               <button onClick={handleLogout} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-red-400 transition-colors">
                  <LogOut size={20} />
               </button>
            </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6 fade-in">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={role === UserRole.GUEST ? <Home /> : <Navigate to={role === UserRole.ADMIN ? "/admin/dashboard" : "/member/dashboard"} />} />
          <Route path="/login" element={<Login onLogin={(r, m) => { setRole(r); setCurrentMember(m); }} />} />
          <Route path="/register" element={<Register />} />

          {/* Member Routes */}
          {role === UserRole.MEMBER && (
            <>
              <Route path="/member/dashboard" element={<MemberDashboard member={currentMember!} />} />
              <Route path="/member/attendance" element={<MemberAttendance member={currentMember!} />} />
              <Route path="/member/workout" element={<MemberWorkout member={currentMember!} />} />
            </>
          )}

          {/* Admin Routes */}
          {role === UserRole.ADMIN && (
            <>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/members" element={<AdminMembers />} />
              <Route path="/admin/workouts" element={<AdminWorkouts />} />
            </>
          )}

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>

      {/* Bottom Navigation (Mobile) */}
      {showBottomNav && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-950 border-t border-slate-800 pb-safe z-40">
           <div className="flex justify-around items-center h-16">
             {currentNav.map((item) => {
               const isActive = location.pathname === item.path;
               return (
                 <button 
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex flex-col items-center gap-1 w-full h-full justify-center ${isActive ? 'text-neon-blue' : 'text-slate-500'}`}
                 >
                   <item.icon size={22} className={isActive ? 'drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]' : ''} />
                   <span className="text-[10px] font-medium">{item.label}</span>
                 </button>
               )
             })}
           </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;