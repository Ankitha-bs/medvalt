import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { useAuth } from '../../context/AuthContext';
import { 
  Upload, 
  History, 
  Share2, 
  ChevronRight, 
  QrCode, 
  User as UserIcon,
  Shield,
  ShieldOff,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export default function PatientDashboard() {
  const { user, userData, refreshUserData } = useAuth();
  const navigate = useNavigate();
  const [showQR, setShowQR] = useState(false);

  const toggleSharing = async () => {
    if (!user || !userData) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        sharingEnabled: !userData.sharingEnabled
      });
      await refreshUserData();
    } catch (err) {
      console.error(err);
    }
  };

  const doctorUrl = `${window.location.origin}/doctor/patient/${user?.uid}`;

  return (
    <div className="flex flex-col gap-6 py-2 pb-10">
      {/* Profile Summary */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
          <UserIcon className="w-8 h-8 text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{userData?.name}</h2>
          <p className="text-sm text-gray-500 font-medium">
            {userData?.bloodGroup} • {userData?.age} years • {userData?.gender}
          </p>
        </div>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => navigate('/patient/upload')}
          className="bg-blue-600 p-5 rounded-3xl shadow-lg shadow-blue-100 text-white flex flex-col items-center gap-3 active:scale-95 transition-transform"
        >
          <div className="bg-white/20 p-3 rounded-2xl">
            <Upload className="w-6 h-6" />
          </div>
          <span className="font-bold text-sm">Upload Record</span>
        </button>
        <button 
          onClick={() => navigate('/patient/timeline')}
          className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 active:scale-95 transition-transform"
        >
          <div className="bg-blue-50 p-3 rounded-2xl">
            <History className="w-6 h-6 text-blue-600" />
          </div>
          <span className="font-bold text-sm text-gray-800">Timeline</span>
        </button>
        <button 
          onClick={() => navigate('/patient/reminders')}
          className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 active:scale-95 transition-transform"
        >
          <div className="bg-purple-50 p-3 rounded-2xl">
            <Bell className="w-6 h-6 text-purple-600" />
          </div>
          <span className="font-bold text-sm text-gray-800">Reminders</span>
        </button>
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center gap-3 opacity-50 cursor-not-allowed">
          <div className="bg-gray-50 p-3 rounded-2xl">
            <Shield className="w-6 h-6 text-gray-400" />
          </div>
          <span className="font-bold text-sm text-gray-400">Insure (Soon)</span>
        </div>
      </div>

      {/* Sharing Control */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${userData?.sharingEnabled ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              {userData?.sharingEnabled ? <Shield className="w-5 h-5" /> : <ShieldOff className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Health Data Sharing</h3>
              <p className="text-xs text-gray-500 font-medium">Control doctor access via QR</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={userData?.sharingEnabled} onChange={toggleSharing} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
        
        {userData?.sharingEnabled && (
          <button 
            onClick={() => setShowQR(!showQR)}
            className="w-full flex items-center justify-between bg-gray-50 p-4 rounded-2xl group hover:bg-gray-100 transition-colors"
          >
            <div className="flex items-center gap-3">
              <QrCode className="w-5 h-5 text-gray-400" />
              <span className="font-semibold text-sm text-gray-700">Display Share QR Code</span>
            </div>
            <ChevronRight className={`w-5 h-5 text-gray-300 transition-transform ${showQR ? 'rotate-90' : ''}`} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showQR && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white p-8 rounded-3xl border border-gray-100 flex flex-col items-center gap-6 shadow-sm">
              <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <QRCodeCanvas 
                  value={doctorUrl} 
                  size={200}
                  level="H"
                  includeMargin
                />
              </div>
              <div className="text-center space-y-1">
                <p className="font-bold text-gray-900">Patient QR ID</p>
                <p className="text-xs text-gray-400 font-medium break-all px-4">{user?.uid}</p>
                <p className="text-xs text-blue-600 font-semibold pt-2">Scan with Doctor App</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
        <Share2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-800 font-medium leading-relaxed">
          When sharing is ON, doctors can scan your QR code to view your prescriptions and reports instantly.
        </p>
      </div>
    </div>
  );
}
