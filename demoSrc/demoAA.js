import {
  Color,
  Fog,
  Mesh,
  MeshLambertMaterial,
  PointLight,
  PointLightHelper,
  SphereGeometry,
  RenderPipeline,
} from "three/webgpu";
import { pass, renderOutput } from "three/tsl";
import { fxaa } from "three/addons/tsl/display/FXAANode.js";
import { smaa } from "three/addons/tsl/display/SMAANode.js";
import { Common } from "./Common.js";
import GUI from "lil-gui";
import { CommonGUI } from "./CommonGUI.js";

export class Study {
  constructor() {
    const W = 640;
    const H = 480;

    const scene = Common.initScene();
    scene.fog = new Fog(0x000000, 80, 160);
    Common.initLight(scene);
    const camera = Common.initCamera(scene, W, H);
    const renderer = Common.initRenderer(W, H, { antialias: false });
    const control = Common.initControl(camera, renderer);
    Common.initHelper(scene);
    this.initObject(scene);

    this.scenePass = pass(scene, camera);
    this.pipeline = new RenderPipeline(renderer);
    renderer.setAnimationLoop(() => this.pipeline.render());

    this.initGUI(renderer, camera);
  }

  initObject(scene) {
    const spot = new PointLight(0xffffff, 3, 0, 2);
    spot.position.set(0, 0, 0);
    scene.add(spot);
    const helper = new PointLightHelper(spot, 2, 0);
    scene.add(helper);

    const geo = new SphereGeometry(10, 32, 32);
    const mat = new MeshLambertMaterial({
      fog: scene.fog !== undefined,
      wireframe: true,
      color: new Color(0xffffff),
    });

    this.center = new Mesh(geo, mat);
    scene.add(this.center);
  }

  initGUI(renderer, camera) {
    const gui = new GUI();
    this.initPassGUI(gui);
    CommonGUI.initGUIResolution(gui, renderer, camera);
  }

  initPassGUI(gui) {
    const folder = gui.addFolder("Anti Aliasing");

    const AntiAliasingType = {
      None: 0,
      SMAA: 1,
      FXAA: 2,
    };
    const prop = {
      AA_Type: AntiAliasingType.None,
    };

    const onChanged = (val) => {
      const isFXAA = val === AntiAliasingType.FXAA;
      if (isFXAA) {
        this.pipeline.outputNode = fxaa(renderOutput(this.scenePass));
      } else if (val === AntiAliasingType.SMAA) {
        this.pipeline.outputNode = smaa(this.scenePass);
      } else {
        this.pipeline.outputNode = this.scenePass;
      }
      // FXAA requires an sRGB input, so renderOutput() converts the color before it.
      this.pipeline.outputColorTransform = !isFXAA;
      this.pipeline.needsUpdate = true;
    };

    folder
      .add(prop, "AA_Type", {
        None: AntiAliasingType.None,
        FXAA: AntiAliasingType.FXAA,
        SMAA: AntiAliasingType.SMAA,
      })
      .onChange(onChanged);

    folder.open();

    onChanged(prop.AA_Type);
  }
}

window.onload = () => {
  const study = new Study();
};
