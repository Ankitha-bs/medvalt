import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { User, Mail, MapPin, Calendar, Droplets, Award } from 'lucide-react';

export default function Onboarding() {
  const { user, userData, refreshUserData } = useAuth();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Patient Fields
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [address, setAddress] = useState('');

  // Doctor Fields
  const [degree, setDegree] = useState('');

  useEffect(() => {
    if (userData?.onboarded) {
      navigate(userData.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    }
  }, [userData, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      const data: any = {
        name,
        address,
        onboarded: true,
      };

      if (userData?.role === 'patient') {
        data.age = parseInt(age);
        data.gender = gender;
        data.bloodGroup = bloodGroup;
      } else {
        data.degree = degree;
      }

      await updateDoc(doc(db, 'users', user.uid), data);
      await refreshUserData();
      navigate(userData?.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 py-4 animate-in fade-in transition-all">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Complete Profile</h1>
        <p className="text-gray-500 text-sm">Help us set up your workspace as a {userData?.role}.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-5">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" required value={name} onChange={e => setName(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-4 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600"
              placeholder="John Doe"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Address</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" required value={address} onChange={e => setAddress(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-4 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600"
              placeholder="123 Street Name, City"
            />
          </div>
        </div>

        {userData?.role === 'patient' ? (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Age</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input 
                    type="number" required value={age} onChange={e => setAge(e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-4 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600"
                    placeholder="25"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Blood Group</label>
                <div className="relative">
                  <Droplets className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select 
                    value={bloodGroup} onChange={e => setBloodGroup(e.target.value)}
                    className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-4 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600 appearance-none"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Gender</label>
              <div className="flex gap-4">
                {['male', 'female', 'other'].map(g => (
                  <label key={g} className={`flex-1 text-center py-2.5 rounded-xl border text-sm font-semibold capitalize cursor-pointer transition-all ${gender === g ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-gray-50 border-transparent text-gray-500'}`}>
                    <input type="radio" value={g} checked={gender === g} onChange={e => setGender(e.target.value)} className="hidden" />
                    {g}
                  </label>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Medical Degree / Specialization</label>
            <div className="relative">
              <Award className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" required value={degree} onChange={e => setDegree(e.target.value)}
                className="w-full bg-gray-50 border-none rounded-xl py-3 pl-10 pr-4 text-gray-900 shadow-sm focus:ring-2 focus:ring-blue-600"
                placeholder="MBBS, MD Cardiology"
              />
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 mt-4"
        >
          {loading ? 'Saving...' : 'Finish Setup'}
        </button>
      </form>
    </div>
  );
}
