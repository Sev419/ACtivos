"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bell, BellRing, RefreshCw, Volume2, VolumeX } from "lucide-react";
import { getAdminIncomingRequestsSummary } from "@/actions/admin-requests";
import { Button } from "@/components/ui/button";

type IncomingSummary = {
  count: number;
  latestRequest: {
    id: string;
    created_at: Date;
    tipo_solicitud: string;
    user: { nombre: string };
  } | null;
  checkedAt: Date;
};

const POLLING_INTERVAL_MS = 30000;

function formatTime(value: Date | string | null) {
  if (!value) return "Sin actualización";
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function playAlertTone() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const audioContext = new AudioContextClass();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.4);
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

export function AdminRequestAlerts() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [summary, setSummary] = useState<IncomingSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const previousCountRef = useRef<number | null>(null);
  const isHistoryTray = pathname === "/admin/requests" && searchParams.get("bandeja") === "historial";

  const refreshSummary = useCallback(async ({ notify }: { notify: boolean }) => {
    setLoading(true);
    const result = await getAdminIncomingRequestsSummary();

    if (result.success && result.data) {
      const nextSummary = result.data;
      const previousCount = previousCountRef.current;
      const increased = previousCount !== null && nextSummary.count > previousCount;

      setSummary(nextSummary);
      previousCountRef.current = nextSummary.count;
      setFeedback(null);

      if (notify && increased && !isHistoryTray) {
        setFeedback(`${nextSummary.count - previousCount} nueva(s) solicitud(es) entrante(s).`);
        if (soundEnabled) {
          try {
            playAlertTone();
          } catch {
            setFeedback("Hay nuevas solicitudes, pero el navegador bloqueó el sonido.");
          }
        }
      }
    } else {
      setFeedback(result.error || "No fue posible actualizar alertas.");
    }

    setLoading(false);
  }, [isHistoryTray, soundEnabled]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void refreshSummary({ notify: false });
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [refreshSummary]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void refreshSummary({ notify: true });
    }, POLLING_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [refreshSummary]);

  const handleEnableSound = () => {
    try {
      playAlertTone();
      setSoundEnabled(true);
      setFeedback("Alertas sonoras activadas.");
    } catch {
      setSoundEnabled(false);
      setFeedback("El navegador bloqueó el sonido. Intenta activar de nuevo.");
    }
  };

  const incomingCount = summary?.count ?? 0;
  const latestRequest = summary?.latestRequest;

  return (
    <section className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 flex h-10 w-10 items-center justify-center rounded-full ${
            incomingCount > 0 ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
          }`}>
            {incomingCount > 0 ? <BellRing className="h-5 w-5" /> : <Bell className="h-5 w-5" />}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {incomingCount} solicitud{incomingCount === 1 ? "" : "es"} entrante{incomingCount === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-slate-500">
              Última actualización: {formatTime(summary?.checkedAt ?? null)}
              {latestRequest ? ` · Última: #${latestRequest.id.slice(0, 8)} (${latestRequest.user.nombre})` : ""}
            </p>
            {feedback && (
              <p className="mt-1 text-xs font-medium text-amber-700">{feedback}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/requests?bandeja=entrantes">
            <Button variant="outline" size="sm">
              Ver entrantes
            </Button>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refreshSummary({ notify: false })}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar ahora
          </Button>
          <Button
            type="button"
            variant={soundEnabled ? "secondary" : "outline"}
            size="sm"
            onClick={handleEnableSound}
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? "Sonido activo" : "Activar sonido"}
          </Button>
        </div>
      </div>
    </section>
  );
}
