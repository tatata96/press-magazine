"use client";

import {useEffect, useRef, useState, type PointerEvent} from "react";
import {formatPageLabel, getSpreads, type TurnDirection} from "./reader-layout";
import type {MagazinePage} from "./reader-pages";
import ReaderShell from "./ReaderShell";
import {useBookView} from "./useBookView";
import styles from "./reader.module.scss";
import type {BookScene} from "./BookScene";
import {useZoomGestures} from "./useZoomGestures";

const DRAG_THRESHOLD = 8;
const FLICK_MS = 300;

type Grab = {
  x: number;
  y: number;
  time: number;
  direction: TurnDirection | null;
  progress: number;
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function BookReader({pages}: {pages: MagazinePage[]}) {
  const gestureRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BookScene | null>(null);
  const grabRef = useRef<Grab | null>(null);
  const instantRef = useRef(false);
  const [position, setPosition] = useState(0);
  const [stage, setStage] = useState({width: 0, height: 0, pageZoom: 1, pageWidth: 0});
  const [isReady, setIsReady] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  const spreads = getSpreads(pages.length);
  const visiblePages = spreads[position];
  const lastPosition = spreads.length - 1;
  const pageLabel = formatPageLabel(visiblePages, pages.length);

  function turn(direction: TurnDirection) {
    instantRef.current = false;
    setPosition((current) =>
      Math.min(lastPosition, Math.max(0, current + (direction === "next" ? 1 : -1))),
    );
  }

  const view = useBookView({
    pageZoom: stage.pageZoom,
    pageWidth: stage.pageWidth,
    visiblePageCount: visiblePages.length,
    turn,
    getPanLimit: (zoom) => ({
      x: (stage.width * (zoom - 1)) / 2,
      y: (stage.height * (zoom - 1)) / 2,
    }),
  });
  const {zoom, focusSide, resetPan} = view;
  const {x: panX, y: panY} = view.pan;
  const gestureHandlers = useZoomGestures(gestureRef, {
    zoomAt: view.zoomAt,
    onPinchStart: () => {
      grabRef.current = null;
      view.cancelDrag();
      sceneRef.current?.setPosition(position, true);
    },
  });

  useEffect(() => {
    const element = stageRef.current;
    let isCancelled = false;
    let observer: ResizeObserver | null = null;

    async function createScene(container: HTMLDivElement) {
      // three.js is large and needs a browser, so it loads only here.
      const {BookScene} = await import("./BookScene");

      if (isCancelled) {
        return;
      }

      const scene = new BookScene(container, pages);

      sceneRef.current = scene;
      observer = new ResizeObserver(([entry]) => {
        const {width, height} = entry.contentRect;

        scene.resize(width, height);
        setStage({
          width,
          height,
          pageZoom: scene.getPageZoom(),
          pageWidth: scene.getPageScreenWidth(),
        });
      });
      observer.observe(container);
      setIsReady(true);
    }

    if (element) {
      createScene(element).catch(() => setHasFailed(true));
    }

    return () => {
      isCancelled = true;
      observer?.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [pages]);

  useEffect(() => {
    sceneRef.current?.setPosition(position, !instantRef.current && !prefersReducedMotion());
  }, [isReady, position]);

  useEffect(() => {
    sceneRef.current?.setView({zoom, focusSide, pan: {x: panX, y: panY}});
  }, [isReady, zoom, focusSide, panX, panY]);

  function seek(nextPosition: number) {
    instantRef.current = Math.abs(nextPosition - position) > 1;
    resetPan();
    setPosition(nextPosition);
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    grabRef.current = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      direction: null,
      progress: 0,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const grab = grabRef.current;
    const scene = sceneRef.current;

    if (!grab || !scene) {
      return;
    }

    const distanceX = event.clientX - grab.x;

    if (!grab.direction) {
      const isSideways =
        Math.abs(distanceX) > DRAG_THRESHOLD && Math.abs(distanceX) > Math.abs(event.clientY - grab.y);
      const direction = distanceX < 0 ? "next" : "previous";

      if (!isSideways || position === (direction === "next" ? lastPosition : 0)) {
        return;
      }

      grab.direction = direction;
    }

    // The free edge follows the pointer: it sweeps two page widths over a whole turn.
    const reach = distanceX / scene.getPageScreenWidth();
    const isForward = grab.direction === "next";
    const cosine = Math.min(1, Math.max(-1, (isForward ? 1 : -1) + reach));

    grab.progress = Math.acos(cosine) / Math.PI;
    scene.dragLeaf(isForward ? position : position - 1, grab.progress, isForward ? 1 : -1);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const grab = grabRef.current;
    const scene = sceneRef.current;

    grabRef.current = null;

    if (!grab || !scene) {
      return;
    }

    const distanceX = event.clientX - grab.x;

    if (grab.direction) {
      const isForward = grab.direction === "next";
      const isFlick =
        event.timeStamp - grab.time < FLICK_MS && (isForward ? distanceX < -40 : distanceX > 40);
      const isPastMiddle = isForward ? grab.progress > 0.4 : grab.progress < 0.6;

      if (isFlick || isPastMiddle) {
        turn(grab.direction);
      } else {
        scene.setPosition(position, true);
      }

      return;
    }

    if (Math.hypot(distanceX, event.clientY - grab.y) > DRAG_THRESHOLD) {
      return;
    }

    const tapX = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const side = tapX < scene.getSpineScreenX() ? "left" : "right";

    // A finger tap moves in to read; a mouse click turns the page.
    if (event.pointerType === "touch") {
      view.zoomToSide(side);
    } else if (position === 0) {
      turn("next");
    } else if (position === lastPosition) {
      turn("previous");
    } else {
      turn(side === "right" ? "next" : "previous");
    }
  }

  function handlePointerCancel() {
    grabRef.current = null;
    sceneRef.current?.setPosition(position, true);
  }

  return (
    <ReaderShell
      isReady={isReady}
      errorMessage={
        hasFailed ? "This browser could not show the magazine. Try another browser." : null
      }
      pageLabel={pageLabel}
      position={position}
      positionCount={spreads.length}
      onStep={view.step}
      onSeek={seek}
      isZoomed={view.isZoomed}
      canZoomIn={view.canZoomIn}
      onZoomIn={view.zoomIn}
      onZoomOut={view.zoomOut}
      onZoomReset={view.resetZoom}
    >
      <div ref={gestureRef} className={styles.gestureArea} {...gestureHandlers}>
        <div
          ref={stageRef}
          className={styles.canvasStage}
          role="img"
          aria-label={visiblePages.map((pageIndex) => pages[pageIndex].alt).join(" and ")}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        />
        {view.isZoomed && <div className={styles.panSurface} {...view.panHandlers} />}
      </div>
    </ReaderShell>
  );
}
