import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  FileText, 
  Upload, 
  X, 
  CheckCircle2, 
  ChevronLeft,
  FileSearch
} from 'lucide-react';

export default function PatientUpload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;
    setLoading(true);

    try {
      const storageRef = ref(storage, `records/${user.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);

      await addDoc(collection(db, 'records'), {
        patientId: user.uid,
        fileURL: url,
        fileName: file.name,
        type,
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 py-2 animate-in slide-in-from-right-4 duration-300">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Upload Record</h1>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex-grow">
        <form onSubmit={handleUpload} className="space-y-6">
          {/* File Picker */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">Medical Document</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer ${file ? 'border-blue-600 bg-blue-50' : 'border-gray-100 bg-gray-50'}`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="application/pdf,image/*"
              />
              {file ? (
                <>
                  <div className="bg-blue-600 p-3 rounded-2xl text-white">
                    <FileText className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-blue-600 text-sm truncate max-w-[200px]">{file.name}</p>
                    <p className="text-xs text-blue-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="bg-gray-100 p-3 rounded-2xl text-gray-400">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-gray-700 text-sm">Select File</p>
                    <p className="text-xs text-gray-400">PDF or Image (Max 10MB)</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Type Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-1">Record Type</label>
            <div className="flex bg-gray-50 p-1 rounded-xl">
              <button 
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${type === 'prescription' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                onClick={() => setType('prescription')}
              >
                <FileText className="w-4 h-4" />
                <span className="font-bold text-xs uppercase">Prescription</span>
              </button>
              <button 
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${type === 'report' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'}`}
                onClick={() => setType('report')}
              >
                <FileSearch className="w-4 h-4" />
                <span className="font-bold text-xs uppercase">Lab Report</span>
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={!file || loading || success}
            className={`w-full font-bold py-4 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 ${success ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 shadow-blue-100'}`}
          >
            {loading ? (
              'Uploading...'
            ) : success ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Success!
              </>
            ) : (
              'Save to Vault'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
