"use client";

import Image from "next/image";
import {useEffect, useRef, useState} from "react";
import type {CSSProperties, MouseEvent, PointerEvent, ReactNode} from "react";
import Envelope from "@/app/components/envelope/Envelope";
import {Link} from "@/i18n/navigation";
import {getSequence} from "./intro-timeline";
import type {LineStyle, Sequence} from "./intro-timeline";
import styles from "./map.module.scss";
import {LINES, NODES} from "./map-nodes";
import type {
  CityId,
  MapNode,
  NoteId,
  PageId,
  PictureNode,
} from "./map-nodes";
import MapLines from "./MapLines";
import {useMapIntro} from "./useMapIntro";

// Matches the breakpoint in the stylesheet.
const TALL_QUERY = "(max-width: 767px)";
// How far a pointer travels, in pixels, before a press counts as a drag and not a click.
const DRAG_THRESHOLD = 4;

const PAGE_PATHS: Record<PageId, string> = {
  about: "/about",
  newsletter: "/newsletter",
  shop: "/subscribe",
};

type Point = {x: number; y: number};

type Drag = {
  nodeId: string;
  pointerId: number;
  startPointer: Point;
  // The offset when the drag began and its limits, in pixels.
  startOffset: Point;
  min: Point;
  max: Point;
  mapSize: Point;
  hasMoved: boolean;
};

type MapStyle = CSSProperties & Record<`--${string}`, string | number>;

type PhotoMapProps = {
  cityNames: Record<CityId, string>;
  notes: Record<NoteId, string>;
  pageNames: Record<PageId, string>;
  shopButtonLabel: string;
  // How the lines come in on first load.
  lineStyle: LineStyle;
  isReplay?: boolean;
  // Builds the map as the page scrolls, in place of playing by itself.
  isScrollDriven?: boolean;
  // The share of the available width the map takes on wider screens; 1 is all of it.
  widthShare?: number;
  // The map's height on wider screens, as a multiple of one screen.
  heightShare?: number;
  // The page the map is shown on, which it does not link to.
  currentPage?: PageId;
  children: ReactNode;
};

const START: Point = {x: 0, y: 0};

function getSequences(style: LineStyle): Record<"wide" | "tall", Sequence> {
  return {
    wide: getSequence(NODES, LINES.wide, "wide", style),
    tall: getSequence(NODES, LINES.tall, "tall", style),
  };
}

const SEQUENCES = {
  thread: getSequences("thread"),
  draw: getSequences("draw"),
  appear: getSequences("appear"),
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getPinClassName(node: MapNode, currentPage?: PageId) {
  if (node.kind === "note") {
    return styles.notePin;
  }

  if (node.kind === "city") {
    return node.isHome ? styles.heartPin : styles.cityPin;
  }

  return node.page && node.page !== currentPage
    ? styles.linkPin
    : styles.picturePin;
}

// A heart drawn on a grid of seven by six pixels.
function PixelHeart() {
  return (
    <svg viewBox="0 0 7 6" shapeRendering="crispEdges">
      <path d="M1 0H3V1H4V0H6V1H7V3H6V4H5V5H4V6H3V5H2V4H1V3H0V1H1Z" />
    </svg>
  );
}

function getNodeStyle(
  node: MapNode,
  offset: Point,
  sequences: Record<"wide" | "tall", Sequence>,
): MapStyle {
  const tall = node.tall ?? node.wide;
  const widths: MapStyle =
    node.kind === "picture"
      ? {
          "--wide-width": node.wide.width,
          "--tall-width": (node.tall ?? node.wide).width,
        }
      : {};

  return {
    ...widths,
    "--wide-arrival": sequences.wide.arrivals[node.id],
    "--tall-arrival": sequences.tall.arrivals[node.id] ?? 0,
    "--wide-x": node.wide.x,
    "--wide-y": node.wide.y,
    "--tall-x": tall.x,
    "--tall-y": tall.y,
    "--offset-x": offset.x,
    "--offset-y": offset.y,
  };
}

// Pictures, text and cities pinned to a map and joined by lines. Pictures and text tags can
// be dragged, and their lines follow.
export default function PhotoMap({
  cityNames,
  notes,
  pageNames,
  shopButtonLabel,
  lineStyle,
  isReplay = false,
  isScrollDriven = false,
  widthShare = 1,
  heightShare = 1,
  currentPage,
  children,
}: PhotoMapProps) {
  // How far each dragged node is from its starting place, in percent of the map.
  const [offsets, setOffsets] = useState<Record<string, Point>>({});
  const mapRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const wasDraggedRef = useRef(false);
  const sequences = SEQUENCES[lineStyle];
  const intro = useMapIntro(
    mapRef,
    lineStyle,
    Math.max(sequences.wide.length, sequences.tall.length),
    isReplay,
    isScrollDriven,
  );
  const mapStyle: MapStyle = {
    "--lead": intro.phase === "playing" ? intro.lead : 0,
    "--time": intro.phase === "scrubbing" ? intro.time : 0,
    "--width-share": widthShare,
    "--height-share": heightShare,
  };

  // The phone and desktop arrangements differ, so switching starts afresh.
  useEffect(() => {
    const query = window.matchMedia(TALL_QUERY);
    const reset = () => setOffsets({});

    query.addEventListener("change", reset);

    return () => query.removeEventListener("change", reset);
  }, []);

  function handlePointerDown(
    nodeId: string,
    event: PointerEvent<HTMLElement>,
  ) {
    // The picture or tag being held; its pin comes just before it.
    const frame = event.currentTarget;
    const pin = frame.previousElementSibling;
    const map = mapRef.current;

    if (!map || !pin || event.button !== 0 || dragRef.current) {
      return;
    }

    const bounds = map.getBoundingClientRect();
    const frameBox = frame.getBoundingClientRect();
    const pinBox = pin.getBoundingClientRect();
    const offset = offsets[nodeId] ?? START;
    const startOffset = {
      x: (offset.x / 100) * bounds.width,
      y: (offset.y / 100) * bounds.height,
    };

    frame.setPointerCapture(event.pointerId);
    wasDraggedRef.current = false;
    dragRef.current = {
      nodeId,
      pointerId: event.pointerId,
      startPointer: {x: event.clientX, y: event.clientY},
      startOffset,
      min: {
        x:
          startOffset.x +
          bounds.left -
          Math.min(frameBox.left, pinBox.left),
        y: startOffset.y + bounds.top - Math.min(frameBox.top, pinBox.top),
      },
      max: {
        x:
          startOffset.x +
          bounds.right -
          Math.max(frameBox.right, pinBox.right),
        y:
          startOffset.y +
          bounds.bottom -
          Math.max(frameBox.bottom, pinBox.bottom),
      },
      mapSize: {x: bounds.width, y: bounds.height},
      hasMoved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const drag = dragRef.current;

    if (drag?.pointerId !== event.pointerId) {
      return;
    }

    const travel = {
      x: event.clientX - drag.startPointer.x,
      y: event.clientY - drag.startPointer.y,
    };

    if (!drag.hasMoved && Math.hypot(travel.x, travel.y) < DRAG_THRESHOLD) {
      return;
    }

    drag.hasMoved = true;
    wasDraggedRef.current = true;

    const x = clamp(drag.startOffset.x + travel.x, drag.min.x, drag.max.x);
    const y = clamp(drag.startOffset.y + travel.y, drag.min.y, drag.max.y);
    const offset = {
      x: (x / drag.mapSize.x) * 100,
      y: (y / drag.mapSize.y) * 100,
    };

    setOffsets((current) => ({...current, [drag.nodeId]: offset}));
  }

  // Runs after the pointer is lifted and also when the browser cancels the gesture.
  function handleLostPointerCapture(event: PointerEvent<HTMLElement>) {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  }

  // Letting go after a drag must not open the picture's page. A key press reports no
  // click count, so it always does.
  function handleClick(event: MouseEvent<HTMLElement>) {
    if (event.detail !== 0 && wasDraggedRef.current) {
      event.preventDefault();
    }
  }

  function renderArt(art: PictureNode["art"]) {
    if (art.type === "emblem") {
      return (
        <Image
          className={styles.emblem}
          src="/images/logo.svg"
          alt=""
          width={110}
          height={114}
          loading="eager"
          draggable={false}
        />
      );
    }

    if (art.type === "envelope") {
      return (
        <span className={styles.envelope}>
          <Envelope />
        </span>
      );
    }

    if (art.type === "button") {
      return shopButtonLabel;
    }

    return (
      <span className={`${styles.picture} ${styles[art.shape]}`}>
        <Image
          src={art.src}
          alt=""
          fill
          sizes="(min-width: 768px) 17vw, 40vw"
          loading="eager"
          draggable={false}
          style={{objectPosition: art.focus}}
        />
      </span>
    );
  }

  function getDragHandlers(nodeId: string) {
    return {
      onPointerDown: (event: PointerEvent<HTMLElement>) =>
        handlePointerDown(nodeId, event),
      onPointerMove: handlePointerMove,
      onLostPointerCapture: handleLostPointerCapture,
    };
  }

  function renderPicture(node: PictureNode) {
    const dragHandlers = getDragHandlers(node.id);
    const className = [
      styles.frame,
      styles[node.corner],
      node.art.type === "emblem" ? styles.roundFrame : "",
      node.art.type === "button" ? `${styles.shopButton} type-mono` : "",
    ].join(" ");
    const picture = renderArt(node.art);

    if (!node.page || node.page === currentPage) {
      return (
        <div className={className} {...dragHandlers}>
          {picture}
        </div>
      );
    }

    // The button's own words say where it leads, so it takes no name underneath.
    const isButton = node.art.type === "button";

    return (
      <Link
        href={PAGE_PATHS[node.page]}
        className={className}
        draggable={false}
        onClick={handleClick}
        {...dragHandlers}
      >
        {picture}
        {!isButton && (
          <span className={`${styles.pageName} type-mono`}>
            {pageNames[node.page]} <span aria-hidden="true">→</span>
          </span>
        )}
      </Link>
    );
  }

  return (
    <div
      ref={mapRef}
      className={styles.map}
      style={mapStyle}
      data-intro={intro.phase}
    >
      {/* Without scripts nothing would end the wait, so the whole map shows at once. */}
      <noscript>
        <style>{`[data-intro] > svg, [data-intro] [data-node] > *, [data-intro] [data-phrase] { visibility: visible !important; opacity: 1 !important; }`}</style>
      </noscript>
      {(["wide", "tall"] as const).map((layout) => (
        <MapLines
          key={layout}
          layout={layout}
          offsets={offsets}
          sequence={sequences[layout]}
          lineStyle={lineStyle}
          intro={intro}
        />
      ))}
      {children}
      {NODES.map((node) => (
        <div
          key={node.id}
          data-node
          className={[
            styles.node,
            node.tall ? "" : styles.wideOnly,
            node.kind === "city" ? styles.cityNode : "",
            node.kind === "city" && node.isHome ? styles.homeNode : "",
          ].join(" ")}
          style={getNodeStyle(node, offsets[node.id] ?? START, sequences)}
        >
          <span
            className={`${styles.pin} ${getPinClassName(node, currentPage)}`}
            aria-hidden="true"
          >
            {node.kind === "city" && node.isHome && <PixelHeart />}
          </span>
          {node.kind === "picture" && renderPicture(node)}
          {node.kind === "city" && (
            <span className={`${styles.label} ${styles.cityName} type-mono`}>
              {cityNames[node.id]}
            </span>
          )}
          {node.kind === "note" && (
            <p
              className={`${styles.label} ${styles.note} type-mono`}
              {...getDragHandlers(node.id)}
            >
              {notes[node.id]}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
