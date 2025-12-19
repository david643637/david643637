export interface SimulationParams {
  boatSpeed: number; // m/s
  riverSpeed: number; // m/s
  angle: number; // degrees, 0 is straight across, negative is upstream, positive downstream
  riverWidth: number; // meters
}

export interface SimulationState {
  x: number;
  y: number;
  time: number;
  isFinished: boolean;
  path: { x: number; y: number }[];
}

export interface Vector2D {
  x: number;
  y: number;
  magnitude: number;
  direction: number; // radians
}