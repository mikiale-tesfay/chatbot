import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Initialize state from localStorage so refreshing doesn't log the user out
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("chat_user");
    return savedUser && savedUser !== "undefined" ? JSON.parse(savedUser) : null;
  });

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("chat_user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("chat_user");
    // Optionally make a backend call here to clear the HTTP cookie

    window.location.reload();
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
