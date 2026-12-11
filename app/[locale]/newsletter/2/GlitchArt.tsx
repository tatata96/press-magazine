"use client";

import {Fragment, useContext, useEffect, useRef} from "react";
import type {ReactNode} from "react";
import {getImageProps} from "next/image";
import coverStyles from "../newsletter.module.scss";
import {createShapes, drawArt} from "./draw";
import {GlitchContext} from "./glitch-context";
import styles from "./glitch-art.module.scss";

// A moment when every shape is showing and whole, for people who prefer reduced motion.
const STILL_SECONDS = 3;

function loadPhoto(photo: number): HTMLImageElement {
  // The resized copy next/image would serve, not the full-size file.
  const {props} = getImageProps({
    src: `/images/newsletter/newsletter-${photo}.jpg`,
    alt: "",
    width: 384,
    height: 524,
  });
  const image = new window.Image();

  image.src = props.src;

  return image;
}

// Black blocks and photos that glitch into place, drawn on a canvas.
export default function GlitchArt({children}: {children: ReactNode}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {settings, replayCount} = useContext(GlitchContext);
  // Read by the drawing loop, so a change in the controls does not restart it.
  const settingsRef = useRef(settings);
  const startedAtRef = useRef(0);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, [replayCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    const shapes = createShapes(
      [loadPhoto(2), loadPhoto(4)],
      [loadPhoto(8), loadPhoto(12)],
    );
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const draw = () => {
      const {clientWidth: width, clientHeight: height} = canvas;
      const pixelWidth = Math.round(width * window.devicePixelRatio);
      const pixelHeight = Math.round(height * window.devicePixelRatio);

      // Setting either size clears the canvas and its settings, so only when it changes.
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      context.setTransform(
        window.devicePixelRatio,
        0,
        0,
        window.devicePixelRatio,
        0,
        0,
      );
      context.fillStyle = getComputedStyle(canvas).color;

      const seconds = reducedMotion.matches
        ? STILL_SECONDS
        : (performance.now() - startedAtRef.current) / 1000;

      drawArt(
        context,
        shapes,
        {width, height},
        seconds,
        settingsRef.current,
      );
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className={coverStyles.art} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      {/* Remounted on replay, so it starts again too. */}
      <Fragment key={replayCount}>{children}</Fragment>
    </div>
  );
}
