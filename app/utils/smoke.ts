const vertexSource = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentSource = `
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform float energy;
uniform vec2 origin;
uniform float age;

float hash(vec2 point) {
  point = fract(point * vec2(123.34, 456.21));
  point += dot(point, point + 45.32);
  return fract(point.x * point.y);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 local = fract(point);
  vec2 blend = local * local * (3.0 - 2.0 * local);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
    blend.y);
}

float turbulence(vec2 point) {
  float value = 0.0;
  float weight = 0.5;
  for (int octave = 0; octave < 5; octave++) {
    value += weight * noise(point);
    point = mat2(1.6, 1.2, -1.2, 1.6) * point;
    weight *= 0.5;
  }
  return value;
}

vec3 neon(float position) {
  vec3 lime = vec3(0.64, 0.97, 0.0);
  vec3 green = vec3(0.05, 0.96, 0.54);
  vec3 cyan = vec3(0.0, 0.91, 1.0);
  return position < 0.5 ? mix(lime, green, position * 2.0) : mix(green, cyan, position * 2.0 - 1.0);
}

void main() {
  vec2 screen = gl_FragCoord.xy / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 point = vec2(screen.x * aspect, screen.y) * 1.9;
  float drift = time * 0.045;
  vec2 warp = vec2(
    turbulence(point + vec2(drift, -drift * 1.6)),
    turbulence(point + vec2(5.2 - drift, 1.3 - drift * 1.2)));
  float body = turbulence(point + warp * 2.4 + vec2(drift * 0.6, -drift * 2.0));
  float strands = 1.0 - abs(2.0 * turbulence(point * 1.7 + warp * 3.4 + vec2(-drift, -drift * 2.6)) - 1.0);
  float wisps = smoothstep(0.38, 0.84, body + (warp.x - 0.5) * 0.55);
  wisps *= 0.35 + 1.05 * pow(strands, 5.0);
  float band = exp(-pow((screen.y - 0.52 - (warp.y - 0.5) * 0.5) * 3.2, 2.0));
  float floorGlow = exp(-screen.y * 3.4);
  float density = wisps * (band * 0.75 + floorGlow * 0.9 + 0.1) * energy;

  vec2 offset = (screen - origin) * vec2(aspect, 1.0);
  float distanceToOrigin = length(offset);
  float radius = 0.05 + age * 0.42;
  float edge = distanceToOrigin + (body - 0.5) * 0.34;
  float puff = smoothstep(radius, radius * 0.35, edge) * exp(-age * 1.7) * smoothstep(0.0, 0.08, age);
  density += puff * (0.45 + wisps * 1.3);

  float hue = clamp(screen.x * 0.95 + (warp.x - 0.5) * 0.55, 0.0, 1.0);
  vec3 color = neon(hue) * density;
  color += vec3(0.7, 1.0, 0.95) * pow(density, 3.0) * 0.16;
  gl_FragColor = vec4(color, clamp(density, 0.0, 1.0));
}`;

const renderScale = 0.5;
const frameDuration = 1000 / 60;
const frameTolerance = 2;
const quietAge = 100;

export interface Smoke {
  setEnergy(energy: number): void;
  setResting(resting: boolean): void;
  burst(x: number, y: number): void;
  dispose(): void;
}

function compile(context: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = context.createShader(type)!;
  context.shaderSource(shader, source);
  context.compileShader(shader);
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
    throw new Error(context.getShaderInfoLog(shader) ?? "The smoke shader could not be compiled");
  }

  return shader;
}

export function createSmoke(screen: HTMLCanvasElement): Smoke | null {
  const canvas = document.createElement("canvas");
  const surface = screen.getContext("2d");
  const context = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!context || !surface) {
    return null;
  }

  const program = context.createProgram()!;
  context.attachShader(program, compile(context, context.VERTEX_SHADER, vertexSource));
  context.attachShader(program, compile(context, context.FRAGMENT_SHADER, fragmentSource));
  context.linkProgram(program);
  context.useProgram(program);
  context.bindBuffer(context.ARRAY_BUFFER, context.createBuffer());
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW);
  const position = context.getAttribLocation(program, "position");
  context.enableVertexAttribArray(position);
  context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);

  const uniform = (name: string) => context.getUniformLocation(program, name);
  const uniforms = {
    resolution: uniform("resolution"),
    time: uniform("time"),
    energy: uniform("energy"),
    origin: uniform("origin"),
    age: uniform("age"),
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let targetEnergy = 0.4;
  let energy = 0;
  let clock = 40;
  let age = quietAge;
  let origin: [number, number] = [0, 0];
  let previous = 0;
  let frame = 0;
  let resting = false;

  function draw() {
    context!.viewport(0, 0, canvas.width, canvas.height);
    context!.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    context!.uniform1f(uniforms.time, clock);
    context!.uniform1f(uniforms.energy, energy);
    context!.uniform2f(uniforms.origin, origin[0], origin[1]);
    context!.uniform1f(uniforms.age, age);
    context!.drawArrays(context!.TRIANGLES, 0, 3);
    surface!.globalCompositeOperation = "copy";
    surface!.drawImage(canvas, 0, 0);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = now - previous;
    if (elapsed < frameDuration - frameTolerance) {
      return;
    }

    previous = now;
    const seconds = Math.min(elapsed / 1000, 0.1);
    clock += seconds;
    age = Math.min(age + seconds, quietAge);
    energy += (targetEnergy - energy) * Math.min(seconds * 1.4, 1);
    draw();
  }

  function schedule() {
    cancelAnimationFrame(frame);
    if (still) {
      energy = targetEnergy;
      draw();
    } else if (!resting) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    canvas.width = Math.max(1, Math.round(window.innerWidth * renderScale));
    canvas.height = Math.max(1, Math.round(window.innerHeight * renderScale));
    screen.width = canvas.width;
    screen.height = canvas.height;
    draw();
  }

  window.addEventListener("resize", resize);
  resize();
  schedule();

  return {
    setEnergy(next) {
      targetEnergy = next;
      if (still) {
        schedule();
      }
    },
    setResting(next) {
      resting = next;
      schedule();
    },
    burst(x, y) {
      if (!still) {
        origin = [x / window.innerWidth, 1 - y / window.innerHeight];
        age = 0;
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      context.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
