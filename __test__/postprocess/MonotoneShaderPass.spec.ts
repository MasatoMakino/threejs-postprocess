import { describe, it } from "vitest";
import { renderingPass } from "./PassRender.js";
import { MonotoneShaderPass } from "../../src/index.js";

describe("MonotoneShaderPass", () => {
  it("compiles its shader without an error and runs the render callbacks", () => {
    renderingPass("MonotoneShaderPass", new MonotoneShaderPass());
  });
});
