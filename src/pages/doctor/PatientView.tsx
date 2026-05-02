import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { 
  ChevronLeft, 
  User, 
  MapPin, 
  Droplets, 
  Calendar,
  FileText,
  ExternalLink,
  ShieldOff,
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { motion } from 'motion/react';

interface PatientData {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  address: string;
  sharingEnabled: boolean;
}

interface Record {
  id: string;
  type: 'prescription' | 'report';
  fileURL: string;
  fileName: string;
  createdAt: any;
}

export default function PatientView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientData | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      try {
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setError('Patient not found');
          return;
        }

        const data = docSnap.data() as PatientData;
        
        if (!data.sharingEnabled) {
          setError('Patient has not shared data');
          setPatient(data); // Still show user exists but sharing is off
          return;
        }

        setPatient(data);

        // Fetch records if sharing is ON
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const recordsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Record[];
        setRecords(recordsData);
      } catch (err) {
        console.error(err);
        setError('Unauthorized or missing data');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-screen italic text-gray-400">Consulting Vault...</div>;

  return (
    <div className="flex flex-col gap-6 py-2 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/doctor/dashboard')} className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Patient File</h1>
      </div>

      {error ? (
        <div className="bg-white p-10 rounded-3xl border border-gray-100 flex flex-col items-center text-center gap-6 shadow-sm">
          <div className="p-5 bg-red-50 rounded-full text-red-600">
            <ShieldOff className="w-12 h-12" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
            <p className="text-sm text-gray-500 font-medium">{error}</p>
          </div>
          <button 
            onClick={() => navigate('/doctor/dashboard')}
            className="bg-gray-100 px-8 py-3 rounded-2xl font-bold text-gray-600 hover:bg-gray-200 transition-all text-sm"
          >
            Go Back
          </button>
        </div>
      ) : (
        <>
          {/* Patient Header */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center">
                <User className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-gray-900 tracking-tight">{patient?.name}</h2>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50/50 px-2.5 py-1 rounded-full mt-1 w-fit">
                  <Stethoscope className="w-3 h-3" />
                  Active Profile
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-2xl">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Blood Group</p>
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-red-500" />
                  <span className="font-bold text-gray-800">{patient?.bloodGroup}</span>
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-2xl">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Age / Gender</p>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <span className="font-bold text-gray-800">{patient?.age}y / {patient?.gender}</span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-50 pt-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                <p className="text-xs text-gray-500 font-medium leading-relaxed">{patient?.address}</p>
              </div>
            </div>
          </div>

          {/* Records Timeline */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest px-1">Medical Record History</h3>
            {records.length > 0 ? (
              records.map((record) => (
                <div key={record.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-blue-200 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 capitalize">{record.type}</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        {record.createdAt?.toDate().toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <a 
                    href={record.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                </div>
              ))
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-dashed border-gray-100 text-center space-y-4">
                <AlertCircle className="w-10 h-10 text-gray-200 mx-auto" />
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">No medical records on file</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
