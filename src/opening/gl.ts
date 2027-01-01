/* What the film needs from WebGL 2, and nothing more: programs, grey pictures, and corners to draw. */
export type GL = WebGL2RenderingContext;

export function must<T>(x: T | null | undefined, what: string): T {
  if (x == null) throw new Error(`webgl: ${what}`);
  return x;
}

export interface Program {
  use: () => void;
  put: (name: string, ...v: number[]) => void;
  /** An array of vec4. */
  fours: (name: string, v: number[]) => void;
  look: (name: string, unit: number, picture: WebGLTexture) => void;
}

export function program(gl: GL, vertex: string, fragment: string): Program {
  const made = must(gl.createProgram(), 'program');
  const part = (kind: number, source: string) => {
    const shader = must(gl.createShader(kind), 'shader');
    gl.shaderSource(shader, `#version 300 es\nprecision highp float;\nprecision highp sampler2D;\n${source}`);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  };
  part(gl.VERTEX_SHADER, vertex);
  part(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(made);
  const places = new Map<string, WebGLUniformLocation | null>();
  const place = (name: string) => {
    let at = places.get(name);
    if (at === undefined) { at = gl.getUniformLocation(made, name); places.set(name, at); }
    return at;
  };
  let checked = false;
  return {
    use: () => {
      // asked only at the first use: until then the graphics card compiles both programs side by side
      if (!checked && !gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(`webgl: ${gl.getProgramInfoLog(made) ?? ''} ${(gl.getAttachedShaders(made) ?? []).map((s) => gl.getShaderInfoLog(s) ?? '').join(' ')}`);
      checked = true;
      gl.useProgram(made);
    },
    put: (name, a = 0, b, c, d) => {
      const at = place(name);
      if (b === undefined) gl.uniform1f(at, a);
      else if (c === undefined) gl.uniform2f(at, a, b);
      else if (d === undefined) gl.uniform3f(at, a, b, c);
      else gl.uniform4f(at, a, b, c, d);
    },
    fours: (name, v) => gl.uniform4fv(place(name), v),
    look: (name, unit, picture) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, picture); gl.uniform1i(place(name), unit); },
  };
}

/** A grey picture, one byte to a point; with `fine`, sharp at any distance. */
export function grey(gl: GL, from: TexImageSource, fine = true): WebGLTexture {
  const made = must(gl.createTexture(), 'texture');
  gl.bindTexture(gl.TEXTURE_2D, made);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, from);
  if (fine) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, fine ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return made;
}

/** Corners with their numbers, `sizes` of them to each attribute, drawn as triangles. */
export interface Shape { draw: () => void; fill: (v: Float32Array) => void }
export function shape(gl: GL, sizes: number[], corners: Float32Array): Shape {
  const array = must(gl.createVertexArray(), 'vertex array'), buffer = must(gl.createBuffer(), 'buffer'), stride = sizes.reduce((a, b) => a + b, 0);
  gl.bindVertexArray(array);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, corners, gl.DYNAMIC_DRAW);
  let at = 0;
  sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, at * 4); at += n; });
  gl.bindVertexArray(null);
  let have = corners.length / stride;
  return {
    draw: () => { if (!have) return; gl.bindVertexArray(array); gl.drawArrays(gl.TRIANGLES, 0, have); },
    fill: (v) => { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); have = v.length / stride; },
  };
}
