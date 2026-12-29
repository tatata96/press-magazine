import * as THREE from "three";
import {setPageImageSource} from "./page-image";
import {getPagesToLoad, PAGE_RATIO, type PageSide} from "./reader-layout";
import type {MagazinePage} from "./reader-pages";
import {getStackLift, traceLeaf, type LeafShape} from "./page-profile";

const PAGE_HEIGHT = 1 / PAGE_RATIO;
const COLUMNS = 48;
const ROWS = 14;
// Sheets of page edge drawn under each half, plus one for the cover.
const STACK_LAYERS = 5;
const MIN_PAGE_EDGES = 2;
// How far each sheet of the stack sits below and beyond the one above it.
const EDGE_STEP = 0.0028;
const TURN_MS = 1100;
const FIELD_OF_VIEW = 24;
const CAMERA_TILT = THREE.MathUtils.degToRad(6);
const PAPER = 0xfbfaf7;

export type BookView = {
  zoom: number;
  focusSide: PageSide | null;
  pan: {x: number; y: number};
};

type Face = {
  material: THREE.MeshBasicMaterial;
  image: HTMLImageElement | null;
  requestedWidth: number;
};

type Sheet = {
  geometry: THREE.BufferGeometry;
  positions: Float32Array;
  colors: Float32Array;
};

type Leaf = {
  group: THREE.Group;
  sheet: Sheet;
  progress: number;
  direction: 1 | -1;
  tween: {from: number; to: number; start: number; duration: number} | null;
};

function easeInOut(time: number): number {
  return time < 0.5 ? 4 * time ** 3 : 1 - (-2 * time + 2) ** 3 / 2;
}

/** A grid bent into the shape of a leaf. `flipTexture` mirrors it for the back face. */
function createGeometry(rows: number, flipTexture: boolean): Sheet {
  const geometry = new THREE.BufferGeometry();
  const vertexCount = (COLUMNS + 1) * (rows + 1);
  const positions = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3).fill(1);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let row = 0; row <= rows; row += 1) {
    for (let column = 0; column <= COLUMNS; column += 1) {
      const vertex = row * (COLUMNS + 1) + column;
      const across = column / COLUMNS;

      uvs.set([flipTexture ? 1 - across : across, row / rows], vertex * 2);

      if (row < rows && column < COLUMNS) {
        const above = vertex + COLUMNS + 1;

        indices.push(vertex, vertex + 1, above, vertex + 1, above + 1, above);
      }
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));

  return {geometry, positions, colors};
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");

  canvas.width = 256;
  canvas.height = 256;

  const context = canvas.getContext("2d");

  if (context) {
    context.shadowColor = "rgba(0, 0, 0, 0.42)";
    context.shadowBlur = 22;
    context.shadowOffsetX = 256;
    context.fillRect(-256 + 28, 28, 200, 200);
  }

  return new THREE.CanvasTexture(canvas);
}

/**
 * The magazine as a three.js scene. It knows nothing about React: the reader tells it which
 * spread to show and how to look at it, and it draws only while something is moving.
 */
export class BookScene {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100);
  private readonly leaves: Leaf[] = [];
  private readonly faces: Face[] = [];
  private readonly stacks: Record<PageSide, {sheet: Sheet; mesh: THREE.Mesh}[]>;
  private readonly shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly leafCount: number;
  private readonly trace = {
    x: new Float32Array(COLUMNS + 1),
    z: new Float32Array(COLUMNS + 1),
    angle: new Float32Array(COLUMNS + 1),
  };

  private size = {width: 1, height: 1};
  private position = 0;
  private view: BookView = {zoom: 1, focusSide: null, pan: {x: 0, y: 0}};
  private eye: {x: number; y: number; distance: number} | null = null;
  private frame = 0;
  private lastTime = 0;

  constructor(
    private readonly container: HTMLElement,
    private readonly pages: MagazinePage[],
  ) {
    this.renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    this.container.append(this.renderer.domElement);
    this.leafCount = Math.ceil(pages.length / 2);

    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: createShadowTexture(),
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow.position.set(0, -0.04, -0.09);
    this.scene.add(this.shadow);

    this.stacks = {left: this.createStack(), right: this.createStack()};

    for (let index = 0; index < this.leafCount; index += 1) {
      this.leaves.push(this.createLeaf());
    }
  }

  private createStack() {
    return Array.from({length: STACK_LAYERS}, (_, layer) => {
      const sheet = createGeometry(1, false);
      // The last one is the cover; the ones above read as cut paper edges.
      const color = layer === STACK_LAYERS - 1 ? 0x8e8b84 : layer % 2 ? 0xd2cfc8 : 0xeeebe4;
      const mesh = new THREE.Mesh(
        sheet.geometry,
        new THREE.MeshBasicMaterial({color, vertexColors: true, side: THREE.DoubleSide}),
      );

      mesh.frustumCulled = false;
      this.scene.add(mesh);

      return {sheet, mesh};
    });
  }

  private createLeaf(): Leaf {
    const group = new THREE.Group();
    const front = createGeometry(ROWS, false);
    const back = createGeometry(ROWS, true);

    // Both faces bend together, so they share one set of positions and shading.
    back.geometry.setAttribute("position", front.geometry.getAttribute("position"));
    back.geometry.setAttribute("color", front.geometry.getAttribute("color"));

    for (const [sheet, side] of [
      [front, THREE.FrontSide],
      [back, THREE.BackSide],
    ] as const) {
      const material = new THREE.MeshBasicMaterial({color: PAPER, vertexColors: true, side});
      const mesh = new THREE.Mesh(sheet.geometry, material);

      mesh.frustumCulled = false;
      group.add(mesh);
      this.faces.push({material, image: null, requestedWidth: 0});
    }

    this.scene.add(group);

    return {group, sheet: front, progress: 0, direction: 1, tween: null};
  }

  resize(width: number, height: number) {
    if (!width || !height) {
      return;
    }

    this.size = {width, height};
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.eye = null;
    this.loadImages();
    this.requestFrame();
  }

  /** Shows the spread with `position` leaves turned to the left. */
  setPosition(position: number, animate: boolean) {
    const now = performance.now();

    this.position = position;
    this.leaves.forEach((leaf, index) => {
      const to = index < position ? 1 : 0;

      if (leaf.progress === to) {
        leaf.tween = null;

        return;
      }

      leaf.direction = to > leaf.progress ? 1 : -1;

      if (animate) {
        const duration = Math.max(350, TURN_MS * Math.abs(to - leaf.progress));

        leaf.tween = {from: leaf.progress, to, start: now, duration};
      } else {
        leaf.progress = to;
        leaf.tween = null;
      }
    });
    this.loadImages();
    this.requestFrame();
  }

  /** Holds one leaf part-way through its turn while it is being dragged. */
  dragLeaf(index: number, progress: number, direction: 1 | -1) {
    const leaf = this.leaves[index];

    leaf.tween = null;
    leaf.progress = progress;
    leaf.direction = direction;
    this.requestFrame();
  }

  setView(view: BookView) {
    this.view = view;
    this.loadImages();
    this.requestFrame();
  }

  /** How much closer the camera must be for one page to fill the stage. */
  getPageZoom(): number {
    return this.getDistance(2.16, PAGE_HEIGHT * 1.26) / this.getDistance(1.06, PAGE_HEIGHT * 1.06);
  }

  /** Width of one page on screen, in CSS pixels, with the whole spread in view. */
  getPageScreenWidth(): number {
    return this.size.height / this.getViewHeight(this.getOverviewDistance());
  }

  /** Horizontal screen position of the spine, measured from the left of the stage. */
  getSpineScreenX(): number {
    const eyeX = this.eye?.x ?? 0;

    return this.size.width / 2 - eyeX * this.getPageScreenWidth() * this.view.zoom;
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
    this.faces.forEach((face) => {
      if (face.image) {
        face.image.onload = null;
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private getViewHeight(distance: number): number {
    return 2 * distance * Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW) / 2);
  }

  private getDistance(width: number, height: number): number {
    const unit = this.getViewHeight(1);

    return Math.max(height / unit, width / (unit * this.camera.aspect));
  }

  private isClosed(): boolean {
    return this.position === 0 || (this.position === this.leafCount && this.pages.length % 2 === 0);
  }

  private getOverviewDistance(): number {
    // A closed magazine on an upright screen can come closer: it is only one page wide.
    const width = this.isClosed() && this.camera.aspect < 1 ? 1.14 : 2.16;

    return this.getDistance(width, PAGE_HEIGHT * 1.26);
  }

  private getEyeTarget() {
    const {zoom, focusSide, pan} = this.view;
    const distance = this.getOverviewDistance() / zoom;
    const unitsPerPixel = this.getViewHeight(distance) / this.size.height;
    let centre = 0;

    if (this.isClosed()) {
      centre = this.position === 0 ? 0.5 : -0.5;
    } else if (focusSide) {
      centre = focusSide === "left" ? -0.5 : 0.5;
    }

    return {x: centre - pan.x * unitsPerPixel, y: pan.y * unitsPerPixel, distance};
  }

  private loadImages() {
    const currentPage = Math.max(0, this.position * 2 - 1);
    const width = this.getPageScreenWidth() * this.view.zoom;

    if (this.size.width <= 1) {
      return;
    }

    for (const pageIndex of getPagesToLoad(currentPage, this.pages.length)) {
      const face = this.faces[pageIndex];

      if (width <= face.requestedWidth * 1.2) {
        continue;
      }

      const image = new Image();

      face.requestedWidth = width;
      face.image = image;
      // A responsive image reports a size scaled to the screen, which WebGL cannot use.
      // Once the browser has picked a file, decode that same file again as a plain image.
      image.onload = () => {
        const chosen = new Image();

        chosen.onload = () => this.applyTexture(face, chosen);
        face.image = chosen;
        chosen.src = image.currentSrc;
      };
      setPageImageSource(image, this.pages[pageIndex], width);
    }
  }

  private applyTexture(face: Face, image: HTMLImageElement) {
    const texture = new THREE.Texture(image);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    face.material.map?.dispose();
    face.material.map = texture;
    face.material.color.set(0xffffff);
    face.material.needsUpdate = true;
    this.requestFrame();
  }

  private requestFrame() {
    if (!this.frame) {
      this.lastTime = performance.now();
      this.frame = requestAnimationFrame(this.draw);
    }
  }

  private readonly draw = (time: number) => {
    const elapsed = Math.min(64, Math.max(0, time - this.lastTime));
    let isMoving = false;

    this.frame = 0;

    for (const leaf of this.leaves) {
      if (!leaf.tween) {
        continue;
      }

      const {from, to, start, duration} = leaf.tween;
      const passed = Math.min(1, Math.max(0, (time - start) / duration));

      leaf.progress = from + (to - from) * easeInOut(passed);

      if (passed === 1) {
        leaf.progress = to;
        leaf.tween = null;
      } else {
        isMoving = true;
      }
    }

    const target = this.getEyeTarget();

    if (!this.eye) {
      this.eye = {...target};
    }

    const follow = 1 - Math.exp(-elapsed / 140);

    for (const axis of ["x", "y", "distance"] as const) {
      const remaining = target[axis] - this.eye[axis];

      if (Math.abs(remaining) < 0.0005) {
        this.eye[axis] = target[axis];
      } else {
        this.eye[axis] += remaining * follow;
        isMoving = true;
      }
    }

    this.camera.position.set(
      this.eye.x,
      this.eye.y - Math.sin(CAMERA_TILT) * this.eye.distance,
      Math.cos(CAMERA_TILT) * this.eye.distance,
    );
    this.camera.lookAt(this.eye.x, this.eye.y, 0);
    this.shapeBook();
    this.renderer.render(this.scene, this.camera);

    if (isMoving) {
      this.lastTime = time;
      this.frame = requestAnimationFrame(this.draw);
    }
  };

  private shapeBook() {
    const rightCount = this.leaves.filter((leaf) => leaf.progress === 0).length;
    const leftCount = this.leaves.filter((leaf) => leaf.progress === 1).length;
    const rightLift = getStackLift(rightCount, this.leafCount);
    const leftLift = getStackLift(leftCount, this.leafCount);
    const topRight = this.leaves.findIndex((leaf) => leaf.progress === 0);
    const topLeft = this.leaves.findLastIndex((leaf) => leaf.progress === 1);
    const moving = this.leaves.filter((leaf) => leaf.progress > 0 && leaf.progress < 1);
    // Where each turning leaf's free edge is, for the shadow it casts on the pages below.
    const casters = moving.map((leaf) => {
      traceLeaf({...leaf, rightLift, leftLift}, COLUMNS, this.trace.x, this.trace.z, this.trace.angle);

      return {edge: this.trace.x[COLUMNS], strength: Math.sin(Math.PI * leaf.progress)};
    });

    this.leaves.forEach((leaf, index) => {
      const isMoving = leaf.progress > 0 && leaf.progress < 1;

      // Leaves buried in a stack cannot be seen.
      leaf.group.visible = isMoving || index === topRight || index === topLeft;

      if (!leaf.group.visible) {
        return;
      }

      const height =
        0.001 +
        0.0004 * ((this.leafCount - index) * (1 - leaf.progress) + index * leaf.progress) +
        0.004 * Math.sin(Math.PI * leaf.progress);

      this.shapeSheet(
        leaf.sheet,
        ROWS,
        {progress: leaf.progress, direction: leaf.direction, rightLift, leftLift},
        {height, stretch: 1, drop: 0, casters: isMoving ? [] : casters},
      );
    });

    for (const side of ["left", "right"] as const) {
      const count = side === "right" ? rightCount : leftCount;
      const progress = side === "right" ? 0 : 1;

      // Never thinner than two edges, so the two halves end alike at the spine.
      const edges = Math.min(STACK_LAYERS - 1, Math.max(MIN_PAGE_EDGES, count));

      this.stacks[side].forEach(({sheet, mesh}, layer) => {
        const isCover = layer === STACK_LAYERS - 1;
        // The cover lies directly under the last edge, however few there are.
        const depth = (isCover ? edges : layer) + 1;

        mesh.visible = count > 0 && (isCover || layer < edges);

        if (mesh.visible) {
          this.shapeSheet(
            sheet,
            1,
            {progress, direction: 1, rightLift, leftLift},
            {
              height: -0.008 * depth,
              stretch: 1 + EDGE_STEP * depth,
              drop: EDGE_STEP * depth,
              casters: [],
            },
          );
        }
      });
    }

    const hasLeft = leftCount > 0;
    const hasRight = rightCount > 0;
    const width = hasLeft && hasRight ? 2 : 1;

    this.shadow.scale.set(width * 1.3, PAGE_HEIGHT * 1.3, 1);
    this.shadow.position.x = hasLeft && hasRight ? 0 : hasRight ? 0.5 : -0.5;
  }

  /** Bends one grid into a leaf and bakes its light and shade into the vertex colours. */
  private shapeSheet(
    sheet: Sheet,
    rows: number,
    shape: LeafShape,
    options: {
      height: number;
      stretch: number;
      drop: number;
      casters: {edge: number; strength: number}[];
    },
  ) {
    const {x, z, angle} = this.trace;
    const turning = Math.sin(Math.PI * shape.progress);

    for (let row = 0; row <= rows; row += 1) {
      const up = row / rows;
      // The lower corner leads, as it does when a page is picked up by the foot.
      const lead = 0.07 * turning * (0.5 - up) * shape.direction;
      const progress = Math.min(1, Math.max(0, shape.progress + lead));
      const y = (up - 0.5) * PAGE_HEIGHT * options.stretch - options.drop;

      traceLeaf({...shape, progress}, COLUMNS, x, z, angle);

      for (let column = 0; column <= COLUMNS; column += 1) {
        const vertex = (row * (COLUMNS + 1) + column) * 3;
        const across = column / COLUMNS;
        const facing = Math.abs(Math.cos(angle[column]));
        let shade = 1 - 0.3 * (1 - facing) - 0.26 * Math.exp(-across / 0.035);

        for (const {edge, strength} of options.casters) {
          const distance = (x[column] - edge) / 0.2;
          const isCovered = x[column] * edge > 0 && Math.abs(x[column]) < Math.abs(edge);

          shade *= 1 - strength * (0.3 * Math.exp(-distance * distance) + (isCovered ? 0.14 : 0));
        }

        // Vertex colours are linear; the shade above is how dark it should look.
        const linear = Math.max(0, shade) ** 2.2;

        sheet.positions.set(
          [x[column] * options.stretch, y, z[column] + options.height],
          vertex,
        );
        sheet.colors.set([linear, linear, linear], vertex);
      }
    }

    sheet.geometry.getAttribute("position").needsUpdate = true;
    sheet.geometry.getAttribute("color").needsUpdate = true;
  }
}
