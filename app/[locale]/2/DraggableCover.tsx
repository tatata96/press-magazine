"use client";

import {useEffect, useRef, useState} from "react";
import type {PointerEvent, ReactNode} from "react";
import styles from "./poster.module.scss";

type Point = {x: number; y: number};

type Drag = {
  pointerId: number;
  // Add the pointer position to this to get the cover's offset.
  grip: Point;
  min: Point;
  max: Point;
};

const START: Point = {x: 0, y: 0};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// The cover print, which a mouse, pen or finger can move around inside its parent.
export default function DraggableCover({children}: {children: ReactNode}) {
  const [offset, setOffset] = useState(START);
  const dragRef = useRef<Drag | null>(null);

  // A new screen size changes the layout, so the print returns to its starting place.
  useEffect(() => {
    const reset = () => setOffset(START);

    window.addEventListener("resize", reset);

    return () => window.removeEventListener("resize", reset);
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    const cover = event.currentTarget;
    const area = cover.parentElement;

    if (!area || event.button !== 0 || dragRef.current) {
      return;
    }

    const box = cover.getBoundingClientRect();
    const bounds = area.getBoundingClientRect();

    cover.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      grip: {x: offset.x - event.clientX, y: offset.y - event.clientY},
      min: {
        x: offset.x + bounds.left - box.left,
        y: offset.y + bounds.top - box.top,
      },
      max: {
        x: offset.x + bounds.right - box.right,
        y: offset.y + bounds.bottom - box.bottom,
      },
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;

    if (drag?.pointerId !== event.pointerId) {
      return;
    }

    setOffset({
      x: clamp(drag.grip.x + event.clientX, drag.min.x, drag.max.x),
      y: clamp(drag.grip.y + event.clientY, drag.min.y, drag.max.y),
    });
  }

  // Runs after the pointer is lifted and also when the browser cancels the gesture.
  function handleLostPointerCapture(event: PointerEvent<HTMLElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  return (
    <figure
      className={styles.cover}
      // `translate` moves the print without replacing the tilt set in the stylesheet.
      style={{translate: `${offset.x}px ${offset.y}px`}}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onLostPointerCapture={handleLostPointerCapture}
    >
      {children}
    </figure>
  );
}
