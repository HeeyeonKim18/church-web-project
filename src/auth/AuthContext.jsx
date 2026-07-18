import { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebaseConfig";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [role, setRole] = useState(null);
  const [roleError, setRoleError] = useState(null); // 'permission-denied' | 'not-found' | null
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubRole = () => {};

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      unsubRole();

      if (user) {
        unsubRole = onSnapshot(
          doc(db, "users", user.uid),
          (snap) => {
            if (snap.exists()) {
              setRole(snap.data().role ?? null);
              setRoleError(null);
            } else {
              setRole(null);
              setRoleError("not-found");
            }
            setLoading(false);
          },
          (err) => {
            console.error(
              "[AuthContext] Firestore role read failed:",
              err.code,
              err.message,
            );
            setRole(null);
            setRoleError(err.code);
            setLoading(false);
          },
        );
      } else {
        setRole(null);
        setRoleError(null);
        setLoading(false);
      }
    });

    return () => {
      unsubAuth();
      unsubRole();
    };
  }, []);

  const login = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        roleError,
        isSuperAdmin: role === "superAdmin",
        isSubAdmin: role === "subAdmin",
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
