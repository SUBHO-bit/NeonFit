import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '../components/UI';
import { UserRole, Member, ADMIN_CREDENTIALS } from '../types';
import * as Store from '../services/store';

interface LoginProps {
  onLogin: (role: UserRole, member: Member | null) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const loginType = searchParams.get('type') || 'member'; // 'member' or 'admin'
  
  const [idOrEmail, setIdOrEmail] = useState('');
  const [passwordOrPhone, setPasswordOrPhone] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Reset fields when switching type
    setIdOrEmail('');
    setPasswordOrPhone('');
    setError('');
  }, [loginType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate API delay
    setTimeout(() => {
      if (loginType === 'admin') {
        if (idOrEmail === ADMIN_CREDENTIALS.email && passwordOrPhone === ADMIN_CREDENTIALS.password) {
          localStorage.setItem('session_role', UserRole.ADMIN);
          onLogin(UserRole.ADMIN, null);
          navigate('/admin/dashboard');
        } else {
          setError('Invalid admin credentials');
        }
      } else {
        const members = Store.getStoredMembers();
        const member = members.find(m => 
          (m.id === idOrEmail || m.phone === idOrEmail) && m.phone === passwordOrPhone
        );

        if (member) {
          if (member.status === 'Inactive') {
            setError('Membership is inactive. Contact Admin.');
          } else {
            localStorage.setItem('session_role', UserRole.MEMBER);
            localStorage.setItem('session_member_id', member.id);
            onLogin(UserRole.MEMBER, member);
            navigate('/member/dashboard');
          }
        } else {
          setError('Member ID or Phone mismatch');
        }
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="flex flex-col items-center justify-center pt-10 px-4">
      <Card className="w-full max-w-md p-8" title={loginType === 'admin' ? "Admin Access" : "Member Login"}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input 
            label={loginType === 'admin' ? "Email Address" : "Member ID"} 
            placeholder={loginType === 'admin' ? "dasram98081@gmail.com" : "e.g. GYM-1234"}
            value={idOrEmail}
            onChange={(e) => setIdOrEmail(e.target.value)}
            required
          />
          <Input 
            label={loginType === 'admin' ? "Password" : "Phone Number"} 
            type={loginType === 'admin' ? "password" : "tel"}
            placeholder={loginType === 'admin' ? "••••••" : "Registered Phone Number"}
            value={passwordOrPhone}
            onChange={(e) => setPasswordOrPhone(e.target.value)}
            required
          />
          
          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg text-center">{error}</div>}

          <Button type="submit" className="w-full" isLoading={isLoading}>
            {loginType === 'admin' ? "Access Dashboard" : "Login to Profile"}
          </Button>

          <div className="text-center">
            <button 
              type="button"
              className="text-sm text-slate-500 hover:text-neon-blue transition-colors underline"
              onClick={() => navigate(`/login?type=${loginType === 'admin' ? 'member' : 'admin'}`)}
            >
              Switch to {loginType === 'admin' ? 'Member' : 'Admin'} Login
            </button>
          </div>
        </form>
      </Card>
      {loginType === 'member' && (
        <p className="mt-8 text-slate-500">
          Don't have a Member ID? <span className="text-neon-blue cursor-pointer" onClick={() => navigate('/register')}>Register here</span>
        </p>
      )}
    </div>
  );
};

export default Login;