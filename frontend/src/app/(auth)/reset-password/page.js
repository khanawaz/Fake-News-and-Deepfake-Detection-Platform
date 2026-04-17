"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "react-toastify";

import { AuthLayout } from "@/components/templates/AuthLayout";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { authService } from "@/services/auth.service";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleForgot(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword({ email });
      toast.success("Reset flow started. Check email or backend logs for the token.");
    } catch (error) {
      toast.error(error.message || "Unable to start reset flow");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await authService.resetPassword({ token, password });
      toast.success("Password reset successful. You can sign in now.");
    } catch (error) {
      toast.error(error.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  }

  return <AuthLayout eyebrow="Reset access" title="Recover your account" description="Request a reset token, then submit the token with your new password."><div className="space-y-6"><form className="space-y-4" onSubmit={handleForgot}><Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email" /><Button type="submit" className="w-full" disabled={loading}>{loading ? "Sending..." : "Send Reset Link"}</Button></form><form className="space-y-4 border-t border-[var(--border)] pt-6" onSubmit={handleReset}><Input value={token} onChange={(event) => setToken(event.target.value)} placeholder="Reset token" /><Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="New password" /><Button type="submit" className="w-full" disabled={loading}>{loading ? "Updating..." : "Reset Password"}</Button></form></div></AuthLayout>;
}
