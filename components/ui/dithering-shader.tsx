"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type DitherShape = "wave" | "swirl" | "dots";
type DitherType = "4x4" | "8x8";

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace("#", "");
  const full =
    raw.length === 3
      ? raw
          .split("")
          .map((c) => c + c)
          .join("")
      : raw;
  const n = Number.parseInt(full, 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_back;
uniform vec3 u_front;
uniform float u_px;
uniform float u_speed;
uniform float u_shape;

float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}

float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

float bayer8(vec2 a) {
  return bayer4(0.5 * a) * 0.25 + bayer2(a);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 pixel = floor(gl_FragCoord.xy / max(u_px, 1.0));
  float t = u_time * u_speed;
  float field = 0.5;
  if (u_shape < 0.5) {
    field = 0.5 + 0.5 * sin(uv.x * 7.2 + uv.y * 2.4 + t * 1.6)
      * cos(uv.y * 5.0 - t * 0.9);
  } else if (u_shape < 1.5) {
    vec2 c = uv - 0.5;
    field = 0.5 + 0.5 * sin(length(c) * 14.0 - t * 2.0 + atan(c.y, c.x) * 3.0);
  } else {
    field = 0.5 + 0.5 * sin(uv.x * 18.0 + t) * sin(uv.y * 18.0 - t);
  }
  float n = bayer8(pixel);
  float k = step(n, clamp(field * 0.92 + 0.04, 0.0, 1.0));
  gl_FragColor = vec4(mix(u_back, u_front, k), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function DitheringShader({
  shape = "wave",
  type = "8x8",
  colorBack = "#3D3A8C",
  colorFront = "#F2896B",
  pxSize = 3,
  speed = 0.6,
  className,
}: {
  shape?: DitherShape;
  type?: DitherType;
  colorBack?: string;
  colorFront?: string;
  pxSize?: number;
  speed?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  void type;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
    });
    if (!gl) return;
    canvas.style.opacity = "0";

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uBack = gl.getUniformLocation(program, "u_back");
    const uFront = gl.getUniformLocation(program, "u_front");
    const uPx = gl.getUniformLocation(program, "u_px");
    const uSpeed = gl.getUniformLocation(program, "u_speed");
    const uShape = gl.getUniformLocation(program, "u_shape");

    const back = hexToRgb(colorBack);
    const front = hexToRgb(colorFront);
    const shapeId = shape === "wave" ? 0 : shape === "swirl" ? 1 : 2;

    const resize = () => {
      const parent = canvas.parentElement;
      const box = parent?.getBoundingClientRect();
      const w = box?.width || parent?.clientWidth || canvas.clientWidth;
      const h = box?.height || parent?.clientHeight || canvas.clientHeight;
      if (w < 2 || h < 2) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      return true;
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
    });
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("resize", resize);

    let frame = 0;
    const start = performance.now();
    const draw = (now: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform3f(uBack, back[0], back[1], back[2]);
      gl.uniform3f(uFront, front[0], front[1], front[2]);
      gl.uniform1f(uPx, pxSize * Math.min(window.devicePixelRatio || 1, 2));
      gl.uniform1f(uSpeed, speed);
      gl.uniform1f(uShape, shapeId);
      if (canvas.width > 2 && canvas.height > 2) {
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        canvas.style.opacity = "1";
      } else {
        resize();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      ro.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [colorBack, colorFront, pxSize, speed, shape]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 block h-full w-full transform-gpu", className)}
      aria-hidden
    />
  );
}
