import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { 
  User, 
  ArrowLeft, 
  ShieldAlert, 
  FileText, 
  Activity, 
  Calendar, 
  ExternalLink,
  MapPin,
  Droplet,
  ShieldCheck,
  CheckCircle2,
  XCircle
} from 'lucide-react';

interface PatientProfile {
  name: string;
  age: string;
  gender: string;
  bloodGroup: string;
  address: string;
  sharingEnabled: boolean;
  role: string;
}

interface MedicalRecord {
  id: string;
  type: 'prescription' | 'report';
  fileName: string;
  fileURL: string;
  createdAt: any;
}

const DoctorPatientView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        // 1. Fetch Patient Profile
        const docRef = doc(db, 'users', id);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
          setError('Patient not found');
          setLoading(false);
          return;
        }

        const data = docSnap.data() as PatientProfile;
        setPatient(data);

        // 2. If Sharing enabled, fetch records
        if (data.sharingEnabled) {
          const q = query(
            collection(db, 'records'),
            where('patientId', '==', id)
          );
          const querySnapshot = await getDocs(q);
          const recs = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as MedicalRecord[];

          // Sort in memory (descending by createdAt)
          recs.sort((a, b) => {
            const timeA = a.createdAt?.toMillis() || 0;
            const timeB = b.createdAt?.toMillis() || 0;
            return timeB - timeA;
          });

          setRecords(recs);
        }
      } catch (err) {
        console.error(err);
        setError('Error accessing patient data');
      } finally {
        setLoading(false);
      }
    };

    fetchPatientData();
  }, [id]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
        <p className="text-sm text-gray-500 font-medium">Authenticating Access...</p>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-gray-900">Access Denied</h2>
          <p className="text-gray-500 max-w-[240px]">{error || 'This user might not be a patient or does not exist.'}</p>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="px-8 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!patient.sharingEnabled) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <div className="w-20 h-20 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center">
          <ShieldAlert className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-gray-900">Privacy Restriction</h2>
          <p className="text-gray-500 max-w-[280px]">The patient has disabled sharing. Please ask them to toggle "Hospital Sharing" on their dashboard.</p>
        </div>
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-md"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      {/* Patient Profile Header */}
      <div className="flex items-center space-x-4">
        <button onClick={() => navigate('/doctor/dashboard')} className="p-2 -ml-2 text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Patient File</h1>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
            <div className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full uppercase tracking-tighter">
              <ShieldCheck className="w-3 h-3 mr-1" /> Access Verified
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest flex items-center">
              <Calendar className="w-3 h-3 mr-1" /> Age
            </p>
            <p className="text-sm font-bold text-gray-800">{patient.age} Yrs</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest flex items-center">
              <Droplet className="w-3 h-3 mr-1 text-red-500" /> Blood
            </p>
            <p className="text-sm font-bold text-gray-800">{patient.bloodGroup}</p>
          </div>
          <div className="col-span-2 space-y-1">
            <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest flex items-center">
              <MapPin className="w-3 h-3 mr-1" /> Address
            </p>
            <p className="text-sm text-gray-600 leading-relaxed">{patient.address}</p>
          </div>
        </div>
      </div>

      {/* Record List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900 px-1">Medical Records</h3>
        {records.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-3">
            <Activity className="w-10 h-10 mx-auto text-gray-200" />
            <p className="text-sm text-gray-400">No medical records uploaded yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((record) => (
              <div key={record.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between group hover:border-blue-200 transition-all">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    record.type === 'prescription' ? 'bg-blue-50 text-blue-600' : 'bg-green-50 text-green-600'
                  }`}>
                    {record.type === 'prescription' ? <FileText className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 capitalize">{record.type}</h3>
                    <p className="text-xs text-gray-400">{formatDate(record.createdAt)}</p>
                  </div>
                </div>
                
                <a 
                  href={record.fileURL} 
                  target="_blank" 
                  rel="no-referrer"
                  className="p-3 text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorPatientView;
