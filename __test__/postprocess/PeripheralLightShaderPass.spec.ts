import { describe, it } from "vitest";
import { PeripheralLightShaderPass } from "../../src/index.js";
import { renderingPass } from "./PassRender.js";

describe("PeripheralLightShaderPass", () => {
  it("compiles its shader without an error and runs the render callbacks", () => {
    renderingPass("PeripheralLightShaderPass", new PeripheralLightShaderPass());
  });
});
