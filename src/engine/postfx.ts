const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uTime;
uniform float uGrain;
uniform float uVignette;
uniform float uBloom;
uniform float uSaturation;
uniform float uContrast;
uniform float uLift;
in vec2 vUv;
out vec4 outColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 sampleScene(vec2 uv) {
  return texture(uTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
}

void main() {
  vec2 uv = vUv;
  vec2 texel = 1.0 / uRes;
  vec3 col = sampleScene(uv);

  // soft, cheap bloom from bright areas
  vec3 bl = vec3(0.0);
  bl += sampleScene(uv + vec2( 3.0,  1.5) * texel).rgb;
  bl += sampleScene(uv + vec2(-3.0, -1.5) * texel).rgb;
  bl += sampleScene(uv + vec2( 1.5, -3.0) * texel).rgb;
  bl += sampleScene(uv + vec2(-1.5,  3.0) * texel).rgb;
  bl += sampleScene(uv + vec2( 6.0,  4.0) * texel).rgb;
  bl += sampleScene(uv + vec2(-6.0, -4.0) * texel).rgb;
  bl += sampleScene(uv + vec2( 4.0, -6.0) * texel).rgb;
  bl += sampleScene(uv + vec2(-4.0,  6.0) * texel).rgb;
  bl /= 8.0;
  float blLum = dot(bl, vec3(0.299, 0.587, 0.114));
  vec3 bloom = max(bl - 0.42, 0.0) * smoothstep(0.42, 0.95, blLum) * 1.35;
  col += bloom * uBloom;

  // grade
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5 + uLift;
  // gentle teal shadows / warm highlights
  vec3 shadowTint = vec3(0.94, 0.985, 1.045);
  vec3 highTint = vec3(1.035, 1.005, 0.955);
  col *= mix(shadowTint, highTint, smoothstep(0.18, 0.82, lum));

  // cinematic vignette
  vec2 q = uv - 0.5;
  float vig = smoothstep(0.82, 0.22, length(q * vec2(1.05, 0.9)));
  col *= mix(1.0, vig, uVignette);

  // film grain (luma-weighted, avoids muddying deep blacks)
  float g = hash12(uv * uRes + vec2(fract(uTime * 7.13) * 311.0, fract(uTime * 3.77) * 173.0)) - 0.5;
  float gw = 0.35 + 0.65 * smoothstep(0.0, 0.45, lum);
  col += g * uGrain * gw;

  // subtle pixel-edge dither
  col += (hash12(uv * uRes + 19.0) - 0.5) / 255.0;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export interface Grade {
  grain?: number;
  vignette?: number;
  bloom?: number;
  saturation?: number;
  contrast?: number;
  lift?: number;
}

export class PostFX {
  readonly available: boolean;
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    canvas.width = 1920;
    canvas.height = 1080;
    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance',
      });
    } catch {
      gl = null;
    }
    if (!gl) {
      this.available = false;
      return;
    }
    try {
      this.gl = gl;
      const vs = this.compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = this.compile(gl, gl.FRAGMENT_SHADER, FRAG);
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link failed');
      this.program = prog;
      gl.useProgram(prog);
      // fullscreen triangle
      const vao = gl.createVertexArray()!;
      gl.bindVertexArray(vao);
      const buf = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      this.vao = vao;
      // texture
      const tex = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      this.texture = tex;
      for (const name of ['uTex', 'uRes', 'uTime', 'uGrain', 'uVignette', 'uBloom', 'uSaturation', 'uContrast', 'uLift']) {
        this.uniforms[name] = gl.getUniformLocation(prog, name);
      }
      gl.uniform1i(this.uniforms.uTex, 0);
      gl.uniform2f(this.uniforms.uRes, 1920, 1080);
      gl.viewport(0, 0, 1920, 1080);
      this.available = true;
    } catch (err) {
      console.warn('WebGL post-processing unavailable, falling back to 2D.', err);
      this.available = false;
      this.gl = null;
    }
  }

  private compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || 'shader compile failed');
    }
    return sh;
  }

  render(source: HTMLCanvasElement | OffscreenCanvas, time: number, grade: Grade = {}): void {
    const gl = this.gl;
    if (!this.available || !gl || !this.program || !this.texture) return;
    const {
      grain = 0.055,
      vignette = 0.42,
      bloom = 0.5,
      saturation = 1.04,
      contrast = 1.045,
      lift = 0.0,
    } = grade;
    gl.viewport(0, 0, 1920, 1080);
    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source as TexImageSource);
    gl.uniform1f(this.uniforms.uTime, time);
    gl.uniform1f(this.uniforms.uGrain, grain);
    gl.uniform1f(this.uniforms.uVignette, vignette);
    gl.uniform1f(this.uniforms.uBloom, bloom);
    gl.uniform1f(this.uniforms.uSaturation, saturation);
    gl.uniform1f(this.uniforms.uContrast, contrast);
    gl.uniform1f(this.uniforms.uLift, lift);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
