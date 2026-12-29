import {useEffect, useState} from "react";
import {getLength, getThreadSag, NOMINAL_SIZES} from "./intro-timeline";
import type {Layout, LineStyle, Sequence} from "./intro-timeline";
import styles from "./map.module.scss";
import {NODES} from "./map-nodes";
import type {MapIntro} from "./useMapIntro";

// A new thread hangs by this share of its length, up to a limit in pixels.
const SLACK_PER_LENGTH = 0.28;
const MAX_SLACK = 110;

type Point = {x: number; y: number};

type MapLinesProps = {
  layout: Layout;
  // How far each dragged node is from its starting place, in percent of the map.
  offsets: Record<string, Point>;
  sequence: Sequence;
  lineStyle: LineStyle;
  intro: MapIntro;
};

// The current time on the intro's timeline, in seconds, while it plays.
function useIntroTime(intro: MapIntro): number | null {
  const [elapsed, setElapsed] = useState(0);
  const lead = intro.phase === "playing" ? intro.lead : null;

  useEffect(() => {
    if (lead === null) {
      return;
    }

    const startedAt = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      setElapsed(Math.max(0, now - startedAt) / 1000);
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      setElapsed(0);
    };
  }, [lead]);

  if (intro.phase === "scrubbing") {
    return intro.time;
  }

  return lead === null ? null : lead + elapsed;
}

// The lines of one layout. During the intro each comes in as a slack thread that springs
// tight, drawn steadily from one end to the other, or all at once.
export default function MapLines({
  layout,
  offsets,
  sequence,
  lineStyle,
  intro,
}: MapLinesProps) {
  const time = useIntroTime(intro);
  const {height} = NOMINAL_SIZES[layout];

  return (
    <svg
      className={`${styles.lines} ${styles[`${layout}Lines`]}`}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {sequence.lines.map((line) => {
        const [from, to] = [line.from, line.to].map((id) => {
          const position = NODES.find((node) => node.id === id)?.[layout];
          const offset = offsets[id];

          return (
            position && {
              x: position.x + (offset?.x ?? 0),
              y: position.y + (offset?.y ?? 0),
            }
          );
        });

        if (!from || !to) {
          return null;
        }

        let end = to;
        let sag = 0;

        if (time !== null) {
          const since = time - line.start;

          if (since < 0) {
            return null;
          }

          if (lineStyle === "thread") {
            const slack = Math.min(
              getLength(from, to, layout) * SLACK_PER_LENGTH,
              MAX_SLACK,
            );

            sag = (getThreadSag(since, slack) / height) * 100;
          } else if (lineStyle === "draw") {
            const progress = Math.min(since / line.duration, 1);

            end = {
              x: from.x + (to.x - from.x) * progress,
              y: from.y + (to.y - from.y) * progress,
            };
          }
        }

        // A curve through one control point below the middle; with no sag it is straight.
        return (
          <path
            key={`${line.from}-${line.to}`}
            d={`M${from.x} ${from.y}Q${(from.x + end.x) / 2} ${(from.y + end.y) / 2 + sag} ${end.x} ${end.y}`}
          />
        );
      })}
    </svg>
  );
}
