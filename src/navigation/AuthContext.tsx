import React, { createContext, useContext } from "react";
import { User, AuthToken } from "../services/authService";

export interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  authToken: AuthToken | null;
  signIn: (authToken: AuthToken) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  isLoggedIn: false,
  user: null,
  authToken: null,
  signIn: () => {},
  signOut: () => {},
});

export const useAuth = () => useContext(AuthContext);