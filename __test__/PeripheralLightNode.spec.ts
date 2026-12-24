import { Color } from "three/webgpu";
import { describe, it } from "vitest";
import { peripheralLight } from "../src/index.js";
import { expectColor, QUADRANTS, renderEffect } from "./renderNode.js";

describe("peripheralLight", () => {
  it("replaces the area outside radiusOuter with the color, and keeps the area inside radiusInner", async () => {
    const { at } = await renderEffect((input) =>
      peripheralLight(input, {
        rate: 100,
        radiusInner: 0.8,
        radiusOuter: 1,
        color: new Color(0xffff00),
      }),
    );
    expectColor(at(0.45, 0.45), QUADRANTS.topLeft);
    expectColor(at(0, 0), [255, 255, 0]);
    expectColor(at(1, 1), [255, 255, 0]);
  });
});
