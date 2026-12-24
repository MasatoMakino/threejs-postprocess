import { describe, it } from "vitest";
import { colorFilter } from "../src/index.js";
import { expectColor, QUADRANTS, renderEffect } from "./renderNode.js";

describe("colorFilter", () => {
  it("keeps the input with the default options", async () => {
    const { at } = await renderEffect((input) => colorFilter(input));
    expectColor(at(0.25, 0.25), QUADRANTS.topLeft);
    expectColor(at(0.75, 0.25), QUADRANTS.topRight);
    expectColor(at(0.25, 0.75), QUADRANTS.bottomLeft);
    expectColor(at(0.75, 0.75), QUADRANTS.bottomRight);
  });

  it("rotates the hue by a third of a turn from red to green", async () => {
    const { at } = await renderEffect((input) =>
      colorFilter(input, { h: 1 / 3 }),
    );
    expectColor(at(0.25, 0.25), [0, 255, 0]);
  });

  it("fades to white without saturation at full brightness", async () => {
    const { at } = await renderEffect((input) =>
      colorFilter(input, { multiS: 0, addB: 1 }),
    );
    expectColor(at(0.25, 0.25), [255, 255, 255]);
  });

  it("fades to black without brightness", async () => {
    const { at } = await renderEffect((input) =>
      colorFilter(input, { multiB: 0 }),
    );
    expectColor(at(0.75, 0.75), [0, 0, 0]);
  });
});
