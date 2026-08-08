import { Vector3 } from "three";
import { clamp, damp, smoothstep } from "../utils/math.js";
import { WAYPOINTS } from "./waypoints.js";

/**
 * Controla la cámara en dos modos que conviven:
 *  - autopilot: el scroll interpola entre los waypoints del guion.
 *  - manual: el usuario arrastra con OrbitControls y la cámara le obedece.
 * Al soltar y volver a hacer scroll (o pulsar "reset") vuelve al autopilot.
 */
export class CameraRig {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;

    this.progress = 0;
    this.autopilot = true;

    this.desiredPosition = new Vector3();
    this.desiredTarget = new Vector3();
    this.pointer = { x: 0, y: 0 };
    this.parallax = new Vector3();
    this.elapsed = 0;

    this.applyWaypoint(0, true);
  }

  /** Progreso normalizado del scroll (0 = inicio, 1 = plano final). */
  setProgress(progress) {
    this.progress = clamp(progress, 0, 1);
    this.autopilot = true;
  }

  setPointer(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  releaseToUser() {
    this.autopilot = false;
  }

  reset() {
    this.autopilot = true;
    this.applyWaypoint(this.progress, true);
  }

  /** Interpola posición y objetivo entre los dos waypoints más cercanos. */
  applyWaypoint(progress, immediate = false) {
    const scaled = progress * (WAYPOINTS.length - 1);
    const index = Math.min(Math.floor(scaled), WAYPOINTS.length - 2);
    const local = smoothstep(0, 1, scaled - index);

    const from = WAYPOINTS[index];
    const to = WAYPOINTS[index + 1];

    this.desiredPosition
      .fromArray(from.position)
      .lerp(new Vector3().fromArray(to.position), local);
    this.desiredTarget
      .fromArray(from.target)
      .lerp(new Vector3().fromArray(to.target), local);

    if (immediate) {
      this.camera.position.copy(this.desiredPosition);
      this.controls.target.copy(this.desiredTarget);
      this.controls.update();
    }
  }

  update(delta) {
    this.elapsed += delta;
    if (!this.autopilot) return;

    this.applyWaypoint(this.progress);

    // Respiración de cámara: un vaivén mínimo evita la sensación de imagen
    // congelada cuando el usuario no interactúa.
    const breathe = Math.sin(this.elapsed * 0.25) * 2.2;
    this.parallax.set(
      this.pointer.x * 14 + breathe,
      this.pointer.y * -9 + Math.cos(this.elapsed * 0.2) * 1.4,
      0
    );

    const lambda = 2.6;
    this.camera.position.x = damp(
      this.camera.position.x,
      this.desiredPosition.x + this.parallax.x,
      lambda,
      delta
    );
    this.camera.position.y = damp(
      this.camera.position.y,
      this.desiredPosition.y + this.parallax.y,
      lambda,
      delta
    );
    this.camera.position.z = damp(
      this.camera.position.z,
      this.desiredPosition.z,
      lambda,
      delta
    );

    this.controls.target.x = damp(
      this.controls.target.x,
      this.desiredTarget.x,
      lambda,
      delta
    );
    this.controls.target.y = damp(
      this.controls.target.y,
      this.desiredTarget.y,
      lambda,
      delta
    );
    this.controls.target.z = damp(
      this.controls.target.z,
      this.desiredTarget.z,
      lambda,
      delta
    );
  }
}
