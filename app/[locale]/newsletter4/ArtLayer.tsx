"use client";

import Image from "next/image";
import {createContext, useContext, useRef} from "react";
import type {CSSProperties, KeyboardEvent, PointerEvent} from "react";
import StickerTea from "./StickerTea";
import StickerWindow from "./StickerWindow";
import styles from "./newsletter4.module.scss";
import {ART_OPTIONS} from "./settings";
import type {ArtId, ArtPosition} from "./settings";

// THROWAWAY: pictures placed on the card from the review panel. The page is a
// server component, so the panel's choices reach this layer through context.
type ArtContextValue = {
  art: ArtId[];
  positions: Record<ArtId, ArtPosition>;
  onMove: (id: ArtId, position: ArtPosition) => void;
  onRaise: (id: ArtId) => void;
};

export const ArtContext = createContext<ArtContextValue | null>(null);

// Halftone and threshold die-cut photos, and the line drawings, by id.
const PICTURES: Record<ArtId, (className: string) => React.ReactNode> = {
  bollards: (className) => (
    <Image
      src="/images/iskele.png"
      alt=""
      width={900}
      height={832}
      className={className}
      draggable={false}
    />
  ),
  tea: (className) => <StickerTea className={className} />,
  window: (className) => <StickerWindow className={className} />,
  photoTram: (className) => (
    <Image
      src="/images/stickers/photo-tram.png"
      alt=""
      width={520}
      height={708}
      className={className}
      draggable={false}
    />
  ),
  photoHead: (className) => (
    <Image
      src="/images/stickers/photo-head.png"
      alt=""
      width={520}
      height={520}
      className={className}
      draggable={false}
    />
  ),
  photoDoor: (className) => (
    <Image
      src="/images/stickers/photo-door.png"
      alt=""
      width={520}
      height={708}
      className={className}
      draggable={false}
    />
  ),
};

// A little tilt each, so they read as stuck on by hand.
const TILTS: Record<ArtId, number> = {
  bollards: 0,
  tea: -5,
  window: 4,
  photoTram: -3,
  photoHead: 5,
  photoDoor: -4,
};

// Every picture except the bollards drawing is 20% smaller.
const SCALES: Record<ArtId, number> = {
  bollards: 1,
  tea: 0.8,
  window: 0.8,
  photoTram: 0.8,
  photoHead: 0.8,
  photoDoor: 0.8,
};

const clamp = (value: number) => Math.min(100, Math.max(0, value));

// Drag a picture to place it, or focus it and use the arrow keys (Shift for
// bigger steps). The last one touched moves to the top.
export default function ArtLayer() {
  const context = useContext(ArtContext);
  const layerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: ArtId;
    startX: number;
    startY: number;
    from: ArtPosition;
  } | null>(null);

  if (!context) {
    return null;
  }
  const {art, positions, onMove, onRaise} = context;

  const handlePointerDown = (
    event: PointerEvent<HTMLDivElement>,
    id: ArtId,
  ) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id,
      startX: event.clientX,
      startY: event.clientY,
      from: positions[id],
    };
    onRaise(id);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const rect = layerRef.current?.getBoundingClientRect();

    if (!drag || !rect) {
      return;
    }
    onMove(drag.id, {
      x: clamp(
        drag.from.x + ((event.clientX - drag.startX) / rect.width) * 100,
      ),
      y: clamp(
        drag.from.y + ((event.clientY - drag.startY) / rect.height) * 100,
      ),
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, id: ArtId) => {
    const step = event.shiftKey ? 5 : 1;
    const {x, y} = positions[id];
    const next: Record<string, ArtPosition> = {
      ArrowLeft: {x: clamp(x - step), y},
      ArrowRight: {x: clamp(x + step), y},
      ArrowUp: {x, y: clamp(y - step)},
      ArrowDown: {x, y: clamp(y + step)},
    };

    if (next[event.key]) {
      event.preventDefault();
      onMove(id, next[event.key]);
    }
  };

  return (
    <div ref={layerRef} className={styles.artLayer}>
      {art.map((id) => (
        <div
          key={id}
          className={styles.art}
          role="group"
          tabIndex={0}
          aria-label={`${ART_OPTIONS.find((option) => option.id === id)?.label}: drag or use arrow keys to move`}
          style={
            {
              left: `${positions[id].x}%`,
              top: `${positions[id].y}%`,
              rotate: `${TILTS[id]}deg`,
              "--art-factor": SCALES[id],
            } as CSSProperties
          }
          onPointerDown={(event) => handlePointerDown(event, id)}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          onKeyDown={(event) => handleKeyDown(event, id)}
        >
          {PICTURES[id](styles.artPicture)}
        </div>
      ))}
    </div>
  );
}
