"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { z } from "zod";

import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { Spinner } from "@/components/atoms/Spinner";
import { FormField } from "@/components/molecules/FormField";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/authStore";

const signupSchema = z.object({ name: z.string().min(2, "Name is required"), email: z.string().email("Enter a valid email"), password: z.string().min(8, "Password must be at least 8 characters") });
const loginSchema = signupSchema.omit({ name: true });

export function AuthForm({ mode }) {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);
  const schema = mode === "signup" ? signupSchema : loginSchema;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  async function onSubmit(values) {
    try {
      if (mode === "signup") {
        await authService.signup(values);
        toast.success("Account created. Check the backend log or email for verification.");
        router.push("/verify-email");
        return;
      }
      const response = await authService.login(values);
      setAuth(response.user, response.token);
      toast.success("Signed in successfully");
      router.push(response.user.role === "ADMIN" ? "/admin" : "/dashboard");
    } catch (error) {
      toast.error(error.message || "Unable to continue");
    }
  }

  return <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>{mode === "signup" ? <FormField label="Full name" error={errors.name?.message}><Input placeholder="Ava Morgan" {...register("name")} /></FormField> : null}<FormField label="Email" error={errors.email?.message}><Input placeholder="ava@example.com" {...register("email")} /></FormField><FormField label="Password" error={errors.password?.message}><Input type="password" placeholder="At least 8 characters" {...register("password")} /></FormField><Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? <Spinner /> : mode === "signup" ? "Create Account" : "Sign In"}</Button><div className="flex justify-between text-sm text-[var(--muted)]"><Link href={mode === "signup" ? "/login" : "/signup"}>{mode === "signup" ? "Already have an account?" : "Need an account?"}</Link>{mode === "login" ? <Link href="/reset-password">Forgot password?</Link> : null}</div></form>;
}
