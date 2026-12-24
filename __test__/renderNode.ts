import {
  Color,
  Mesh,
  MeshBasicMaterial,
  Node,
  OrthographicCamera,
  PlaneGeometry,
  RenderPipeline,
  Scene,
  WebGPURenderer,
} from "three/webgpu";
import { pass } from "three/tsl";
import { expect, vi } from "vitest";

export type RGB = [number, number, number];

/** The colors of the test scene, which fills each quadrant of the screen with one color. */
export const QUADRANTS = {
  topLeft: [255, 0, 0],
  topRight: [0, 255, 0],
  bottomLeft: [0, 0, 255],
  bottomRight: [255, 255, 255],
} satisfies Record<string, RGB>;

const createQuadrantScene = () => {
  const scene = new Scene();
  const add = ([r, g, b]: RGB, x: number, y: number) => {
    const color = new Color(r / 255, g / 255, b / 255);
    const mesh = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ color }),
    );
    mesh.position.set(x, y, 0);
    scene.add(mesh);
  };
  add(QUADRANTS.topLeft, -0.5, 0.5);
  add(QUADRANTS.topRight, 0.5, 0.5);
  add(QUADRANTS.bottomLeft, -0.5, -0.5);
  add(QUADRANTS.bottomRight, 0.5, -0.5);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;
  return { scene, camera };
};

export interface RenderResult {
  /** Returns the color at a position from the top left (0, 0) to the bottom right (1, 1). */
  at: (x: number, y: number) => RGB;
}

/**
 * Renders the test scene through an effect on the WebGL 2 backend.
 */
export const renderEffect = async (
  createEffect: (input: Node<"vec4">) => Node<"vec4">,
  { width = 64, height = 64 } = {},
): Promise<RenderResult> => {
  const errorSpy = vi.spyOn(console, "error");
  const renderer = new WebGPURenderer({ forceWebGL: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height);
  await renderer.init();

  const { scene, camera } = createQuadrantScene();
  const pipeline = new RenderPipeline(
    renderer,
    createEffect(pass(scene, camera)),
  );
  pipeline.render();

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.drawImage(renderer.domElement, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);

  expect(errorSpy, "shader compilation").not.toBeCalled();
  errorSpy.mockRestore();
  pipeline.dispose();
  renderer.dispose();

  return {
    at: (x, y) => {
      const px = Math.min(Math.floor(x * width), width - 1);
      const py = Math.min(Math.floor(y * height), height - 1);
      const i = (py * width + px) * 4;
      return [data[i], data[i + 1], data[i + 2]];
    },
  };
};

export const expectColor = (actual: RGB, expected: RGB) => {
  actual.forEach((value, i) => {
    expect(
      Math.abs(value - expected[i]),
      `[${actual}] is close to [${expected}]`,
    ).toBeLessThanOrEqual(2);
  });
};
