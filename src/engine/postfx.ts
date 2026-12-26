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
uniform float uPaper;
uniform float uAberration;
uniform float uSharpen;
in vec2 vUv;
out vec4 outColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 sampleScene(vec2 uv) {
  return texture(uTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
}

void main() {
  vec2 uv = vUv;
  vec2 texel = 1.0 / uRes;
  vec2 q = uv - 0.5;
  float r2 = dot(q, q);

  // 极轻微的径向色散：只在画面四角隐约可见，让镜头有玻璃质感
  vec2 ca = q * r2 * uAberration;
  vec3 col = vec3(sampleScene(uv + ca).r, sampleScene(uv).g, sampleScene(uv - ca).b);

  // 轻度反锐化蒙版：让线稿、字缘更清晰，不产生明显白边
  vec2 px = texel * 1.15;
  vec3 nb = sampleScene(uv + vec2(px.x, 0.0))
          + sampleScene(uv - vec2(px.x, 0.0))
          + sampleScene(uv + vec2(0.0, px.y))
          + sampleScene(uv - vec2(0.0, px.y));
  col += (col - nb * 0.25) * uSharpen;

  // 双半径柔光：近层光晕 + 远层薄雾，并带一点暖色 halation
  vec3 b1 = vec3(0.0);
  vec3 b2 = vec3(0.0);
  b1 += sampleScene(uv + vec2( 2.5,  1.5) * texel);
  b1 += sampleScene(uv + vec2(-2.5, -1.5) * texel);
  b1 += sampleScene(uv + vec2( 1.5, -2.5) * texel);
  b1 += sampleScene(uv + vec2(-1.5,  2.5) * texel);
  b1 += sampleScene(uv + vec2( 5.0,  3.5) * texel);
  b1 += sampleScene(uv + vec2(-5.0, -3.5) * texel);
  b1 += sampleScene(uv + vec2( 3.5, -5.0) * texel);
  b1 += sampleScene(uv + vec2(-3.5,  5.0) * texel);
  b1 /= 8.0;
  b2 += sampleScene(uv + vec2( 11.0,   5.0) * texel);
  b2 += sampleScene(uv + vec2(-11.0,  -5.0) * texel);
  b2 += sampleScene(uv + vec2(  5.0, -11.0) * texel);
  b2 += sampleScene(uv + vec2( -5.0,  11.0) * texel);
  b2 += sampleScene(uv + vec2( 16.0,  -4.0) * texel);
  b2 += sampleScene(uv + vec2(-16.0,   4.0) * texel);
  b2 += sampleScene(uv + vec2(  4.0,  16.0) * texel);
  b2 += sampleScene(uv + vec2( -4.0, -16.0) * texel);
  b2 /= 8.0;
  float l1 = dot(b1, vec3(0.299, 0.587, 0.114));
  float l2 = dot(b2, vec3(0.299, 0.587, 0.114));
  vec3 bloom = max(b1 - 0.46, 0.0) * smoothstep(0.46, 0.95, l1) * 1.2
             + max(b2 - 0.52, 0.0) * smoothstep(0.52, 1.0, l2) * 0.75;
  vec3 halation = bloom * vec3(1.10, 0.97, 0.85);
  col += mix(bloom, halation, 0.55) * uBloom;

  // 调色：饱和度 → 对比度 → 轻微 S 曲线高光收束
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, uSaturation);
  col = (col - 0.5) * uContrast + 0.5 + uLift;
  vec3 sc = clamp(col, 0.0, 1.0);
  col = mix(col, sc * sc * (3.0 - 2.0 * sc), 0.12);
  // 冷暗部 / 暖高光
  vec3 shadowTint = vec3(0.95, 0.985, 1.04);
  vec3 highTint = vec3(1.035, 1.005, 0.962);
  col *= mix(shadowTint, highTint, smoothstep(0.14, 0.84, clamp(lum, 0.0, 1.0)));

  // 纸感：低频云斑 + 细纤维，给平涂色块一点手工纸的呼吸
  float mott = vnoise(uv * vec2(21.0, 12.0)) * 0.6 + vnoise(uv * vec2(61.0, 35.0) + 7.3) * 0.4;
  float fiber = vnoise(vec2(uv.x * 900.0 + uv.y * 140.0, uv.y * 420.0));
  float paper = (mott - 0.5) * 0.05 + (fiber - 0.5) * 0.035;
  col *= 1.0 + paper * uPaper;

  // 暗角
  float vig = smoothstep(0.86, 0.24, length(q * vec2(1.04, 0.92)));
  col *= mix(1.0, vig, uVignette);

  // 胶片颗粒：随亮度变化，避免弄脏深黑
  float g = hash12(uv * uRes + vec2(fract(uTime * 7.13) * 311.0, fract(uTime * 3.77) * 173.0)) - 0.5;
  float gw = 0.35 + 0.65 * smoothstep(0.0, 0.45, clamp(lum, 0.0, 1.0));
  col += g * uGrain * gw;

  // 细微抖动，减轻暗部色带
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
  paper?: number;
  aberration?: number;
  sharpen?: number;
}

const UNIFORMS = [
  'uTex',
  'uRes',
  'uTime',
  'uGrain',
  'uVignette',
  'uBloom',
  'uSaturation',
  'uContrast',
  'uLift',
  'uPaper',
  'uAberration',
  'uSharpen',
] as const;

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
      for (const name of UNIFORMS) {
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
      grain = 0.048,
      vignette = 0.44,
      bloom = 0.55,
      saturation = 1.05,
      contrast = 1.05,
      lift = 0.004,
      paper = 1.0,
      aberration = 0.0045,
      sharpen = 0.26,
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
    gl.uniform1f(this.uniforms.uPaper, paper);
    gl.uniform1f(this.uniforms.uAberration, aberration);
    gl.uniform1f(this.uniforms.uSharpen, sharpen);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
