import { describe, it, expect, vi } from "vitest";
import { FXAAShaderPass, PostProcessRenderer } from "../../src/index.js";
import { generateScene } from "./SceneGenerator.js";

describe("PostProcessRenderer", () => {
  it("registers the screen rendering composer, so that render() runs it", () => {
    const { scene, camera, webGLRenderer } = generateScene();
    const renderer = new PostProcessRenderer(scene, camera, webGLRenderer);

    const pass = new FXAAShaderPass();
    renderer.createScreenRenderingComposer([pass]);
    expect(renderer.composers.length).toBe(1);
  });

  it("reports the size that setSize() received", () => {
    const { scene, camera, webGLRenderer } = generateScene();
    const renderer = new PostProcessRenderer(scene, camera, webGLRenderer);

    renderer.setSize(100, 200);
    expect(renderer.getSize().width).toBe(100);
    expect(renderer.getSize().height).toBe(200);
  });

  it("passes a new size to the passes, which sample neighbor pixels by the resolution", () => {
    const { scene, camera, webGLRenderer } = generateScene();
    const renderer = new PostProcessRenderer(scene, camera, webGLRenderer);

    const pass = new FXAAShaderPass();
    renderer.createScreenRenderingComposer([pass]);
    renderer.setSize(100, 200);

    expect(pass.uniforms.resolution.value.x).toBe(1 / 100);
    expect(pass.uniforms.resolution.value.y).toBe(1 / 200);
  });

  it("runs the callbacks of each composer on render()", () => {
    const { scene, camera, webGLRenderer } = generateScene();
    const renderer = new PostProcessRenderer(scene, camera, webGLRenderer);

    const pass = new FXAAShaderPass();
    const composer = renderer.createScreenRenderingComposer([pass]);
    composer.onAfterRender = vi.fn();
    composer.onBeforeRender = vi.fn();

    renderer.render(0);
    expect(composer.onAfterRender).toBeCalled();
    expect(composer.onBeforeRender).toBeCalled();
  });
});
