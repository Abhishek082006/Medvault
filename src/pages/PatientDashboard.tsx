import React from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { doc, updateDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../lib/firebase';
import { 
  Upload, 
  Clock, 
  Share2, 
  User, 
  MapPin, 
  Droplet, 
  Calendar,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const PatientDashboard: React.FC = () => {
  const { profile, user, refreshProfile } = useAuth();

  const toggleSharing = async () => {
    if (!user) return;
    try {
      const docRef = doc(db, 'users', user.uid);
      await updateDoc(docRef, {
        sharingEnabled: !profile?.sharingEnabled
      });
      await refreshProfile();
    } catch (err) {
      console.error(err);
      alert('Failed to update sharing settings');
    }
  };

  if (!profile) return null;

  return (
    <div className="space-y-6 pb-24">
      {/* Profile Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
          <User className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{profile.name}</h2>
          <p className="text-sm text-gray-500 capitalize">{profile.role}</p>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-1">
          <div className="flex items-center text-gray-500 text-xs">
            <Calendar className="w-3 h-3 mr-1" /> Age
          </div>
          <p className="font-bold text-gray-800">{profile.age} Years</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-1">
          <div className="flex items-center text-gray-500 text-xs">
            <Droplet className="w-3 h-3 mr-1" /> Blood
          </div>
          <p className="font-bold text-gray-800">{profile.bloodGroup}</p>
        </div>
      </div>

      {/* QR Code Section */}
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">Medical Access ID</h3>
        <div className="p-4 bg-white border-4 border-gray-50 rounded-2xl">
          <QRCodeSVG 
            value={`${window.location.origin}/doctor/patient/${user?.uid}`} 
            size={180}
            level="H"
          />
        </div>
        <p className="mt-6 text-xs text-center text-gray-400 max-w-[200px]">
          Doctors scan this QR to instantly view your medical history.
        </p>
      </div>

      {/* Privacy Toggle */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${profile.sharingEnabled ? 'bg-green-50' : 'bg-red-50'}`}>
            <Share2 className={`w-5 h-5 ${profile.sharingEnabled ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">Hospital Sharing</p>
            <p className="text-xs text-gray-500">{profile.sharingEnabled ? 'Access Granted' : 'Access Denied'}</p>
          </div>
        </div>
        <button
          onClick={toggleSharing}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ring-2 ring-offset-2 ${
            profile.sharingEnabled ? 'bg-blue-600 ring-blue-500' : 'bg-gray-200 ring-gray-100'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              profile.sharingEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Link 
          to="/patient/upload" 
          className="flex flex-col items-center justify-center p-6 bg-blue-600 text-white rounded-2xl shadow-md hover:bg-blue-700 transition-all active:scale-[0.98]"
        >
          <Upload className="w-8 h-8 mb-2" />
          <span className="font-bold">Upload Record</span>
        </Link>
        <Link 
          to="/patient/timeline" 
          className="flex flex-col items-center justify-center p-6 bg-white text-blue-600 rounded-2xl border-2 border-blue-600 shadow-sm hover:bg-blue-50 transition-all active:scale-[0.98]"
        >
          <Clock className="w-8 h-8 mb-2" />
          <span className="font-bold">View Timeline</span>
        </Link>
      </div>
    </div>
  );
};

export default PatientDashboard;
