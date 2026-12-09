"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { PublicLayout } from "@/components/PublicLayout";
import { Button } from "@/components/ui/Button";
import { authService } from "@/services";
import { ROLE_HOME, errMsg } from "@/lib/utils";

const schema = z.object({ email: z.string().email("Enter a valid email"), password: z.string().min(8, "Password must be at least 8 characters") });
type V = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter(), next = useSearchParams().get("next");
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });
  const login = useMutation({
    mutationFn: authService.login,
    onSuccess: ({ user }) => {
      document.cookie = `role=${user.role}; path=/; max-age=86400; samesite=lax`; // UX hint for route guard; backend session is the real auth
      const home = ROLE_HOME[user.role];
      router.replace(next && next.startsWith(home) ? next : home);
    },
  });
  return (
    <form onSubmit={handleSubmit((v) => login.mutate(v))} className="card mx-auto my-10 max-w-sm space-y-4 p-6" noValidate>
      <h1 className="text-xl font-bold">Sign in</h1>
      <div><label htmlFor="em" className="text-sm font-medium">Email</label><input id="em" type="email" autoComplete="email" className="field mt-1" {...register("email")} />{errors.email && <p role="alert" className="mt-1 text-xs text-bad">{errors.email.message}</p>}</div>
      <div><label htmlFor="pw" className="text-sm font-medium">Password</label><input id="pw" type="password" autoComplete="current-password" className="field mt-1" {...register("password")} />{errors.password && <p role="alert" className="mt-1 text-xs text-bad">{errors.password.message}</p>}</div>
      {login.error && <p role="alert" className="text-sm text-bad">{errMsg(login.error)}</p>}
      <Button type="submit" className="w-full" loadingText="Signing in" loading={login.isPending}>Sign in</Button>
      <p className="text-center text-sm text-ink/60">No account? <Link href="/register" className="font-semibold text-teal-700">Create one</Link></p>
    </form>
  );
}
export default function LoginPage() { return <PublicLayout><Suspense><LoginForm /></Suspense></PublicLayout>; }
