import { ChevronRight, LogOut, Settings, TextAlignEnd, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

const ProfilePopup = () => {
  const { logout } = useAuth();
  const { user } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="py-1">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 flex items-center justify-between bg-green-800 shadow-xl px-3 w-10 h-8 text-white rounded-full cursor-pointer"
      >
        <TextAlignEnd size={18} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-70 top-0 min-h-screen z-50 bg-white rounded-xl shadow-lg border-gray-200 py-1 pb-0 overflow-hidden flex flex-col justify-between">
          <div className="">
            <button onClick={() => setIsOpen(false)} className="px-3 py-2 cursor-pointer bg-gray-300">
              <ChevronRight size={20} className="text-gray-600" />
            </button>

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
          <div className="px-3 border border-gray-100 py-1 bg-gray-200">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </div>
      )}
    </div>
  );
};
export default ProfilePopup;
