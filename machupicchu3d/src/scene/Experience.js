import {
  ACESFilmicToneMapping,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Timer,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

import { CameraRig } from "../animations/cameraRig.js";
import { createMaterials } from "../materials/index.js";
import { createRuins } from "../models/ruins.js";
import { createTerraces } from "../models/terraces.js";
import { createTerrain } from "../models/terrain.js";
import { getQualityProfile } from "../utils/device.js";
import { SUN_DIRECTION, setupEnvironment } from "./environment.js";
import { createClouds } from "./clouds.js";
import { createParticles } from "./particles.js";
import { createSky } from "./sky.js";

/** Cede el hilo para que la pantalla de carga pueda repintarse entre pasos. */
const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * Orquestador de la parte 3D. No conoce nada del DOM de la interfaz: la UI se
 * comunica con él a través de métodos públicos (setScrollProgress, reset...).
 */
export class Experience {
  constructor(canvas) {
    this.canvas = canvas;
    this.quality = getQualityProfile();
    this.timer = new Timer();
    this.running = false;
    this.disposables = [];

    this.renderer = new WebGLRenderer({
      canvas,
      antialias: this.quality.antialias,
      powerPreference: "high-performance",
    });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = this.quality.shadows;

    this.scene = new Scene();
    this.camera = new PerspectiveCamera(
      this.quality.mobile ? 62 : 52,
      1,
      0.5,
      3000
    );

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 30;
    this.controls.maxDistance = 620;
    // Se impide bajar bajo el horizonte: la escena no tiene "bajo mundo".
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.rotateSpeed = 0.45;
    this.controls.zoomSpeed = 0.7;

    this.rig = new CameraRig(this.camera, this.controls);
    this.controls.addEventListener("start", () => this.rig.releaseToUser());

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.tick = this.tick.bind(this);
  }

  /** Construye la escena por pasos, informando el progreso a la UI. */
  async load(onProgress = () => {}) {
    const materials = createMaterials();
    this.materials = materials;
    this.disposables.push(materials);

    onProgress(0.1, "Levantando el cielo");
    this.scene.add(createSky(SUN_DIRECTION));
    this.lights = setupEnvironment(this.scene, this.quality);
    await nextFrame();

    onProgress(0.35, "Modelando los Andes");
    this.scene.add(
      createTerrain({
        segments: this.quality.terrainSegments,
        material: materials.terrain,
      })
    );
    await nextFrame();

    onProgress(0.6, "Construyendo los andenes");
    this.scene.add(
      createTerraces({
        stoneMaterial: materials.stone,
        grassMaterial: materials.terrace,
        castShadows: this.quality.shadows,
      })
    );
    await nextFrame();

    onProgress(0.8, "Levantando la ciudadela");
    this.scene.add(
      createRuins({
        stoneMaterial: materials.stone,
        warmMaterial: materials.stoneWarm,
        castShadows: this.quality.shadows,
      })
    );
    await nextFrame();

    onProgress(0.93, "Dejando entrar la niebla");
    this.clouds = createClouds(this.quality.cloudCount);
    this.particles = createParticles(this.quality.particleCount);
    this.scene.add(this.clouds.group, this.particles.points);
    this.disposables.push(this.clouds, this.particles);
    await nextFrame();

    this.handleResize();
    // Primer render fuera del bucle: garantiza shaders compilados antes de
    // que la pantalla de carga desaparezca.
    this.renderer.render(this.scene, this.camera);
    onProgress(1, "Listo");
  }

  start() {
    if (this.running) return;
    this.running = true;
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("pointermove", this.handlePointerMove);

    this.renderer.setAnimationLoop(this.tick);
  }

  setScrollProgress(progress) {
    this.rig.setProgress(progress);
  }

  resetCamera() {
    this.rig.reset();
  }

  handlePointerMove(event) {
    const x = (event.clientX / window.innerWidth) * 2 - 1;
    const y = (event.clientY / window.innerHeight) * 2 - 1;
    this.rig.setPointer(x, y);
  }

  handleResize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.fov = width < 820 ? 64 : 52;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, this.quality.maxPixelRatio)
    );
  }

  tick() {
    this.timer.update();
    // Se acota el delta para que un cambio de pestaña no dé un salto brusco.
    const delta = Math.min(this.timer.getDelta(), 0.1);

    this.rig.update(delta);
    this.controls.update();
    this.clouds?.update(delta);
    this.particles?.update(delta);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("pointermove", this.handlePointerMove);
    this.controls.dispose();
    this.disposables.forEach((item) => item.dispose());
    this.renderer.dispose();
  }
}
