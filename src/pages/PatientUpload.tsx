import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { Upload, FileText, CheckCircle, ArrowLeft, Loader2, X } from 'lucide-react';

const PatientUpload: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !user) return;

    setLoading(true);
    try {
      // 1. Upload to Storage
      const storagePath = `records/${user.uid}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(storageRef);

      // 2. Save Metadata to Firestore
      try {
        await addDoc(collection(db, 'records'), {
          patientId: user.uid,
          fileURL,
          fileName: file.name,
          type,
          createdAt: serverTimestamp()
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'records');
      }

      setSuccess(true);
      setTimeout(() => navigate('/patient/timeline'), 2000);
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 pb-20">
      <div className="flex items-center space-x-2">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-500 hover:text-gray-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">Upload Record</h1>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        {!success ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Dropzone */}
            <div className={`relative border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-all ${
              file ? 'border-blue-500 bg-blue-50' : 'border-gray-200 bg-gray-50'
            }`}>
              {file ? (
                <div className="flex flex-col items-center">
                  <div className="p-3 bg-blue-100 rounded-xl mb-3">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <p className="text-sm font-bold text-gray-800 text-center max-w-[200px] truncate">{file.name}</p>
                  <button 
                    type="button" 
                    onClick={() => setFile(null)}
                    className="mt-2 text-xs text-red-500 font-bold uppercase tracking-wider flex items-center"
                  >
                    <X className="w-3 h-3 mr-1" /> Remove
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-gray-400 mb-3" />
                  <p className="text-sm text-gray-500 text-center">Tap to select a PDF or Image</p>
                  <input
                    type="file"
                    accept="application/pdf,image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    required
                  />
                </>
              )}
            </div>

            {/* Type Selection */}
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Record Type</label>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setType('prescription')}
                  className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                    type === 'prescription' 
                      ? 'border-blue-600 bg-blue-50 text-blue-600' 
                      : 'border-gray-100 bg-white text-gray-500'
                  }`}
                >
                  Prescription
                </button>
                <button
                  type="button"
                  onClick={() => setType('report')}
                  className={`flex-1 py-3 px-4 rounded-xl border-2 font-bold transition-all ${
                    type === 'report' 
                      ? 'border-blue-600 bg-blue-50 text-blue-600' 
                      : 'border-gray-100 bg-white text-gray-500'
                  }`}
                >
                  Medical Report
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !file}
              className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 flex items-center justify-center p-6"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Save to MedVault'
              )}
            </button>
          </form>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Upload Successful!</h2>
            <p className="text-gray-500">Your record has been safely stored.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientUpload;
