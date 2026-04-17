import { AuthLayout } from "@/components/templates/AuthLayout";
import { AuthForm } from "@/components/organisms/AuthForm";

export default function SignupPage() {
  return <AuthLayout eyebrow="Create account" title="Launch a detection workspace" description="Create a user account, verify your email, and start scanning content."><AuthForm mode="signup" /></AuthLayout>;
}
