import { Color } from "three/webgpu";
import { describe, expect, it } from "vitest";
import { monotone } from "../src/index.js";
import { expectColor, QUADRANTS, renderEffect } from "./renderNode.js";

describe("monotone", () => {
  it("removes the hue at the default strength, so that only the luma differs", async () => {
    const { at } = await renderEffect((input) => monotone(input));

    const [r, g, b] = at(0.25, 0.25);
    expect(g).toBe(r);
    expect(b).toBe(r);
    expect(at(0.75, 0.25)[0]).toBeGreaterThan(r);
    expectColor(at(0.75, 0.75), [255, 255, 255]);
  });

  it("keeps the input at strength 0", async () => {
    const { at } = await renderEffect((input) =>
      monotone(input, { strength: 0 }),
    );
    expectColor(at(0.25, 0.25), QUADRANTS.topLeft);
    expectColor(at(0.75, 0.25), QUADRANTS.topRight);
  });

  it("tints a white input with the color", async () => {
    const { at } = await renderEffect((input) =>
      monotone(input, { color: new Color(0xff0000) }),
    );
    expectColor(at(0.75, 0.75), [255, 0, 0]);
  });
});
