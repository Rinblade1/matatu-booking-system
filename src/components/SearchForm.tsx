"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { ArrowRightLeft, Search } from "lucide-react";
import { catalogService } from "@/services";
import { Button } from "./ui/Button";
import { Combobox } from "./Combobox";
import { FALLBACK_LOCATIONS } from "@/lib/locations";

const schema = z.object({
  origin: z.string().min(2, "Enter where you’re leaving from"),
  destination: z.string().min(2, "Enter your destination"),
  date: z.string().min(1, "Pick a travel date"),
  passengers: z.coerce.number().int().min(1, "At least 1 passenger").max(10, "Up to 10 passengers"),
}).refine((v) => v.origin.trim().toLowerCase() !== v.destination.trim().toLowerCase(), { path: ["destination"], message: "Destination must differ from departure" });
type V = z.infer<typeof schema>;

export function SearchForm({ defaults }: { defaults?: Partial<V> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const locations = useQuery({ queryKey: ["locations"], queryFn: catalogService.locations, staleTime: 3600_000 });
  const { register, handleSubmit, getValues, setValue, control, watch, formState: { errors } } = useForm<V>({ resolver: zodResolver(schema) as never, defaultValues: { passengers: 1, ...defaults } });
  const options = locations.data?.items?.length ? locations.data.items : FALLBACK_LOCATIONS;
  const today = new Date().toISOString().slice(0, 10);
  const swap = () => { const [o, d] = [getValues("origin"), getValues("destination")]; setValue("origin", d ?? ""); setValue("destination", o ?? ""); };
  const err = (m?: string) => m && <p role="alert" className="mt-1 text-xs text-bad">{m}</p>;

  return (
    <form onSubmit={handleSubmit((v) => start(() => router.push(`/search?${new URLSearchParams({ ...v, passengers: String(v.passengers) })}`)))} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_auto_auto] lg:items-start" noValidate>
      <Controller control={control} name="origin" render={({ field }) => <Combobox id="o" label="From" placeholder="Nairobi" options={options} value={field.value ?? ""} onChange={field.onChange} error={errors.origin?.message} exclude={watch("destination")} />} />
      <button type="button" onClick={swap} aria-label="Swap locations" className="mt-5 hidden h-10 w-10 place-items-center rounded-full border border-navy-100 transition-transform hover:rotate-180 hover:bg-navy-50 lg:grid"><ArrowRightLeft className="h-4 w-4" /></button>
      <Controller control={control} name="destination" render={({ field }) => <Combobox id="d" label="To" placeholder="Nakuru" options={options} value={field.value ?? ""} onChange={field.onChange} error={errors.destination?.message} exclude={watch("origin")} />} />
      <div><label className="text-xs font-semibold" htmlFor="t">Date</label><input id="t" type="date" min={today} className="field mt-1" {...register("date")} />{err(errors.date?.message)}</div>
      <div><label className="text-xs font-semibold" htmlFor="p">Passengers</label><input id="p" type="number" inputMode="numeric" min={1} max={10} className="field mt-1 lg:w-24" {...register("passengers")} />{err(errors.passengers?.message)}</div>
      <Button type="submit" variant="accent" loadingText="Searching" loading={pending} className="sm:col-span-2 lg:col-span-1 lg:mt-5"><Search className="h-4 w-4" aria-hidden />Search</Button>
    </form>
  );
}
