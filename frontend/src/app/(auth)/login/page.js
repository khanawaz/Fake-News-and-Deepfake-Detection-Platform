import { AuthLayout } from "@/components/templates/AuthLayout";
import { AuthForm } from "@/components/organisms/AuthForm";

export default function LoginPage() {
  return <AuthLayout eyebrow="Welcome back" title="Sign in to continue monitoring" description="Use your verified account to access detection tools and history."><AuthForm mode="login" /></AuthLayout>;
}
