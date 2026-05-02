import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  Bell, 
  Trash2, 
  Plus, 
  ChevronLeft, 
  Pill, 
  Stethoscope, 
  Clock, 
  Calendar,
  CheckCircle2,
  Circle,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Reminder {
  id: string;
  title: string;
  time: string;
  type: 'medication' | 'appointment' | 'routine';
  completed: boolean;
}

export default function Reminders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('');
  const [newType, setNewType] = useState<'medication' | 'appointment' | 'routine'>('medication');

  const fetchReminders = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'reminders'),
        where('userId', '==', user.uid),
        orderBy('time', 'asc')
      );
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Reminder[];
      setReminders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle || !newTime) return;

    try {
      await addDoc(collection(db, 'reminders'), {
        userId: user.uid,
        title: newTitle,
        time: newTime,
        type: newType,
        completed: false,
        createdAt: serverTimestamp()
      });
      setNewTitle('');
      setNewTime('');
      setShowAdd(false);
      fetchReminders();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComplete = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'reminders', id), { completed: !currentStatus });
      setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !currentStatus } : r));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reminders', id));
      setReminders(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'medication': return <Pill className="w-5 h-5" />;
      case 'appointment': return <Stethoscope className="w-5 h-5" />;
      default: return <Activity className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'medication': return 'bg-blue-50 text-blue-600';
      case 'appointment': return 'bg-purple-50 text-purple-600';
      default: return 'bg-orange-50 text-orange-600';
    }
  };

  return (
    <div className="flex flex-col gap-6 py-2 pb-24 animate-in fade-in transition-all">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">Health Reminders</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-white rounded-3xl animate-pulse border border-gray-100" />)}
        </div>
      ) : (
        <div className="space-y-4">
          {reminders.length > 0 ? reminders.map((r) => (
            <div key={r.id} className={`bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between transition-all ${r.completed ? 'opacity-60' : ''}`}>
              <div className="flex items-center gap-4">
                <button onClick={() => toggleComplete(r.id, r.completed)} className={`transition-colors ${r.completed ? 'text-green-500' : 'text-gray-300'}`}>
                  {r.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
                </button>
                <div className={`p-2.5 rounded-2xl ${getTypeColor(r.type)}`}>
                  {getTypeIcon(r.type)}
                </div>
                <div>
                  <h3 className={`font-bold text-gray-900 text-sm ${r.completed ? 'line-through' : ''}`}>{r.title}</h3>
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                    <Clock className="w-3 h-3" />
                    <span>{r.time}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => handleDelete(r.id)}
                className="p-2 text-gray-300 hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          )) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-100 space-y-4">
              <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                <Bell className="w-8 h-8 text-gray-200" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">No active reminders</h3>
                <p className="text-xs text-gray-400 font-medium">Add medications or follow-ups here.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Button */}
      <button 
        onClick={() => setShowAdd(true)}
        className="fixed bottom-24 right-6 bg-blue-600 p-4 rounded-3xl shadow-xl shadow-blue-200 text-white flex items-center gap-3 active:scale-95 transition-all"
      >
        <Plus className="w-6 h-6" />
        <span className="font-bold">Add New</span>
      </button>

      {/* Add Modal */}
      <AnimatePresence>
        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-[40px] p-8 shadow-2xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">New Reminder</h2>
                <button onClick={() => setShowAdd(false)} className="p-2 bg-gray-50 text-gray-400 rounded-xl">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">What's it for?</label>
                  <input 
                    type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-2xl py-4 px-4 text-sm font-medium focus:ring-2 focus:ring-blue-600"
                    placeholder="e.g., Vitamin C (1 pill)"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">At what time?</label>
                    <input 
                      type="time" required value={newTime} onChange={e => setNewTime(e.target.value)}
                      className="w-full bg-gray-50 border-none rounded-2xl py-4 px-4 text-sm font-medium focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">Category</label>
                    <select 
                      value={newType} onChange={e => setNewType(e.target.value as any)}
                      className="w-full bg-gray-50 border-none rounded-2xl py-4 px-4 text-sm font-medium focus:ring-2 focus:ring-blue-600 appearance-none"
                    >
                      <option value="medication">Medicine</option>
                      <option value="appointment">Checkup</option>
                      <option value="routine">Routine</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 mt-4 active:scale-95 transition-all">
                  Create Reminder
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
