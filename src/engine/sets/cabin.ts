// Airliner cabin, 2+2 seating. Passengers face +Z; the camera stands in front of them.
// Seat cushion top is at y = 1.5, so a seated avatar (hips 90 degrees) rests on it at rootY 0.
import * as THREE from "three";
import { rng } from "../core/rng";
import { makeCanvas, toTexture } from "../tex/textures";
import type { Vfx } from "../vfx";

export const SEAT_X = [-7.6, -3.3, 3.3, 7.6], ROW_DZ = 4.2;

const sky = (seed: number) => {
  const { canvas, ctx } = makeCanvas(512, 256), r = rng(seed);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, "#3f8fe0"); g.addColorStop(1, "#cfeaff");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (let i = 0; i < 46; i++) { const x = r() * 512, y = 150 + r() * 90, s = 12 + r() * 30; for (const dx of [-512, 0, 512]) { ctx.beginPath(); ctx.ellipse(x + dx, y, s * 1.6, s * 0.7, 0, 0, 7); ctx.fill(); } }
  return canvas;
};

export const buildCabin = (scene: THREE.Scene, seed: number): Vfx[] => {
  const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; scene.add(o); return o;
  };
  const wall = mat("#e9e5dc"), trim = mat("#c9c4ba"), seat = mat("#2f4f86"), head = mat("#e8e6e0"), frame = mat("#8d93a0"), floor = mat("#4a5268", 0.95);
  box(22, 0.4, 44, floor, 0, -0.2, -10, false);
  box(3.0, 0.05, 44, mat("#6d2f3a", 0.95), 0, 0.03, -10, false);
  box(22, 10, 0.5, trim, 0, 5, -27, false);
  box(2.6, 7, 0.2, mat("#8c3b46"), 0, 3.5, -26.6, false); // galley curtain
  const tex = toTexture(sky(seed), [1, 1]); tex.wrapS = THREE.RepeatWrapping;
  const glass = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  for (const s of [-1, 1]) {
    box(0.4, 7.6, 44, wall, s * 10, 3.8, -10, false);
    box(3.6, 1.5, 44, wall, s * 8.2, 8.1, -10, false);   // overhead bins
    box(0.08, 0.12, 44, new THREE.MeshBasicMaterial({ color: "#bfe4ff" }), s * 6.38, 7.4, -10, false);
    for (let i = 0; i < 9; i++) {
      const z = 2.2 - i * ROW_DZ;
      box(0.06, 0.04, 0.04, frame, s * 6.4, 8.1, z);
      const rim = new THREE.Mesh(new THREE.CircleGeometry(1, 24), trim); rim.scale.set(1.05, 1.4, 1); rim.position.set(s * 9.78, 4.3, z - 1.4); rim.rotation.y = -s * Math.PI / 2; scene.add(rim);
      const w = new THREE.Mesh(new THREE.CircleGeometry(1, 24), glass); w.scale.set(0.82, 1.15, 1); w.position.set(s * 9.76, 4.3, z - 1.4); w.rotation.y = -s * Math.PI / 2; scene.add(w);
    }
  }
  box(12, 0.3, 44, trim, 0, 9.3, -10, false);
  for (let row = 0; row < 6; row++) for (const x of SEAT_X) {
    const z = -row * ROW_DZ;
    box(3.5, 0.5, 2.2, seat, x, 1.25, z + 0.3);
    box(3.5, 3.6, 0.5, seat, x, 3.1, z - 0.9);
    box(2.0, 0.8, 0.56, head, x, 4.55, z - 0.9);
    box(0.3, 1.0, 1.8, frame, x, 0.5, z);
    for (const s of [-1, 1]) box(0.14, 0.3, 1.7, frame, x + s * 1.85, 2.35, z - 0.1);
  }
  return [{ object: new THREE.Group(), update: (f) => { tex.offset.x = f * 0.0012; } }];
};
