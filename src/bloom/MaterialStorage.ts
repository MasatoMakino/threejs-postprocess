import { Material, MeshPhongMaterial } from "three";

type DarkenableMaterial = Material &
  Partial<
    Pick<MeshPhongMaterial, "color" | "shininess" | "specular" | "emissive">
  >;

/**
 * Bloom設定に応じて、オリジナルのマテリアルを格納するためのオブジェクト。
 * Object3D.userData.materialStorageに格納される。
 */
export class MaterialStorage {
  original?: Material | Material[];
  dark?: Material | Material[];

  public updateMaterial(original: Material | Material[]) {
    this.original = original;

    this.copyMaterialArray();
    this.darkenMaterialArray(this.dark as Material | Material[]);
  }

  private copyMaterialArray(): void {
    if (this.isClone()) {
      this.cloneToDark();
    } else {
      this.copyToDark();
    }
  }

  /**
   * darkenマテリアルのコピーに、クローンを使用するかcopyを使用するかを判定する。
   */
  private isClone(): boolean {
    const darkenHead = this.getHeadMaterial(this.dark);
    const originalHead = this.getHeadMaterial(this.original) as Material;

    if (darkenHead == null || darkenHead.type !== originalHead.type) {
      return true;
    }
    return false;
  }

  private getHeadMaterial(
    mat: Material | Material[] | undefined,
  ): Material | undefined {
    const isArray = Array.isArray(mat);
    if (isArray) return mat[0];
    return mat as Material | undefined;
  }

  private copyToDark(): void {
    const isArrayOriginal = Array.isArray(this.original);
    if (isArrayOriginal) {
      (this.dark as Material[]).forEach((drk, index) => {
        drk.copy((this.original as Material[])[index]);
      });
    } else {
      (this.dark as Material).copy(this.original as Material);
    }
  }

  private cloneToDark(): void {
    const isArrayOriginal = Array.isArray(this.original);
    if (isArrayOriginal) {
      this.dark = (this.original as Material[]).map((val) => {
        return val.clone();
      });
    } else {
      this.dark = (this.original as Material).clone();
    }
  }

  private darkenMaterialArray(material: Material | Material[]): void {
    if (!Array.isArray(material)) {
      MaterialStorage.darkenMaterial(material);
      return;
    }

    material.forEach((mat) => {
      MaterialStorage.darkenMaterial(mat);
    });
  }

  /**
   * マテリアルを反射光のない黒に書き換える。
   * @param material
   */
  private static darkenMaterial(material: DarkenableMaterial): void {
    if (material["color"] != null) {
      material["color"].setHex(0);
    }
    if (material["shininess"] != null) {
      material["shininess"] = 0;
    }
    if (material["specular"] != null) {
      material["specular"].setHex(0);
    }
    if (material["emissive"] != null) {
      material["emissive"].setHex(0);
    }
  }
}
