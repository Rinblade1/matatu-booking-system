"use client";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ScanLine } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ResourceTable } from "@/components/Dashboard";
import { useToast } from "@/components/ui/Toast";
import { DashboardShell } from "@/components/DashboardShell";
import { authService, dashboardService } from "@/services";
import { errMsg } from "@/lib/utils";

function Scanner() {
  const toast = useToast();
  const [code, setCode] = useState("");
  const verify = useMutation({
    mutationFn: dashboardService.verifyBoarding,
    onSuccess: (r) => { toast(r.status === "boarded" ? `${r.passengerName} boarded, seat ${r.seat}` : `${r.passengerName} already boarded`, r.status === "boarded" ? "ok" : "err"); setCode(""); },
    onError: (e) => toast(errMsg(e), "err"),
  });
  const scan = async () => {
    // BarcodeDetector is available on Chrome for Android; manual entry covers every other browser.
    const BD = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!BD) return toast("Camera scanning isn’t supported here. Type the ticket number instead.", "err");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const video = document.createElement("video"); video.srcObject = stream; await video.play();
      const det = new BD({ formats: ["qr_code"] });
      const stop = () => stream.getTracks().forEach((t) => t.stop());
      const loop = async () => { const r = await det.detect(video).catch(() => []); if (r[0]) { stop(); verify.mutate(r[0].rawValue); } else requestAnimationFrame(loop); };
      loop(); setTimeout(stop, 30_000);
    } catch { toast("Camera permission was denied.", "err"); }
  };
  return (
    <section className="card space-y-3 p-5"><h2 className="font-bold">Check in a passenger</h2>
      <Button variant="accent" onClick={scan}><ScanLine className="h-4 w-4" aria-hidden />Scan ticket QR</Button>
      <form onSubmit={(e) => { e.preventDefault(); if (code.trim()) verify.mutate(code.trim()); }} className="flex gap-2"><label htmlFor="tn" className="sr-only">Ticket number</label><input id="tn" className="field" placeholder="Ticket number" value={code} onChange={(e) => setCode(e.target.value)} /><Button type="submit" loadingText="Checking" loading={verify.isPending}>Verify</Button></form>
    </section>
  );
}

export default function StaffHome() {
  const me = useQuery({ queryKey: ["me"], queryFn: authService.me });
  const isConductor = me.data?.user.role === "conductor";
  return (
    <DashboardShell title={isConductor ? "Conductor" : "Driver"} nav={[{ href: "/staff", label: "Today" }]}>
      <h1 className="mb-4 text-2xl font-bold">Today’s trips</h1>
      <div className="space-y-6">
        <ResourceTable endpoint="/staff/trips" empty="No trips assigned to you" columns={[{ key: "route", header: "Route" }, { key: "departureAt", header: "Departs" }, { key: "vehicle", header: "Vehicle" }, { key: "status", header: "Status", badge: true }]} />
        {isConductor && (<><Scanner /><div><h2 className="mb-3 text-lg font-bold">Passenger manifest</h2><ResourceTable endpoint="/staff/manifest" empty="No passengers booked yet" columns={[{ key: "passenger", header: "Passenger" }, { key: "seat", header: "Seat" }, { key: "boarding", header: "Boarding", badge: true }]} /></div></>)}
      </div>
    </DashboardShell>
  );
}
