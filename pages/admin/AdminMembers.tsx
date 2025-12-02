import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Badge } from '../../components/UI';
import * as Store from '../../services/store';
import { Member, WorkoutPlan } from '../../types';
import { Search, Trash2, Edit, Plus, Upload, X } from 'lucide-react';

const AdminMembers: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const loadData = () => {
      const m = Store.getStoredMembers();
      setMembers(m);
      setFilteredMembers(m);
      setPlans(Store.getStoredWorkouts());
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const lower = searchTerm.toLowerCase();
    setFilteredMembers(members.filter(m => 
        m.fullName.toLowerCase().includes(lower) || 
        m.id.toLowerCase().includes(lower) ||
        m.phone.includes(searchTerm)
    ));
  }, [searchTerm, members]);

  const handleDelete = (id: string) => {
      if(window.confirm('Are you sure you want to delete this member?')) {
          Store.deleteMember(id);
          loadData();
      }
  };

  const handleEdit = (m: Member) => {
      setEditingMember(m);
      setPhotoPreview(m.photoUrl || null);
      setIsModalOpen(true);
  };

  const handleAddNew = () => {
      setEditingMember(null);
      setPhotoPreview(null);
      setIsModalOpen(true);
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

  const handleRemovePhoto = () => {
      setPhotoPreview(null);
  };

  const handleSaveMember = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      
      const newMember: Member = {
          id: editingMember ? editingMember.id : Store.generateMemberId(),
          fullName: formData.get('fullName') as string,
          phone: formData.get('phone') as string,
          age: parseInt(formData.get('age') as string),
          gender: formData.get('gender') as any,
          validityMonths: parseInt(formData.get('validityMonths') as string),
          workoutPlanId: formData.get('workoutPlanId') as string,
          status: formData.get('status') as any,
          startDate: editingMember ? editingMember.startDate : new Date().toISOString(),
          photoUrl: photoPreview || undefined
      };

      Store.saveMember(newMember);
      setIsModalOpen(false);
      loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-white">Manage Members</h1>
        <Button onClick={handleAddNew} icon={Plus}>Add Member</Button>
      </div>

      <Card className="p-4">
        <div className="relative">
            <Search className="absolute left-3 top-3 text-slate-500" size={20} />
            <Input 
                placeholder="Search by name, ID or phone..." 
                className="pl-10" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
      </Card>

      <div className="grid gap-4">
        {filteredMembers.map(member => (
            <div key={member.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-700">
                        {member.photoUrl ? (
                            <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" />
                        ) : (
                            <span className="text-lg font-bold text-slate-400">{member.fullName.charAt(0)}</span>
                        )}
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{member.fullName}</h3>
                        <p className="text-sm text-slate-500">ID: {member.id} • {member.phone}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <Badge color={member.status === 'Active' ? 'green' : 'red'}>{member.status}</Badge>
                    <div className="flex gap-2">
                        <Button variant="secondary" className="p-2 h-10 w-10" onClick={() => handleEdit(member)}><Edit size={16} /></Button>
                        <Button variant="danger" className="p-2 h-10 w-10" onClick={() => handleDelete(member.id)}><Trash2 size={16} /></Button>
                    </div>
                </div>
            </div>
        ))}
        {filteredMembers.length === 0 && <p className="text-center text-slate-500 py-10">No members found.</p>}
      </div>

      {/* Edit/Add Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto" title={editingMember ? "Edit Member" : "Add New Member"}>
                <form onSubmit={handleSaveMember} className="space-y-4">
                    
                    {/* Photo Upload in Modal */}
                    <div className="flex justify-center mb-2">
                        <div className="relative group cursor-pointer w-24 h-24">
                            <div className="w-full h-full rounded-full overflow-hidden border-2 border-slate-700 bg-slate-800 flex items-center justify-center">
                                {photoPreview ? (
                                <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                <Upload className="text-slate-500" size={28} />
                                )}
                            </div>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handlePhotoChange} 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            {photoPreview && (
                                <button 
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 z-10"
                                >
                                    <X size={12} />
                                </button>
                            )}
                            {!photoPreview && <div className="absolute bottom-0 right-0 bg-neon-blue text-white p-1 rounded-full pointer-events-none"><Upload size={12}/></div>}
                        </div>
                    </div>

                    <Input label="Full Name" name="fullName" defaultValue={editingMember?.fullName} required />
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Phone" name="phone" defaultValue={editingMember?.phone} required />
                        <Input label="Age" name="age" type="number" defaultValue={editingMember?.age} required />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm text-slate-400">Gender</label>
                            <select name="gender" defaultValue={editingMember?.gender || 'Male'} className="bg-slate-800 border-slate-700 rounded-xl p-3 text-white outline-none focus:border-neon-blue">
                                <option>Male</option><option>Female</option><option>Other</option>
                            </select>
                        </div>
                         <div className="flex flex-col gap-1">
                            <label className="text-sm text-slate-400">Status</label>
                            <select name="status" defaultValue={editingMember?.status || 'Active'} className="bg-slate-800 border-slate-700 rounded-xl p-3 text-white outline-none focus:border-neon-blue">
                                <option>Active</option><option>Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1">
                            <label className="text-sm text-slate-400">Assigned Plan</label>
                            <select name="workoutPlanId" defaultValue={editingMember?.workoutPlanId || (plans[0]?.id || '')} className="bg-slate-800 border-slate-700 rounded-xl p-3 text-white outline-none focus:border-neon-blue">
                                {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                    </div>
                     <div className="flex flex-col gap-1">
                            <label className="text-sm text-slate-400">Validity (Months)</label>
                            <select name="validityMonths" defaultValue={editingMember?.validityMonths || 1} className="bg-slate-800 border-slate-700 rounded-xl p-3 text-white outline-none focus:border-neon-blue">
                                <option value="1">1 Month</option>
                                <option value="3">3 Months</option>
                                <option value="6">6 Months</option>
                                <option value="12">1 Year</option>
                            </select>
                    </div>

                    <div className="flex gap-3 mt-6">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="flex-1">Cancel</Button>
                        <Button type="submit" className="flex-1">Save Member</Button>
                    </div>
                </form>
            </Card>
        </div>
      )}
    </div>
  );
};

export default AdminMembers;