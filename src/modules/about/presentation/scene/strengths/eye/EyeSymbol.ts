import {
  Color,
  Group,
  LineSegments,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector2,
  type BufferGeometry,
} from "three";
import { createSeededRandom } from "@/shared/math/seeded-random";
import { disableFrustumCulling } from "@/shared/three/disable-frustum-culling";
import { valueNoiseChunk } from "../../shaders/lighting-chunks";
import lightDotFragment from "../shaders/light-dot.frag.glsl";
import type { StrengthSymbol, SymbolFrame, SymbolOptions } from "../StrengthSymbol";
import { symbolGlowOptions, symbolPanelOptions } from "../symbol-material-options";
import {
  createDustGeometry,
  createEyelidsGeometry,
  createFindingsGeometry,
  createIrisGeometry,
  createReticleGeometry,
} from "./eye-geometries";
import { EyeMovement } from "./EyeMovement";
import eyeDustVertex from "./shaders/eye-dust.vert.glsl";
import eyeShapeChunk from "./shaders/eye-shape.chunk.glsl";
import eyeballFragment from "./shaders/eyeball.frag.glsl";
import eyeballVertex from "./shaders/eyeball.vert.glsl";
import eyelidsVertex from "./shaders/eyelids.vert.glsl";
import findingsFragment from "./shaders/findings.frag.glsl";
import findingsVertex from "./shaders/findings.vert.glsl";
import irisFibersVertex from "./shaders/iris-fibers.vert.glsl";
import lightLineFragment from "./shaders/light-line.frag.glsl";
import reticleFragment from "./shaders/reticle.frag.glsl";
import reticleVertex from "./shaders/reticle.vert.glsl";

interface Reticle {
  ring: LineSegments;
  spinSpeed: number;
}

/** Atenção a detalhe: um olho que acompanha o visitante, varre a cena e corrige o que encontra. */
export class EyeSymbol implements StrengthSymbol {
  readonly object = new Group();
  readonly scale = 11.4;
  private readonly uniforms;
  private readonly movement = new EyeMovement();
  private readonly reticles: Reticle[];

  constructor({ time, pixelScale, isCompact }: SymbolOptions) {
    this.uniforms = {
      uTime: time,
      uPixelScale: pixelScale,
      uFormation: { value: 0 },
      uGaze: { value: new Vector2() },
      uBlink: { value: 0 },
      uPupil: { value: 0.15 },
      /** Posição horizontal da linha que varre o olho. */
      uScan: { value: -1.3 },
    };
    const random = createSeededRandom(91);
    const iris = createIrisGeometry(isCompact ? 180 : 320, random);
    const eyelids = createEyelidsGeometry(isCompact ? 12 : 18, random);
    this.reticles = [
      {
        ring: this.createReticle(createReticleGeometry(0.98, 120, 0.05), [0.13, 0.27, 0.54]),
        spinSpeed: 0.1,
      },
      {
        ring: this.createReticle(createReticleGeometry(1.13, 72, 0.035), [0.22, 0.16, 0.42]),
        spinSpeed: -0.07,
      },
    ];
    this.object.add(
      this.createEyeball(),
      this.createLines(iris, irisFibersVertex, 4),
      this.createLines(eyelids, eyelidsVertex, 5),
      ...this.reticles.map(({ ring }) => ring),
      this.createFindings(createFindingsGeometry(isCompact ? 5 : 7, random)),
      this.createDust(createDustGeometry(isCompact ? 120 : 240, random)),
    );
    disableFrustumCulling(this.object);
  }

  update(frame: SymbolFrame): void {
    const { time, formation, prefersReducedMotion } = frame;
    const { uFormation, uGaze, uBlink, uPupil, uScan } = this.uniforms;
    this.movement.update(frame);
    uFormation.value = formation;
    uGaze.value.set(this.movement.gaze.x, this.movement.gaze.y);
    uBlink.value = this.movement.getBlink(frame);
    uPupil.value = 0.145 + 0.022 * Math.sin(time * 0.8) + 0.012 * Math.sin(time * 2.1);
    uScan.value = prefersReducedMotion ? 1.5 : -1.5 + ((time * 0.26) % 4.6);

    this.reticles.forEach(({ ring, spinSpeed }) => {
      ring.rotation.set(
        0.18 * Math.sin(time * 0.3 + spinSpeed * 9),
        0.22 * Math.cos(time * 0.26),
        prefersReducedMotion ? 0 : time * spinSpeed,
      );
    });
  }

  private createEyeball(): Mesh {
    const eyeball = new Mesh(
      new PlaneGeometry(2.4, 1.4),
      new ShaderMaterial({
        ...symbolPanelOptions,
        uniforms: this.uniforms,
        vertexShader: eyeballVertex,
        fragmentShader: eyeShapeChunk + valueNoiseChunk + eyeballFragment,
      }),
    );
    eyeball.renderOrder = 3;
    return eyeball;
  }

  private createLines(geometry: BufferGeometry, vertex: string, renderOrder: number): LineSegments {
    const lines = new LineSegments(
      geometry,
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: this.uniforms,
        vertexShader: eyeShapeChunk + vertex,
        fragmentShader: lightLineFragment,
      }),
    );
    lines.renderOrder = renderOrder;
    return lines;
  }

  private createReticle(geometry: BufferGeometry, color: [number, number, number]): LineSegments {
    const reticle = new LineSegments(
      geometry,
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: { ...this.uniforms, uColor: { value: new Color(...color) } },
        vertexShader: reticleVertex,
        fragmentShader: reticleFragment,
      }),
    );
    reticle.renderOrder = 5;
    return reticle;
  }

  private createFindings(geometry: BufferGeometry): Points {
    const findings = new Points(
      geometry,
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: this.uniforms,
        vertexShader: eyeShapeChunk + findingsVertex,
        fragmentShader: findingsFragment,
      }),
    );
    findings.renderOrder = 6;
    return findings;
  }

  private createDust(geometry: BufferGeometry): Points {
    return new Points(
      geometry,
      new ShaderMaterial({
        ...symbolGlowOptions,
        uniforms: this.uniforms,
        vertexShader: eyeDustVertex,
        fragmentShader: lightDotFragment,
      }),
    );
  }
}
