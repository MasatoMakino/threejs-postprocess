import {
  RenderPipeline,
  Color,
  Mesh,
  MeshLambertMaterial,
  PointLight,
  PointLightHelper,
  SphereGeometry,
} from "three/webgpu";
import { pass } from "three/tsl";
import { Common } from "./Common.js";
import GUI from "lil-gui";
import { CommonGUI } from "./CommonGUI.js";
import { horizontalChromaticAberration } from "../esm/index.js";

export class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    Common.initLight(scene);
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H);
    const control = Common.initControl(camera, renderer);
    Common.initHelper(scene);
    this.initObject(scene);

    const effect = horizontalChromaticAberration(pass(scene, camera));
    const pipeline = new RenderPipeline(renderer, effect);
    renderer.setAnimationLoop(() => pipeline.render());

    this.initGUI(effect, renderer, camera);
  }

  initObject(scene) {
    const spot = new PointLight(0xffffff, 6000);
    spot.position.set(0, 0, 0);
    scene.add(spot);
    const helper = new PointLightHelper(spot, 2, 0);
    scene.add(helper);

    const geo = new SphereGeometry(10, 6, 6);
    const mat = new MeshLambertMaterial({
      fog: scene.fog !== undefined,
    });
    mat.color = new Color(0xff6666);
    mat.wireframe = true;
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
    const folder = gui.addFolder("Chromatic Aberration");
    CommonGUI.initUniformGUI(folder, effect, "rate", 0, 3);
    CommonGUI.initUniformGUI(folder, effect, "radiusInner", 0, 3);
    CommonGUI.initUniformGUI(folder, effect, "radiusOuter", 0, 3);
    CommonGUI.initGUIResolution(gui, renderer, camera);
  }
}

window.onload = () => {
  const study = new Study();
};
