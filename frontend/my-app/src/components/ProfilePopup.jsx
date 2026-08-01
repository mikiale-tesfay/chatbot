import { LogOut, PlusCircle, Settings, User, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

const ProfileSection = () => {
  const { logout } = useAuth();
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative py-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 border  border-gray-300 hover:bg-gray-100 active:bg-gray-50 rounded-full px-3 py-1 transition-colors"
      >
        <PlusCircle className="text-gray-500" />
        <div className="w-6.5 h-6.5 bg-white rounded-full flex items-center justify-center border border-gray-400 text-sm font-medium">
          {user?.name?.charAt(0) || "U"}
        </div>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-70 min-h-50 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50">
          <header className="flex justify-between py-2">
            <div className="px-3 border-b border-gray-100">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
            <X onClick={() => setIsOpen(false)} />
          </header>

          <button className="w-full flex items-center gap-3 p-3 border-y border-gray-200 hover:bg-gray-50 transition-colors">
            <Settings size={18} /> Settings
          </button>
          {user ? (
            <button onClick={logout} className="w-full flex items-center gap-3 p-3 text-sm hover:bg-red-50 transition-colors">
              <LogOut size={16} /> Logout
            </button>
          ) : (
            <Link to={"/auth"} className="flex gap-2 items-center p-3 border-y border-gray-200 hover:bg-gray-50 ">
              <User size={16} />
              Signin
            </Link>
          )}

          <div className="flex gap-2 items-center p-3 border-y border-gray-200 hover:bg-gray-50 ">
            <User size={16} />
            Profile
          </div>
        </div>
      )}
    </div>
  );
};
export default ProfileSection;
