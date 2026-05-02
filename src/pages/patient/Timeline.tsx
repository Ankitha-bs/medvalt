import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { 
  History, 
  ChevronLeft, 
  FileText, 
  ExternalLink,
  Calendar,
  AlertCircle
} from 'lucide-react';

interface Record {
  id: string;
  type: 'prescription' | 'report';
  fileURL: string;
  fileName: string;
  createdAt: any;
}

export default function PatientTimeline() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecords() {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Record[];
        setRecords(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchRecords();
  }, [user]);

  return (
    <div className="flex flex-col gap-6 py-2 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/patient/dashboard')} className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Medical Timeline</h1>
      </div>

      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white h-24 rounded-3xl animate-pulse border border-gray-100" />
          ))
        ) : records.length > 0 ? (
          records.map((record) => (
            <div key={record.id} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between group hover:border-blue-200 transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 capitalize">{record.type}</h3>
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                    <Calendar className="w-3 h-3" />
                    <span>
                      {record.createdAt?.toDate().toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              </div>
              <a 
                href={record.fileURL} 
                target="_blank" 
                rel="noreferrer"
                className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-all"
              >
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="bg-gray-50 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-gray-300" />
            </div>
            <h3 className="text-gray-900 font-bold">No records found</h3>
            <p className="text-xs text-gray-500 font-medium max-w-[200px] mx-auto mt-1">
              Start by uploading your first prescription or lab report.
            </p>
            <button 
              onClick={() => navigate('/patient/upload')}
              className="mt-6 text-blue-600 font-bold text-sm bg-blue-50 px-6 py-2.5 rounded-full"
            >
              Upload Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
