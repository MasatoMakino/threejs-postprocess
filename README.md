# threejs-postprocess

> Collection of post-processing effects for three.js, written in TSL

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat)](LICENSE)
[![npm version](https://badge.fury.io/js/@masatomakino%2Fthreejs-postprocess.svg)](https://badge.fury.io/js/@masatomakino%2Fthreejs-postprocess)
[![Build test](https://github.com/MasatoMakino/threejs-postprocess/actions/workflows/buildTest.yml/badge.svg)](https://github.com/MasatoMakino/threejs-postprocess/actions/workflows/buildTest.yml)

## Demo

[Demo pages](https://masatomakino.github.io/threejs-postprocess/demo/)

## Getting Started

### Install

```bash
npm i -D @masatomakino/threejs-postprocess
```

### Render with an effect

Each effect is a [TSL](https://threejs.org/docs/TSL.html) function that takes a node and returns a node. Use the effects with `RenderPipeline` of three.js.

```javascript
import {
  PerspectiveCamera,
  RenderPipeline,
  Scene,
  WebGPURenderer,
} from "three/webgpu";
import { pass } from "three/tsl";
import {
  horizontalChromaticAberration,
  monotone,
} from "@masatomakino/threejs-postprocess";

const scene = new Scene();
const camera = new PerspectiveCamera();
const renderer = new WebGPURenderer();

const aberration = horizontalChromaticAberration(pass(scene, camera), {
  rate: 2,
});
const pipeline = new RenderPipeline(renderer, monotone(aberration));

renderer.setAnimationLoop(() => pipeline.render());
```

To change an option after creation, set the `value` of the property with the same name.

```javascript
aberration.rate.value = 3;
```

### Effects

| Function                                       | Description                                                          |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| `horizontalChromaticAberration(node, options)` | Shifts the red and blue channels horizontally in opposite directions |
| `colorFilter(node, options)`                   | Offsets and scales the hue, saturation, and brightness               |
| `displacementMap(node, texture, options)`      | Distorts the screen by the red and green channels of a texture       |
| `monotone(node, options)`                      | Blends the screen with a single color that is scaled by the luma     |
| `peripheralLight(node, options)`               | Blends the periphery of the screen with a color                      |

The effects follow the screen UV of TSL, whose origin is the top left. In `displacementMap()`, a positive `strengthY` samples the screen from below. To show the map upright, set `flipY` of the texture to `false`.

For a radial chromatic aberration, use `chromaticAberration()` in `three/addons/tsl/display/ChromaticAberrationNode.js`.

For bloom and antialiasing, use `bloom()`, `fxaa()`, and `smaa()` in `three/addons/tsl/display/`.

### WebGL

The effects require `WebGPURenderer`. `WebGPURenderer` uses its WebGL 2 backend when the browser does not support WebGPU. To always use the WebGL 2 backend, set `forceWebGL`.

```javascript
const renderer = new WebGPURenderer({ forceWebGL: true });
```

The effects do not support `WebGLRenderer` or `EffectComposer`.

## Migration

For the breaking changes of each version, see the [migration guides](https://github.com/MasatoMakino/threejs-postprocess/tree/main/migration).

## License

[MIT licensed](LICENSE).
