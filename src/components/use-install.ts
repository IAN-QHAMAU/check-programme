"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };
export type Install = { mode: "ready" | "apple" | "installed" | "unavailable"; prompt: () => Promise<void> };

/** Registers the service worker and tracks whether the app can be installed. */
export function useInstall(): Install {
  const [offer, setOffer] = useState<InstallEvent | null>(null);
  const [mode, setMode] = useState<"apple" | "installed" | "unavailable">("unavailable");

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    }
    const installed =
      matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && navigator.standalone === true);
    // iPhone and iPad have no install prompt. Recent iPads identify as a Mac with a touch screen.
    const apple =
      /iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    setMode(installed ? "installed" : apple ? "apple" : "unavailable");

    const onOffer = (e: Event) => {
      e.preventDefault();
      setOffer(e as InstallEvent);
    };
    const onInstalled = () => {
      setOffer(null);
      setMode("installed");
    };
    addEventListener("beforeinstallprompt", onOffer);
    addEventListener("appinstalled", onInstalled);
    return () => {
      removeEventListener("beforeinstallprompt", onOffer);
      removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return {
    mode: offer ? "ready" : mode,
    prompt: async () => {
      await offer?.prompt();
      setOffer(null); // The browser allows each offer to be used once.
    },
  };
}
