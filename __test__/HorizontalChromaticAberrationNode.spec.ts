import { describe, it } from "vitest";
import { horizontalChromaticAberration } from "../src/index.js";
import { expectColor, QUADRANTS, renderEffect } from "./renderNode.js";

describe("horizontalChromaticAberration", () => {
  it("samples red from the right and blue from the left, and keeps green", async () => {
    // The negative radii apply the full shift of 20% to the whole screen.
    const { at } = await renderEffect((input) =>
      horizontalChromaticAberration(input, {
        rate: 20,
        radiusInner: -2,
        radiusOuter: -1,
      }),
    );
    // Red comes from the white quadrant.
    expectColor(at(0.4, 0.75), [255, 0, 255]);
    // Red comes from the green quadrant.
    expectColor(at(0.4, 0.25), [0, 0, 0]);
    // Blue comes from the red quadrant.
    expectColor(at(0.6, 0.25), [0, 255, 0]);
  });

  it("keeps the area inside radiusInner", async () => {
    const { at } = await renderEffect((input) =>
      horizontalChromaticAberration(input, { rate: 20, radiusInner: 1 }),
    );
    expectColor(at(0.45, 0.45), QUADRANTS.topLeft);
  });
});
