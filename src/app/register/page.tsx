"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { PublicLayout } from "@/components/PublicLayout";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import { errMsg } from "@/lib/utils";

const schema = z.object({ name: z.string().min(2, "Enter your full name"), email: z.string().email("Enter a valid email"), phone: z.string().regex(/^(?:\+?254|0)(7|1)\d{8}$/, "Enter a valid Kenyan number"), password: z.string().min(8, "Use at least 8 characters") });
type V = z.infer<typeof schema>;
export default function Register() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) });
  const m = useMutation({ mutationFn: (b: V) => api("/auth/register", { method: "POST", json: b }), onSuccess: () => router.replace("/login") });
  const f = (id: keyof V, label: string, type = "text") => (<div><label htmlFor={id} className="text-sm font-medium">{label}</label><input id={id} type={type} className="field mt-1" {...register(id)} />{errors[id] && <p role="alert" className="mt-1 text-xs text-bad">{errors[id]?.message}</p>}</div>);
  return (
    <PublicLayout>
      <form onSubmit={handleSubmit((v) => m.mutate(v))} className="card mx-auto my-10 max-w-sm space-y-4 p-6" noValidate>
        <h1 className="text-xl font-bold">Create your account</h1>
        {f("name", "Full name")}{f("email", "Email", "email")}{f("phone", "Phone")}{f("password", "Password", "password")}
        {m.error && <p role="alert" className="text-sm text-bad">{errMsg(m.error)}</p>}
        <Button type="submit" className="w-full" loadingText="Creating account" loading={m.isPending}>Create account</Button>
        <p className="text-center text-sm text-ink/60">Have an account? <Link href="/login" className="font-semibold text-teal-700">Sign in</Link></p>
      </form>
    </PublicLayout>
  );
}
