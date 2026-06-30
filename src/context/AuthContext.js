import React, { createContext, useState, useEffect, useContext } from 'react';
import { getApp } from '@react-native-firebase/app';
import { getAuth, onAuthStateChanged, signOut as firebaseSignOut } from '@react-native-firebase/auth';

// Create the Context
const AuthContext = createContext({});

// Context Provider Component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Pass getApp() to avoid deprecation warnings in newer SDK versions
    const authInstance = getAuth(getApp());

    // Listen for auth state changes (login, logout, registration)
    const unsubscribe = onAuthStateChanged(authInstance, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false); // Stop loading once Firebase confirms auth state
    });

    // Clean up subscription on unmount
    return () => unsubscribe();
  }, []);

  // Global Sign Out Method
  const logout = async () => {
    try {
      const authInstance = getAuth(getApp());
      await firebaseSignOut(authInstance);
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for clean, easy consumption in screens/components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}