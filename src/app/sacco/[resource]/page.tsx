"use client";
import { use } from "react";
import { notFound } from "next/navigation";
import { ResourceTable } from "@/components/Dashboard";
import { SACCO_RESOURCES } from "@/lib/resources";
export default function Page({ params }: { params: Promise<{ resource: string }> }) {
  const { resource: key } = use(params);
  const def = SACCO_RESOURCES[key];
  if (!def) notFound();
  return (<><h1 className="mb-4 text-2xl font-bold">{def.title}</h1><ResourceTable endpoint={def.endpoint} columns={def.columns} empty={def.empty} /></>);
}
