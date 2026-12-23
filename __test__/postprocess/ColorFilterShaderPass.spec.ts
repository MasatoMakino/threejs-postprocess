import { describe, it } from "vitest";
import { ColorFilterShaderPass } from "../../src/index.js";
import { renderingPass } from "./PassRender.js";

describe("ColorFilter", () => {
  it("compiles its shader without an error and runs the render callbacks", () => {
    renderingPass("ColorFilterPass", new ColorFilterShaderPass());
  });
});
