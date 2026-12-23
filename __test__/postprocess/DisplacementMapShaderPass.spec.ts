import { describe, it } from "vitest";
import { renderingPass } from "./PassRender.js";
import { DisplacementMapShaderPass } from "../../src/index.js";

describe("DisplacementMapShaderPass", () => {
  it("compiles its shader without an error and runs the render callbacks", () => {
    renderingPass("DisplacementMapShaderPass", new DisplacementMapShaderPass());
  });
});
