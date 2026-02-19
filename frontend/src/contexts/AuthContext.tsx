import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import Profile from "@/pages/Profile";


type Profile = {
  name: string;
  age: number | null;
};

type AuthContextType = {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  login: (_email: string, password: string) => Promise<string | null>;
  signup: (data: { name: string; age: number; email: string; password: string }) => Promise<string | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  login: async () => null,
  signup: async () => null,
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [profile, setProfile] = useState<Profile | null>(() => {
    const storedProfile = localStorage.getItem('profile');
    return storedProfile ? JSON.parse(storedProfile) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, []);






  // Implement login with backend API
  const login = async (email: string, password: string): Promise<string | null> => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoading(false);
        return data.message || "Login failed";
      }
      setUser(data.user);
      setProfile({ name: data.user.name, age: data.user.age });
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('profile', JSON.stringify({ name: data.user.name, age: data.user.age }));
      setLoading(false);
      return null;
    } catch (err: any) {
      setLoading(false);
      return err.message || "Network error";
    }
  };


  // Implement signup with backend API
  const signup = async (data: { name: string; age: number; email: string; password: string }): Promise<string | null> => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        setLoading(false);
        return result.message || "Signup failed";
      }
      setUser(result.user);
      setProfile({ name: result.user.name, age: result.user.age });
      localStorage.setItem('user', JSON.stringify(result.user));
      localStorage.setItem('profile', JSON.stringify({ name: result.user.name, age: result.user.age }));
      setLoading(false);
      return null;
    } catch (err: any) {
      setLoading(false);
      return err.message || "Network error";
    }
  };


  // TODO: Implement logout logic if needed
  const logout = async () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('user');
    localStorage.removeItem('profile');
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
function setLoading(arg0: boolean) {
  throw new Error("Function not implemented.");
}

