import { LogOut, Home, User } from 'lucide-react';
import { auth } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { userData } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-100 px-4 py-3 sticky top-0 z-50">
      <div className="container mx-auto flex items-center justify-between max-w-lg">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => navigate(userData?.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard')}
        >
          <div className="bg-blue-600 p-1.5 rounded-lg shadow-sm shadow-blue-200">
            <Home className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-gray-900 tracking-tight">MedVault</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
            <div className="bg-gray-100 p-1.5 rounded-full">
              <User className="w-4 h-4 text-gray-600" />
            </div>
            <span className="text-xs font-semibold text-gray-600 capitalize">
              {userData?.role}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
}
