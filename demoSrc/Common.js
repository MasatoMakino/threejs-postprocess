import {
  AmbientLight,
  AxesHelper,
  Color,
  PerspectiveCamera,
  Scene,
  WebGPURenderer,
} from "three/webgpu";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export class Common {
  static initScene() {
    const scene = new Scene();
    return scene;
  }

  static initLight(scene, intensity = Math.PI) {
    const ambientLight = new AmbientLight(0xffffff, intensity);
    scene.add(ambientLight);
    return ambientLight;
  }

  static initCamera(scene, W, H, near = 1, far = 400) {
    const camera = new PerspectiveCamera(45, W / H, near, far);
    camera.position.set(0, 0, 100);
    camera.updateMatrixWorld(false);
    scene.add(camera);
    return camera;
  }

  static initControl(camera, render) {
    let domElement;
    if (render) {
      domElement = render.domElement;
    }
    const control = new OrbitControls(camera, domElement);
    control.update();
    return control;
  }

  static initRenderer(W, H, option) {
    option = Object.assign(
      {
        color: 0x000000,
        id: "webgl-canvas",
        antialias: true,
      },
      option,
    );
    // The "webgl" query parameter selects the WebGL 2 backend.
    const forceWebGL = new URLSearchParams(location.search).has("webgl");
    const renderer = new WebGPURenderer({
      forceWebGL,
      canvas: document.getElementById(option.id),
      antialias: option.antialias,
    });
    renderer.setClearColor(new Color(option.color));
    renderer.setSize(W, H);
    renderer.setPixelRatio(window.devicePixelRatio);
    return renderer;
  }

  static initHelper(scene) {
    const axesHelper = new AxesHelper(30);
    scene.add(axesHelper);
  }
}
