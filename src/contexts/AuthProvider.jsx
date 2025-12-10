import React, { useState, useEffect } from 'react';
import { auth, isDemoMode } from '../firebaseConfig';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { AuthContext } from './AuthContext';

const demoUser = {
  uid: 'demo-user-123',
  email: 'demo@shop.com',
  displayName: 'Demo Admin'
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      // Simulate async check
      setTimeout(() => {
        setCurrentUser(demoUser);
        setLoading(false);
      }, 0);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = (email, password) => {
    if (isDemoMode) {
      // In demo mode, accept any login
      setCurrentUser(demoUser);
      return Promise.resolve();
    }
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    if (isDemoMode) {
      window.location.reload();
      return Promise.resolve();
    }
    return signOut(auth);
  };

  const value = {
    currentUser,
    login,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
