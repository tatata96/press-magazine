"use client";

import {useCallback, useSyncExternalStore, type RefObject} from "react";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);

  return () => document.removeEventListener("fullscreenchange", onChange);
}

export function useFullscreen(targetRef: RefObject<HTMLElement | null>) {
  // Some browsers, iPhone Safari among them, cannot make an element fullscreen.
  const isSupported = useSyncExternalStore(
    subscribe,
    () => document.fullscreenEnabled,
    () => false,
  );
  const isFullscreen = useSyncExternalStore(
    subscribe,
    () => document.fullscreenElement !== null,
    () => false,
  );

  const toggleFullscreen = useCallback(() => {
    const request = document.fullscreenElement
      ? document.exitFullscreen()
      : targetRef.current?.requestFullscreen?.();

    // A refused request leaves the reader as it was, which the button's label still shows.
    request?.catch(() => {});
  }, [targetRef]);

  return {isSupported, isFullscreen, toggleFullscreen};
}
