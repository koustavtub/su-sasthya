"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  type CustomerUser,
  clearCustomerSession,
  getCustomerSession,
  loginCustomerById,
  loginCustomerWithPassword,
  registerCustomer,
  type RegisterCustomerRequest,
} from "@/lib/customer-auth";
import { clearRegistrationOtpVerified } from "@/lib/customer-otp";
import {
  authenticateWithPasskey,
  registerPasskey,
} from "@/lib/customer-webauthn";

interface CustomerAuthContextValue {
  user: CustomerUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithPassword: (phone: string, password: string) => Promise<void>;
  loginWithPasskey: () => Promise<void>;
  register: (data: RegisterCustomerRequest) => Promise<CustomerUser>;
  registerPasskeyForUser: () => Promise<void>;
  logout: () => void;
}

const CustomerAuthContext = createContext<CustomerAuthContextValue | null>(null);

export function CustomerAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = getCustomerSession();
    setUser(session?.user ?? null);
    setIsLoading(false);
  }, []);

  const loginWithPassword = useCallback(async (phone: string, password: string) => {
    const loggedIn = loginCustomerWithPassword(phone, password);
    setUser(loggedIn);
  }, []);

  const loginWithPasskey = useCallback(async () => {
    const match = await authenticateWithPasskey();
    if (!match) throw new Error("Passkey not recognized.");
    const loggedIn = loginCustomerById(match.customerId);
    setUser(loggedIn);
  }, []);

  const register = useCallback(async (data: RegisterCustomerRequest) => {
    const loggedIn = registerCustomer(data);
    clearRegistrationOtpVerified();
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const registerPasskeyForUser = useCallback(async () => {
    if (!user) throw new Error("Sign in first to add a passkey.");
    await registerPasskey(user.id, user.phone_number, user.full_name);
  }, [user]);

  const logout = useCallback(() => {
    clearCustomerSession();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      loginWithPassword,
      loginWithPasskey,
      register,
      registerPasskeyForUser,
      logout,
    }),
    [
      user,
      isLoading,
      loginWithPassword,
      loginWithPasskey,
      register,
      registerPasskeyForUser,
      logout,
    ],
  );

  return (
    <CustomerAuthContext.Provider value={value}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx)
    throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
