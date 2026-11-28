import { useQuery } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useSyncExternalStore } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(notify: () => void) {
  const media = window.matchMedia(REDUCED_QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export async function readReducedMotion() {
  if (window.matchMedia(REDUCED_QUERY).matches) return true;
  try {
    return (await invoke<boolean>("reduce_motion_override")) === true;
  } catch {
    return false;
  }
}

export function useReducedMotion() {
  const system = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
  const override = useQuery({
    queryKey: ["reduce-motion-override"],
    queryFn: () => invoke<boolean>("reduce_motion_override"),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
  });
  return system || override.data === true;
}

export function useReducedMotionClass() {
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.classList.toggle("rm", reduced);
  }, [reduced]);
}

function token(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function parseDuration(value: string) {
  const amount = Number.parseFloat(value) || 0;
  return value.trim().endsWith("ms") ? amount : amount * 1000;
}

export function tokenMs(name: string) {
  return parseDuration(token(name));
}

export function tokenEase(name: string) {
  return token(name) || "ease-in-out";
}
