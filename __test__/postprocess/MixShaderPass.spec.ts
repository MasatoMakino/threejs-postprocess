import { Texture } from "three";
import { describe, expect, it } from "vitest";
import { MixShaderPass } from "../../src/index.js";
import { renderingPass } from "./PassRender.js";

describe("MixShaderPass", () => {
  it("compiles its shader without an error and runs the render callbacks, and keeps the given texture", () => {
    const texture = new Texture();
    const pass = new MixShaderPass(texture);

    renderingPass("MixShaderPass", pass);

    expect(texture).toBe(pass.mixTexture);
  });
});
