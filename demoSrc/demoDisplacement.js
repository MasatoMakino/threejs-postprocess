import {
  RenderPipeline,
  TextureLoader,
  Color,
  Fog,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
} from "three/webgpu";
import { pass } from "three/tsl";
import { smaa } from "three/addons/tsl/display/SMAANode.js";
import { Common } from "./Common.js";
import GUI from "lil-gui";
import { displacementMap } from "../esm/index.js";
import { CommonGUI } from "./CommonGUI.js";

class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    scene.fog = new Fog(0xffffff, 80, 160);
    Common.initLight(scene);
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H);
    const control = Common.initControl(camera, renderer);
    Common.initHelper(scene);
    this.initObject(scene);

    const map = new TextureLoader().load(
      new URL("./texture/caust_001.png", import.meta.url).href,
    );
    const effect = displacementMap(pass(scene, camera), map);
    const pipeline = new RenderPipeline(renderer, smaa(effect));
    renderer.setAnimationLoop(() => pipeline.render());

    this.initGUI(effect, renderer, camera);
  }

  initObject(scene) {
    const geo = new SphereGeometry(10, 16, 16);
    const mat = new MeshLambertMaterial({
      fog: scene.fog !== undefined,
    });
    mat.color = new Color(0xff6666);
    // mat.wireframe = true;
    const center = new Mesh(geo, mat);
    scene.add(center);

    const satellite = new Mesh(geo, mat.clone());
    satellite.position.set(30, 0, 0);
    scene.add(satellite);

    const satellite02 = new Mesh(geo, mat);
    satellite02.position.set(-30, 0, 0);
    scene.add(satellite02);
  }

  initGUI(effect, renderer, camera) {
    const gui = new GUI();
    const folder = gui.addFolder("Displacement map");
    CommonGUI.initUniformGUI(folder, effect, "strengthX", -1, 1).step(0.01);
    CommonGUI.initUniformGUI(folder, effect, "strengthY", -1, 1).step(0.01);
    CommonGUI.initGUIResolution(gui, renderer, camera);
  }
}

window.onload = () => {
  const study = new Study();
};
