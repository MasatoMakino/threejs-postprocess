import { Vector2 } from "three/webgpu";

export class CommonGUI {
  static initGUIResolution(gui, renderer, camera) {
    const size = renderer.getSize(new Vector2());
    const prop = {
      width: size.width,
      height: size.height,
    };

    const onChange = () => {
      camera.aspect = prop.width / prop.height;
      camera.updateProjectionMatrix();
      renderer.setSize(prop.width, prop.height);
    };
    const folder = gui.addFolder("Resolution");
    folder.add(prop, "width", 2, 1920).step(1).onChange(onChange);
    folder.add(prop, "height", 2, 1080).step(1).onChange(onChange);
    folder.open();
  }

  static initUniformGUI(folder, node, name, min, max) {
    return folder.add(node[name], "value", min, max).name(name);
  }

  static initColorGUI(folder, node) {
    const prop = { color: node.color.value.getHex() };
    folder.addColor(prop, "color").onChange((val) => {
      node.color.value.setHex(val);
    });
  }
}
