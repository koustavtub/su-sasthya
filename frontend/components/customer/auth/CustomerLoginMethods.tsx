"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  Phone,
  Smartphone,
} from "lucide-react";
import { useCustomerAuth } from "@/components/customer/CustomerAuthProvider";
import { OtpVerificationBlock } from "@/components/customer/OtpVerificationBlock";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusAlert } from "@/components/ui/Alert";
import { cn } from "@/lib/cn";
import {
  findCustomerByPhone,
  loginCustomerById,
  phoneExists,
} from "@/lib/customer-auth";
import { isWebAuthnSupported } from "@/lib/customer-webauthn";

type LoginMethod = "password" | "otp";

function MethodTabs({
  method,
  onChange,
}: {
  method: LoginMethod;
  onChange: (m: LoginMethod) => void;
}) {
  const tabs: { id: LoginMethod; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "password", label: "Password", icon: Lock },
    { id: "otp", label: "Mobile OTP", icon: Smartphone },
  ];

  return (
    <div className="flex rounded-xl border border-stone-200/80 dark:border-stone-800 p-1 bg-stone-50 dark:bg-stone-950/50">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all sm:text-sm",
            method === id
              ? "bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 shadow-sm"
              : "text-stone-500 hover:text-stone-700 dark:hover:text-stone-300",
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

function PasswordLoginForm() {
  const { loginWithPassword } = useCustomerAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/customer";

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await loginWithPassword(phone, password);
      router.replace(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <StatusAlert variant="destructive" title="Login failed">
          {error}
        </StatusAlert>
      )}

      <div className="relative">
        <Phone className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Mobile Number"
          required
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          className="pl-10"
          placeholder="10-digit mobile number"
        />
      </div>

      <div className="relative">
        <KeyRound className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Password"
          required
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="pl-10 pr-10"
          placeholder="Enter your password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[2.45rem] text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <Button type="submit" size="lg" disabled={loading} className="w-full shadow-md">
        {loading ? "Logging in…" : "Log in"}
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  );
}

function OtpLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/customer";

  const [phone, setPhone] = useState("");
  const [step, setStep] = useState<"phone" | "verify">("phone");
  const [error, setError] = useState<string | null>(null);
  function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (phone.replace(/\D/g, "").length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (!phoneExists(phone)) {
      setError("No account found with this number. Please register first.");
      return;
    }
    setStep("verify");
  }

  function handleOtpVerified() {
    const user = findCustomerByPhone(phone);
    if (!user) {
      setError("Account not found.");
      setStep("phone");
      return;
    }
    loginCustomerById(user.id);
    router.replace(redirect);
  }

  if (step === "verify") {
    return (
      <OtpVerificationBlock
        phone={phone}
        purpose="login"
        title="Verify to sign in"
        subtitle="Enter the OTP sent to your registered mobile number"
        onVerified={handleOtpVerified}
        onBack={() => setStep("phone")}
      />
    );
  }

  return (
    <form onSubmit={handleContinue} className="space-y-5">
      {error && (
        <StatusAlert variant="destructive" title="Login failed">
          {error}
        </StatusAlert>
      )}

      <div className="relative">
        <Phone className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Mobile Number"
          required
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          className="pl-10"
          placeholder="10-digit mobile number"
        />
      </div>

      <Button type="submit" size="lg" className="w-full shadow-md">
        Continue
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}

function PasskeyLoginButton() {
  const { loginWithPasskey } = useCustomerAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/customer";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isWebAuthnSupported()) return null;

  async function handlePasskey() {
    setLoading(true);
    setError(null);
    try {
      await loginWithPasskey();
      router.replace(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Passkey sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <StatusAlert variant="destructive" title="Passkey sign-in failed">
          {error}
        </StatusAlert>
      )}
      <div className="relative flex items-center gap-3 py-1">
        <div className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
        <span className="text-xs text-stone-400 uppercase tracking-wider">or</span>
        <div className="h-px flex-1 bg-stone-200 dark:bg-stone-800" />
      </div>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        disabled={loading}
        onClick={handlePasskey}
        className="w-full"
      >
        <Fingerprint className="h-4 w-4" />
        {loading ? "Authenticating…" : "Sign in with passkey"}
      </Button>
      <p className="text-center text-xs text-stone-500 dark:text-stone-400">
        Use Face ID, Touch ID, or your device PIN after registering a passkey.
      </p>
    </div>
  );
}

export function CustomerLoginMethods() {
  const [method, setMethod] = useState<LoginMethod>("password");

  return (
    <div className="space-y-5">
      <MethodTabs method={method} onChange={setMethod} />
      {method === "password" ? <PasswordLoginForm /> : <OtpLoginForm />}
      <PasskeyLoginButton />
    </div>
  );
}
