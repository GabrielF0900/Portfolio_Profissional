import { Group, type IUniform } from "three";
import { clamp, smoothStep } from "@/shared/math/interpolation";
import { createLightPlane, type LightPlane } from "@/shared/three/station/light-plane";
import type { StationContext } from "@/shared/three/station/station-context";
import type { ArchitectureTrip, ProjectArchitecture } from "../../../domain/project-architecture";
import { architectureColors } from "./architecture-colors";
import { ServiceConnection } from "./ServiceConnection";
import type { ServiceNode } from "./ServiceNode";
import tripLight from "./shaders/trip-light.chunk.glsl";

interface TrafficTrip {
  plan: ArchitectureTrip;
  light: LightPlane;
  /** Ligações percorridas, na ordem. */
  connections: readonly ServiceConnection[];
  nodes: readonly ServiceNode[];
}

const TRAVEL_SECONDS = 0.95;
const PROCESSING_SECONDS = 0.16;
const STEP_SECONDS = TRAVEL_SECONDS + PROCESSING_SECONDS;
const DEPARTURE_PROGRESS = 0.12;
const ARRIVAL_PROGRESS = 0.93;

const getConnectionKey = (from: string, to: string) => `${from}>${to}`;

function findOrThrow<Value>(values: ReadonlyMap<string, Value>, key: string): Value {
  const value = values.get(key);
  if (!value) throw new Error(`Arquitetura sem: ${key}`);
  return value;
}

/** Pedidos em movimento: percorrem as ligações e acendem cada serviço em que chegam. */
export class ArchitectureTraffic {
  readonly object = new Group();
  private readonly connections: ReadonlyMap<string, ServiceConnection>;
  private readonly trips: readonly TrafficTrip[];

  constructor(
    context: StationContext,
    opacity: IUniform<number>,
    architecture: ProjectArchitecture,
    nodes: ReadonlyMap<string, ServiceNode>,
    platformTilt: number,
  ) {
    const positions = new Map(architecture.nodes.map(({ id, position }) => [id, position]));
    this.connections = new Map(
      architecture.connections.map(({ from, to, isControl = false }) => [
        getConnectionKey(from, to),
        new ServiceConnection(context, opacity, {
          from: findOrThrow(positions, from),
          to: findOrThrow(positions, to),
          isControl,
        }),
      ]),
    );
    this.trips = architecture.trips.map((plan) => {
      const light = createLightPlane(context, {
        shape: tripLight,
        color: architectureColors[plan.color],
        size: [0.15, 0.15],
        opacity,
        renderOrder: 6.2,
      });
      light.rotation.x = -platformTilt;
      return {
        plan,
        light,
        nodes: plan.route.map((id) => findOrThrow(nodes, id)),
        connections: plan.route
          .slice(1)
          .map((id, index) =>
            findOrThrow(this.connections, getConnectionKey(plan.route[index], id)),
          ),
      };
    });
    this.object.add(
      ...[...this.connections.values()].map(({ object }) => object),
      ...this.trips.map(({ light }) => light),
    );
  }

  /** Recebe os segundos desde o começo do ciclo, ou null com os pedidos parados. */
  update(cycleTime: number | null): void {
    this.connections.forEach((connection) => connection.clearPulses());
    this.trips.forEach(({ light }) => {
      light.visible = false;
    });
    if (cycleTime === null) return;
    const activeTrips = this.trips.filter(({ plan }) => cycleTime >= plan.startsAt);
    activeTrips.forEach((trip) => this.move(trip, cycleTime - trip.plan.startsAt));
    activeTrips.forEach((trip) => this.fadeTrail(trip, cycleTime - trip.plan.startsAt));
  }

  private move({ plan, light, connections, nodes }: TrafficTrip, elapsed: number): void {
    const step = Math.floor(elapsed / STEP_SECONDS);
    if (step >= connections.length) return;
    const travel = clamp((elapsed - step * STEP_SECONDS) / TRAVEL_SECONDS);
    const progress = smoothStep(travel);
    connections[step].showPulse(progress, plan.color);
    connections[step].getPointAt(progress, light.position);
    light.visible = true;
    if (step === 0 && travel < DEPARTURE_PROGRESS) nodes[0].light(1 - travel * 3);
    if (travel > ARRIVAL_PROGRESS) nodes[step + 1].light(1);
  }

  /** O rastro termina de se apagar na ligação que o pedido acabou de percorrer. */
  private fadeTrail({ plan, connections }: TrafficTrip, elapsed: number): void {
    const previousStep = Math.floor(elapsed / STEP_SECONDS) - 1;
    const connection = connections[previousStep];
    if (!connection?.isIdle) return;
    const secondsSinceArrival = elapsed - previousStep * STEP_SECONDS - TRAVEL_SECONDS;
    connection.showPulse(1 + secondsSinceArrival * 0.5, plan.color);
  }
}
