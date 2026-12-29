"use client";

import {useEffect, useRef, type ReactNode} from "react";
import type {TurnDirection} from "./reader-layout";
import {useFullscreen} from "./useFullscreen";
import styles from "./reader.module.scss";

type ReaderShellProps = {
  children: ReactNode;
  isReady: boolean;
  errorMessage: string | null;
  pageLabel: string;
  position: number;
  positionCount: number;
  onStep: (direction: TurnDirection) => void;
  onSeek: (position: number) => void;
  isZoomed: boolean;
  canZoomIn: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
};

/** Masthead, controls and keyboard shortcuts around the book. */
export default function ReaderShell({
  children,
  isReady,
  errorMessage,
  pageLabel,
  position,
  positionCount,
  onStep,
  onSeek,
  isZoomed,
  canZoomIn,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}: ReaderShellProps) {
  const readerRef = useRef<HTMLElement>(null);
  const {isSupported, isFullscreen, toggleFullscreen} = useFullscreen(readerRef);
  const isFirst = position === 0;
  const isLast = position === positionCount - 1;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      const isOnControl = target.closest("button, a") !== null;

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      // The page slider and the buttons keep their own keys.
      if (target.tagName === "INPUT" || (isOnControl && event.key === " ")) {
        return;
      }

      const actions: Record<string, () => void> = {
        ArrowRight: () => onStep("next"),
        ArrowLeft: () => onStep("previous"),
        PageDown: () => onStep("next"),
        PageUp: () => onStep("previous"),
        " ": () => onStep(event.shiftKey ? "previous" : "next"),
        Home: () => onSeek(0),
        End: () => onSeek(positionCount - 1),
        "+": onZoomIn,
        "=": onZoomIn,
        "-": onZoomOut,
        "0": onZoomReset,
        f: toggleFullscreen,
      };
      const action = actions[event.key];

      if (action) {
        event.preventDefault();
        action();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <main ref={readerRef} className={styles.reader}>
      <header className={styles.masthead}>
        <h1 className={styles.title}>Press</h1>
        <p className={styles.issue}>No1 — AW 26–27</p>
      </header>

      <div className={styles.stageFrame}>
        {children}
        {errorMessage && (
          <p className={styles.message} role="alert">
            {errorMessage}
          </p>
        )}
      </div>

      <nav className={styles.controls} aria-label="Magazine controls">
        <div className={styles.paging}>
          <button
            type="button"
            className={styles.control}
            onClick={() => onStep("previous")}
            disabled={!isReady || (isFirst && !isZoomed)}
            aria-label="Previous page"
          >
            ←
          </button>
          <input
            type="range"
            className={styles.scrubber}
            min={0}
            max={positionCount - 1}
            value={position}
            onChange={(event) => onSeek(Number(event.target.value))}
            disabled={!isReady}
            aria-label="Page"
            aria-valuetext={pageLabel}
          />
          <button
            type="button"
            className={styles.control}
            onClick={() => onStep("next")}
            disabled={!isReady || (isLast && !isZoomed)}
            aria-label="Next page"
          >
            →
          </button>
        </div>

        <p className={styles.indicator} aria-live="polite">
          {pageLabel}
        </p>

        <div className={styles.view}>
          <button
            type="button"
            className={styles.control}
            onClick={onZoomOut}
            disabled={!isZoomed}
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            className={styles.control}
            onClick={onZoomIn}
            disabled={!isReady || !canZoomIn}
            aria-label="Zoom in"
          >
            +
          </button>
          {isSupported && (
            <button type="button" className={styles.control} onClick={toggleFullscreen}>
              {isFullscreen ? "Exit" : "Fullscreen"}
            </button>
          )}
        </div>
      </nav>
    </main>
  );
}
