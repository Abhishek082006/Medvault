import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Home, User, PlusCircle, Activity } from 'lucide-react';

const Navbar: React.FC = () => {
  const { signOut, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16 md:h-20">
        <Link to="/" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
          <Home className="w-6 h-6" />
          <span className="text-[10px] uppercase font-bold tracking-widest mt-1">Home</span>
        </Link>
        
        {profile?.role === 'patient' && (
          <>
            <Link to="/patient/upload" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
              <PlusCircle className="w-6 h-6" />
              <span className="text-[10px] uppercase font-bold tracking-widest mt-1">Upload</span>
            </Link>
            <Link to="/patient/timeline" className="flex flex-col items-center text-gray-600 hover:text-blue-600">
              <Activity className="w-6 h-6" />
              <span className="text-[10px] uppercase font-bold tracking-widest mt-1">Timeline</span>
            </Link>
          </>
        )}

        <button 
          onClick={handleLogout}
          className="flex flex-col items-center text-gray-600 hover:text-red-600"
        >
          <LogOut className="w-6 h-6" />
          <span className="text-[10px] uppercase font-bold tracking-widest mt-1">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
