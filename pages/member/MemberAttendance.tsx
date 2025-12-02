import React, { useState, useEffect } from 'react';
import { Member, AttendanceRecord } from '../../types';
import * as Store from '../../services/store';
import { Card, Badge } from '../../components/UI';
import { CalendarCheck } from 'lucide-react';

const MemberAttendance: React.FC<{ member: Member }> = ({ member }) => {
  const [history, setHistory] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const all = Store.getAttendance();
    const mine = all.filter(r => r.memberId === member.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setHistory(mine);
  }, [member.id]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white mb-4">Attendance History</h2>

      {history.length === 0 ? (
          <div className="text-center text-slate-500 py-10">No attendance records found.</div>
      ) : (
          <div className="grid gap-3">
             {history.map((record) => {
                 const date = new Date(record.timestamp);
                 return (
                     <div key={record.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
                         <div className="flex items-center gap-4">
                             <div className="bg-green-500/10 p-2 rounded-lg">
                                 <CalendarCheck className="text-green-500" size={20} />
                             </div>
                             <div>
                                 <p className="font-medium text-slate-200">{date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                 <p className="text-xs text-slate-500">{date.toLocaleTimeString()}</p>
                             </div>
                         </div>
                         <Badge color="green">Present</Badge>
                     </div>
                 )
             })}
          </div>
      )}
    </div>
  );
};

export default MemberAttendance;