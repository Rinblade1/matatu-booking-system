"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { authService, dashboardService } from "@/services";
import { errMsg } from "@/lib/utils";

const schema = z.object({ name: z.string().min(2, "Enter your full name"), phone: z.string().regex(/^(?:\+?254|0)(7|1)\d{8}$/, "Enter a valid Kenyan number") });
type V = z.infer<typeof schema>;
export default function Profile() {
  const toast = useToast();
  const me = useQuery({ queryKey: ["me"], queryFn: authService.me });
  const { register, handleSubmit, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema), values: me.data ? { name: me.data.user.name, phone: me.data.user.phone ?? "" } : undefined });
  const save = useMutation({ mutationFn: dashboardService.updateProfile, onSuccess: () => toast("Profile saved"), onError: (e) => toast(errMsg(e), "err") });
  if (me.isLoading) return <ListSkeleton rows={1} />;
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Profile</h1>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="card max-w-md space-y-4 p-5" noValidate>
        <div><label htmlFor="n" className="text-sm font-medium">Full name</label><input id="n" className="field mt-1" {...register("name")} />{errors.name && <p role="alert" className="mt-1 text-xs text-bad">{errors.name.message}</p>}</div>
        <div><label htmlFor="p" className="text-sm font-medium">Phone</label><input id="p" inputMode="tel" className="field mt-1" {...register("phone")} />{errors.phone && <p role="alert" className="mt-1 text-xs text-bad">{errors.phone.message}</p>}</div>
        <Button type="submit" loadingText="Saving" loading={save.isPending}>Save changes</Button>
      </form>
    </>
  );
}
