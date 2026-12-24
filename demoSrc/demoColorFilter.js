import {
  RenderPipeline,
  Color,
  Mesh,
  MeshLambertMaterial,
  SphereGeometry,
} from "three/webgpu";
import { pass } from "three/tsl";
import { smaa } from "three/addons/tsl/display/SMAANode.js";
import { Common } from "./Common.js";
import GUI from "lil-gui";
import { colorFilter } from "../esm/index.js";
import { CommonGUI } from "./CommonGUI.js";

class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    // scene.fog = new Fog(0xffffff, 80, 160);
    Common.initLight(scene);
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H, { color: 0xffffff });
    const control = Common.initControl(camera, renderer);
    Common.initHelper(scene);
    this.initObject(scene);

    const effect = colorFilter(pass(scene, camera));
    const pipeline = new RenderPipeline(renderer, smaa(effect));
    renderer.setAnimationLoop(() => pipeline.render());

    this.initGUI(effect, renderer, camera);
  }

  initObject(scene) {
    const geo = new SphereGeometry(10, 16, 16);
    const mat = new MeshLambertMaterial({
      fog: scene.fog !== undefined,
      color: new Color(0xff0000),
    });
    const center = new Mesh(geo, mat);
    scene.add(center);

    const matSatellite = mat.clone();
    matSatellite.color = new Color(0x00ff00);
    const satellite = new Mesh(geo, matSatellite);
    satellite.position.set(30, 0, 0);
    scene.add(satellite);

    const matSatellite2 = mat.clone();
    matSatellite2.color = new Color(0x222266);
    const satellite02 = new Mesh(geo, matSatellite2);
    satellite02.position.set(-30, 0, 0);
    scene.add(satellite02);
  }

  initGUI(effect, renderer, camera) {
    const gui = new GUI();
    const folder = gui.addFolder("ColorFilter");
    CommonGUI.initUniformGUI(folder, effect, "h", -1, 1).step(0.01);
    CommonGUI.initUniformGUI(folder, effect, "multiS", 0, 1).step(0.01);
    CommonGUI.initUniformGUI(folder, effect, "multiB", 0, 1).step(0.01);
    CommonGUI.initUniformGUI(folder, effect, "addS", -1, 1).step(0.01);
    CommonGUI.initUniformGUI(folder, effect, "addB", -1, 1).step(0.01);
    CommonGUI.initGUIResolution(gui, renderer, camera);
  }
}

window.onload = () => {
  const study = new Study();
};
