import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/interview/login-form";

export const metadata: Metadata = { title: "Logga in" };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
