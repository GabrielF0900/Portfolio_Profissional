import { Group, Mesh, QuadraticBezierCurve3, ShaderMaterial, TubeGeometry, Vector3, type IUniform } from "three";
import { additiveMaterialOptions } from "@/shared/three/additive-material-options";
import { clamp } from "@/shared/math/interpolation";
import type { StationContext } from "@/shared/three/station/station-context";
import coreSparkFragment from "./shaders/core-spark.frag.glsl";
import coreSparkVertex from "./shaders/core-spark.vert.glsl";

const SPARK_COUNT = 4;
const FLIGHT_SECONDS = 0.8;
const CYCLE_SECONDS = 1.5;

interface Spark {
  mesh: Mesh<TubeGeometry, ShaderMaterial>;
  elapsed: number;
}

/** Arcos curtos de eletricidade que saltam da casca do núcleo. */
export class CoreSparks {
  readonly object = new Group();
  private readonly sparks: readonly Spark[];

  constructor({ uniforms }: StationContext, opacity: IUniform<number>) {
    const arc = new TubeGeometry(
      new QuadraticBezierCurve3(
        new Vector3(0.4, 0, 0),
        new Vector3(0.66, 0.26, 0),
        new Vector3(0.22, 0.34, 0.05),
      ),
      22,
      0.0065,
      5,
    );
    this.sparks = Array.from({ length: SPARK_COUNT }, (_, index) => {
      const mesh = new Mesh(
        arc,
        new ShaderMaterial({
          ...additiveMaterialOptions,
          uniforms: {
            uTime: uniforms.uTime,
            uOpacity: opacity,
            uProgress: { value: 0 },
            uSeed: { value: index * 3.7 },
          },
          vertexShader: coreSparkVertex,
          fragmentShader: coreSparkFragment,
        }),
      );
      mesh.renderOrder = 4;
      this.object.add(mesh);
      return { mesh, elapsed: index * 0.9 };
    });
  }

  update(deltaSeconds: number, isActive: boolean): void {
    for (const spark of this.sparks) {
      const { mesh } = spark;
      spark.elapsed += deltaSeconds;
      if (spark.elapsed > CYCLE_SECONDS) {
        spark.elapsed = -0.4 - Math.random() * 1.6;
        const turn = () => Math.random() * Math.PI * 2;
        mesh.rotation.set(turn(), turn(), turn());
      }
      const progress = clamp(spark.elapsed / FLIGHT_SECONDS);
      mesh.material.uniforms.uProgress.value = progress;
      mesh.visible = isActive && progress > 0 && progress < 1;
    }
  }
}
