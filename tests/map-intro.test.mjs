import assert from "node:assert/strict";
import {describe, it} from "node:test";
import {
  getArrivals,
  getPhraseDelay,
  getSequence,
  getThreadSag,
  HOME_ARRIVAL,
  THREAD_SETTLE_TIME,
} from "../app/[locale]/1/intro-timeline.ts";
import {LINES, NODES} from "../app/[locale]/1/map-nodes.ts";

const LAYOUTS = ["wide", "tall"];
const isShown = (node, layout) => node[layout] !== undefined;

describe("first-load order of the map", () => {
  it("shows all four phrases, one after another, before the home city", () => {
    const delays = [0, 1, 2, 3].map(getPhraseDelay);

    assert.deepEqual(delays, [...delays].sort((a, b) => a - b));
    assert.equal(new Set(delays).size, 4);
    assert.ok(delays[3] < HOME_ARRIVAL);
  });

  for (const layout of LAYOUTS) {
    it(`brings Istanbul first and then every other node shown (${layout})`, () => {
      const arrivals = getArrivals(NODES, LINES[layout], layout);

      assert.equal(arrivals.istanbul, HOME_ARRIVAL);
      for (const node of NODES.filter((node) => isShown(node, layout))) {
        if (node.id !== "istanbul") {
          assert.ok(arrivals[node.id] > HOME_ARRIVAL, node.id);
        }
      }
    });

    it(`gives no arrival to a node the layout leaves out (${layout})`, () => {
      const arrivals = getArrivals(NODES, LINES[layout], layout);
      const shown = NODES.filter((node) => isShown(node, layout));

      assert.deepEqual(
        Object.keys(arrivals).sort(),
        shown.map((node) => node.id).sort(),
      );
    });

    it(`ends only after the last thread has settled (${layout})`, () => {
      const sequence = getSequence(NODES, LINES[layout], layout, "thread");
      const latest = Math.max(...Object.values(sequence.arrivals));

      assert.ok(latest > HOME_ARRIVAL);
      assert.ok(latest + THREAD_SETTLE_TIME <= sequence.length);
    });
  }

  for (const layout of LAYOUTS) {
    it(`joins every node shown to the others by lines (${layout})`, () => {
      const shown = new Set(
        NODES.filter((node) => isShown(node, layout)).map((node) => node.id),
      );
      const joined = new Set(["istanbul"]);

      for (let pass = 0; pass < shown.size; pass += 1) {
        for (const [a, b] of LINES[layout]) {
          assert.ok(shown.has(a) && shown.has(b), `${a} - ${b}`);
          if (joined.has(a) || joined.has(b)) {
            joined.add(a).add(b);
          }
        }
      }

      assert.deepEqual([...joined].sort(), [...shown].sort());
    });
  }

  it("reaches nodes further along the lines later", () => {
    const place = (x) => ({kind: "city", wide: {x, y: 50}});
    const nodes = [
      {...place(50), id: "istanbul", isHome: true},
      {...place(40), id: "near"},
      {...place(10), id: "far"},
    ];
    const arrivals = getArrivals(
      nodes,
      [["istanbul", "near"], ["near", "far"]],
      "wide",
    );

    assert.ok(arrivals.near < arrivals.far);
  });
});

describe("lines drawn outward from the home city", () => {
  // Istanbul, then a node a tenth of the map away, then one three tenths further.
  const place = (id, x) => ({id, kind: "city", wide: {x, y: 50}});
  const nodes = [
    {...place("istanbul", 50), isHome: true},
    place("near", 40),
    place("far", 10),
  ];
  const lines = [["far", "near"], ["istanbul", "near"]];
  const sequence = getSequence(nodes, lines, "wide", "draw");
  const [outer, inner] = sequence.lines;

  it("starts each line at its end nearer to Istanbul", () => {
    assert.deepEqual([inner.from, inner.to], ["istanbul", "near"]);
    assert.deepEqual([outer.from, outer.to], ["near", "far"]);
  });

  it("travels at one speed, so a longer line takes longer", () => {
    assert.ok(Math.abs(outer.duration / inner.duration - 3) < 1e-9);
  });

  it("lands each node as its line gets there", () => {
    assert.ok(Math.abs(inner.start + inner.duration - sequence.arrivals.near) < 1e-9);
    assert.ok(Math.abs(outer.start + outer.duration - sequence.arrivals.far) < 1e-9);
  });

  for (const layout of ["wide", "tall"]) {
    it(`ends only after every line is drawn and node shown (${layout})`, () => {
      const {arrivals, lines, length} = getSequence(
        NODES,
        LINES[layout],
        layout,
        "draw",
      );

      assert.equal(lines.length, LINES[layout].length);
      for (const line of lines) {
        assert.ok(line.start >= arrivals[line.from], `${line.from} - ${line.to}`);
        assert.ok(line.start + line.duration <= length);
      }
      assert.ok(Math.max(...Object.values(arrivals)) <= length);
    });
  }
});

describe("pieces appearing without motion", () => {
  for (const layout of ["wide", "tall"]) {
    const sequence = getSequence(NODES, LINES[layout], layout, "appear");

    it(`lands one node at a time after Istanbul (${layout})`, () => {
      const times = Object.values(sequence.arrivals);

      assert.equal(new Set(times).size, times.length);
      assert.equal(Math.min(...times), sequence.arrivals.istanbul);
    });

    it(`shows each line whole, as soon as both its ends are there (${layout})`, () => {
      assert.equal(sequence.lines.length, LINES[layout].length);
      for (const line of sequence.lines) {
        assert.equal(line.duration, 0);
        assert.equal(
          line.start,
          Math.max(sequence.arrivals[line.from], sequence.arrivals[line.to]),
        );
      }
    });
  }
});

describe("a thread springing tight", () => {
  it("appears hanging by its full slack", () => {
    assert.equal(getThreadSag(0, 40), 40);
  });

  it("swings past straight before it settles", () => {
    const swing = [0.15, 0.2, 0.25, 0.3].map((time) => getThreadSag(time, 40));

    assert.ok(Math.min(...swing) < 0);
  });

  it("calms down", () => {
    assert.ok(Math.abs(getThreadSag(0.7, 40)) < 4);
  });

  it("is exactly straight once settled", () => {
    assert.equal(getThreadSag(THREAD_SETTLE_TIME, 40), 0);
    assert.equal(getThreadSag(10, 40), 0);
  });
});
