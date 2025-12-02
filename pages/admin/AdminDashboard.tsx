import React, { useState, useEffect } from 'react';
import { Card, Button } from '../../components/UI';
import * as Store from '../../services/store';
import { Member, AttendanceRecord } from '../../types';
import { Users, UserPlus, CheckCircle, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    todayAttendance: 0
  });
  const [recentActivity, setRecentActivity] = useState<{name: string, time: string}[]>([]);
  const [graphData, setGraphData] = useState<any[]>([]);

  useEffect(() => {
    const members = Store.getStoredMembers();
    const attendance = Store.getAttendance();
    const today = new Date().toISOString().split('T')[0];

    const todayCount = attendance.filter(r => r.date === today).length;

    setStats({
      totalMembers: members.length,
      activeMembers: members.filter(m => m.status === 'Active').length,
      todayAttendance: todayCount
    });

    // Recent 5 check-ins
    const recent = attendance
        .sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5)
        .map(r => {
            const m = members.find(mem => mem.id === r.memberId);
            return {
                name: m ? m.fullName : 'Unknown ID',
                time: new Date(r.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            };
        });
    setRecentActivity(recent);

    // Mock graph data (Last 7 days)
    const last7Days = Array.from({length: 7}, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        const dateStr = d.toISOString().split('T')[0];
        return {
            name: d.toLocaleDateString(undefined, {weekday: 'short'}),
            count: attendance.filter(r => r.date === dateStr).length
        };
    });
    setGraphData(last7Days);

  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-slate-900 to-slate-900/50 border-slate-800">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-neon-blue/20 rounded-xl text-neon-blue">
                 <Users size={24} />
              </div>
              <div>
                 <p className="text-slate-400 text-sm">Total Members</p>
                 <p className="text-2xl font-bold text-white">{stats.totalMembers}</p>
              </div>
           </div>
        </Card>
        <Card>
           <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/20 rounded-xl text-green-500">
                 <CheckCircle size={24} />
              </div>
              <div>
                 <p className="text-slate-400 text-sm">Checked In Today</p>
                 <p className="text-2xl font-bold text-white">{stats.todayAttendance}</p>
              </div>
           </div>
        </Card>
        <Card>
           <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-500/20 rounded-xl text-orange-500">
                 <TrendingUp size={24} />
              </div>
              <div>
                 <p className="text-slate-400 text-sm">Active Memberships</p>
                 <p className="text-2xl font-bold text-white">{stats.activeMembers}</p>
              </div>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
          <Card className="lg:col-span-2 min-h-[300px]" title="Weekly Attendance">
             <ResponsiveContainer width="100%" height={250}>
                <BarChart data={graphData}>
                   <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                   <YAxis stroke="#475569" fontSize={12} tickLine={false} axisLine={false} />
                   <Tooltip 
                      contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px'}}
                      itemStyle={{color: '#fff'}}
                      cursor={{fill: '#1e293b'}}
                   />
                   <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
             </ResponsiveContainer>
          </Card>

          {/* Recent Activity */}
          <Card title="Live Check-ins">
              <div className="space-y-4">
                 {recentActivity.length === 0 ? <p className="text-slate-500 text-sm">No check-ins today.</p> : recentActivity.map((act, i) => (
                    <div key={i} className="flex justify-between items-center text-sm pb-2 border-b border-slate-800 last:border-0">
                       <span className="text-slate-200">{act.name}</span>
                       <span className="text-slate-500 font-mono">{act.time}</span>
                    </div>
                 ))}
              </div>
              <Button variant="secondary" className="w-full mt-4 text-xs h-9" onClick={() => navigate('/admin/members')}>Manage Members</Button>
          </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;