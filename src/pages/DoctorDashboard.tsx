import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, User, Stethoscope, QrCode, ArrowRight } from 'lucide-react';

const DoctorDashboard: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Doctor Profile */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 border-2 border-white shadow-inner">
          <Stethoscope className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Dr. {profile?.name}</h2>
          <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">{profile?.degree}</p>
        </div>
      </div>

      {/* Patient Search Section */}
      <div className="bg-blue-600 p-8 rounded-3xl shadow-xl space-y-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-2">Access Patient Records</h3>
          <p className="text-blue-100 text-sm opacity-80 mb-6">Enter the patient's unique Medical ID to view their history.</p>
          
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Enter Patient ID"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-blue-200 focus:outline-none focus:ring-2 focus:ring-white/30 backdrop-blur-md transition-all"
                required
              />
              <Search className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-200" />
            </div>
            
            <button
              type="submit"
              className="w-full py-4 bg-white text-blue-600 font-bold rounded-2xl shadow-lg hover:bg-blue-50 transition-all flex items-center justify-center group active:scale-[0.98]"
            >
              View Patient Records
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        {/* Abstract Background Design */}
        <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute -left-12 -top-12 w-48 h-48 bg-blue-400 opacity-20 rounded-full blur-3xl"></div>
      </div>

      {/* Quick Access Info */}
      <div className="grid grid-cols-1 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start space-x-4">
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-gray-900">Scan QR Code</h4>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              If you have the patient's phone, scan their MedVault QR for instant access.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
