import {
  Color,
  Mesh,
  MeshLambertNodeMaterial,
  PointLight,
  PointLightHelper,
  RenderPipeline,
  SphereGeometry,
} from "three/webgpu";
import { float, mrt, output, pass, uniform } from "three/tsl";
import { bloom } from "three/addons/tsl/display/BloomNode.js";
import GUI from "lil-gui";
import { Common } from "./Common.js";
import { CommonGUI } from "./CommonGUI.js";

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

    const scenePass = pass(scene, camera);
    // A material without its own mrtNode does not bloom.
    scenePass.setMRT(mrt({ output, bloomIntensity: float(0) }));
    const color = scenePass.getTextureNode();
    const intensity = scenePass.getTextureNode("bloomIntensity");
    this.bloom = bloom(color.mul(intensity.r), 1, 0.4, 0.1);

    const pipeline = new RenderPipeline(renderer, color.add(this.bloom));
    renderer.setAnimationLoop(() => pipeline.render());

    this.initGUI(renderer, camera);
  }

  initObject(scene) {
    const spot = new PointLight(0xffffff, 2_000);
    spot.position.set(0, 0, 0);
    scene.add(spot);
    const helper = new PointLightHelper(spot, 2, 0);
    scene.add(helper);

    this.center = this.initSphere(scene, 0, 1);
    this.satellite = this.initSphere(scene, 30, 0);
    this.initSphere(scene, -30, 0);
  }

  initSphere(scene, x, bloomIntensity) {
    const material = new MeshLambertNodeMaterial({
      color: new Color(0xff6666),
    });
    const intensity = uniform(bloomIntensity);
    material.mrtNode = mrt({ bloomIntensity: intensity });
    const mesh = new Mesh(new SphereGeometry(10, 32, 32), material);
    mesh.position.set(x, 0, 0);
    scene.add(mesh);
    return { material, intensity };
  }

  initGUI(renderer, camera) {
    const gui = new GUI();

    const intensityFolder = gui.addFolder("bloom intensity");
    intensityFolder.add(this.center.intensity, "value", 0, 1).name("center");
    intensityFolder
      .add(this.satellite.intensity, "value", 0, 1)
      .name("satellite");

    const satelliteFolder = gui.addFolder("Satellite");
    satelliteFolder.add(this.satellite.material, "transparent");
    satelliteFolder.add(this.satellite.material, "opacity", 0.0, 1.0);

    const bloomFolder = gui.addFolder("bloom");
    CommonGUI.initUniformGUI(bloomFolder, this.bloom, "threshold", 0, 1);
    CommonGUI.initUniformGUI(bloomFolder, this.bloom, "strength", 0, 3);
    CommonGUI.initUniformGUI(bloomFolder, this.bloom, "radius", 0, 1);

    CommonGUI.initGUIResolution(gui, renderer, camera);
  }
}

window.onload = () => {
  const study = new Study();
};
