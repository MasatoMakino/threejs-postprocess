import { DataTexture, NearestFilter, Texture } from "three/webgpu";
import { describe, it } from "vitest";
import { displacementMap, monotone } from "../src/index.js";
import {
  expectColor,
  QUADRANTS,
  renderEffect,
  type RGB,
} from "./renderNode.js";

/** Creates a map from rows of pixels. The first row is at the V origin. */
const createMap = (rows: RGB[][]) => {
  const data = rows.flat().flatMap((rgb) => [...rgb, 255]);
  const map = new DataTexture(
    new Uint8Array(data),
    rows[0].length,
    rows.length,
  );
  map.magFilter = map.minFilter = NearestFilter;
  map.needsUpdate = true;
  return map;
};
const RED: RGB = [255, 0, 0];
const GREEN: RGB = [0, 255, 0];
const BLACK: RGB = [0, 0, 0];

describe("displacementMap", () => {
  it("samples from the right by the red channel", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(input, createMap([[RED]]), { strengthX: 0.5 }),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.topRight);
  });

  it("samples from below by the green channel, because the screen UV of TSL starts at the top", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(input, createMap([[GREEN]]), { strengthY: 0.5 }),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.bottomLeft);
  });

  it("places the V origin of the map at the top of the screen", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(input, createMap([[RED], [BLACK]]), { strengthX: 0.5 }),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.topRight);
    expectColor(at(0.25, 0.75), QUADRANTS.bottomLeft);
  });

  it("covers the screen without a stretch of the map", async () => {
    // On a square screen, a map of 4:1 shows only its center quarter.
    const { at } = await renderEffect((input) =>
      displacementMap(input, createMap([[BLACK, RED, RED, BLACK]]), {
        strengthX: 0.5,
      }),
    );
    expectColor(at(0.05, 0.25), QUADRANTS.topRight);
  });

  it("keeps the input until the map loads", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(input, new Texture(), { strengthX: 0.5, strengthY: 0.5 }),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.topLeft);
    expectColor(at(0.25, 0.75), QUADRANTS.bottomLeft);
  });

  it("keeps the first distortion when two distortions are chained", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(
        displacementMap(input, createMap([[RED]]), { strengthX: 0.5 }),
        createMap([[GREEN]]),
        { strengthY: 0.5 },
      ),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.bottomRight);
  });

  it("applies to the output of a color effect", async () => {
    const { at } = await renderEffect((input) =>
      displacementMap(monotone(input), createMap([[RED]]), { strengthX: 0.5 }),
    );
    expectColor(at(0.25, 0.75), [255, 255, 255]);
  });
});
