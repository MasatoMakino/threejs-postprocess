import { describe, it } from "vitest";
import { renderingPass } from "./PassRender.js";
import { ChromaticAberrationShaderPass } from "../../src/index.js";

describe("ChromaticAberrationShaderPass", () => {
  it("compiles its shader without an error and runs the render callbacks", () => {
    renderingPass(
      "ChromaticAberrationShaderPass",
      new ChromaticAberrationShaderPass(),
    );
  });
});
