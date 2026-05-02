import React, { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, QrCode, ClipboardList, UserCheck } from 'lucide-react';
import { motion } from 'motion/react';
import QRScanner from '../../components/QRScanner';

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="flex flex-col gap-8 py-4 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight text-center">Doctor Portal</h1>
        <p className="text-gray-500 text-sm text-center">Access patient records securely via ID or QR.</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 space-y-8">
        <div className="flex justify-center">
          <div className="bg-blue-600 p-4 rounded-3xl shadow-lg shadow-blue-100">
            <ClipboardList className="w-10 h-10 text-white" />
          </div>
        </div>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">Patient ID / QR Data</label>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                required
                placeholder="Enter unique ID..."
                className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-12 pr-4 text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-600 shadow-sm transition-all"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2 group"
          >
            <UserCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
            View Patient Records
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-300 font-bold tracking-widest">OR</span></div>
        </div>

        <button 
          onClick={() => setShowScanner(true)}
          className="w-full bg-gray-50 p-6 rounded-3xl flex flex-col items-center gap-4 text-center border border-gray-100 border-dashed hover:bg-gray-100 transition-all active:scale-95"
        >
          <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
            <QrCode className="w-8 h-8 text-blue-600" />
          </div>
          <div className="space-y-1">
            <p className="font-bold text-gray-900 text-sm">Scan Patient QR</p>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Scan from patient's MedVault dashboard
            </p>
          </div>
          <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full">
            Open Camera
          </p>
        </button>
      </div>
      
      {showScanner && <QRScanner onClose={() => setShowScanner(false)} />}
      
      <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center gap-4">
        <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center shrink-0">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        </div>
        <p className="text-xs text-gray-500 font-medium">
          Secure end-to-end encrypted medical data access active. Access is only granted when the patient has enabled sharing.
        </p>
      </div>
    </div>
  );
}
