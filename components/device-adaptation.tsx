"use client";
import { useEffect } from "react";

export function DeviceAdaptation() {
  useEffect(() => {
    const root = document.documentElement;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    root.dataset.platform = ios ? "ios" : /Android/i.test(navigator.userAgent) ? "android" : "other";
    const resize = () => root.style.setProperty("--visible-height", `${window.visualViewport?.height ?? window.innerHeight}px`);
    resize();
    window.visualViewport?.addEventListener("resize", resize);
    window.addEventListener("resize", resize);
    return () => {
      window.visualViewport?.removeEventListener("resize", resize);
      window.removeEventListener("resize", resize);
      delete root.dataset.platform;
      root.style.removeProperty("--visible-height");
    };
  }, []);
  return null;
}
