import { Color, Group, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from "three";
import { paintTexture } from "@/shared/three/canvas-texture";
import type { Rgb } from "@/shared/three/merge-colored-geometries";
import planeVertex from "@/shared/three/station/shaders/plane.vert.glsl";
import letteringFragment from "../shaders/lettering.frag.glsl";

interface Lettering {
  text: string;
  width: number;
  height: number;
  y: number;
  color: Rgb;
}

const letterings: readonly Lettering[] = [
  { text: "DATACENTER", width: 12.5, height: 1.85, y: 7.35, color: [0.95, 0.98, 1] },
  { text: "São Paulo, sa-east-1", width: 9.4, height: 0.92, y: 5.78, color: [1, 0.7, 0.32] },
];
const TEXTURE_WIDTH = 1800;
const LETTERING_Z = 14.12;

function paintLettering({ text, width, height }: Lettering, fontFamily: string): Texture {
  const textureHeight = Math.round((TEXTURE_WIDTH * height) / width);
  return paintTexture(TEXTURE_WIDTH, textureHeight, (canvas) => {
    canvas.fillStyle = "#000";
    canvas.fillRect(0, 0, TEXTURE_WIDTH, textureHeight);
    canvas.fillStyle = "#fff";
    canvas.textAlign = "center";
    const size = textureHeight * 0.6;
    canvas.font = `600 ${size}px ${fontFamily}`;
    const fit = Math.min(1, (TEXTURE_WIDTH * 0.92) / canvas.measureText(text).width);
    canvas.font = `600 ${size * fit}px ${fontFamily}`;
    canvas.fillText(text, TEXTURE_WIDTH / 2, textureHeight / 2 + size * fit * 0.36);
  });
}

/** Letreiro luminoso da fachada. */
export function createFacadeLettering(displayFontFamily: string): Group {
  const group = new Group();
  for (const lettering of letterings) {
    const { width, height, y, color } = lettering;
    const panel = new Mesh(
      new PlaneGeometry(width, height).translate(0, y, LETTERING_Z),
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: paintLettering(lettering, displayFontFamily) },
          uColor: { value: new Color(...color) },
        },
        vertexShader: planeVertex,
        fragmentShader: letteringFragment,
      }),
    );
    panel.renderOrder = 3;
    group.add(panel);
  }
  return group;
}
