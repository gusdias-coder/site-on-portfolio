// Render only during a change of project. The regular image is always underneath.
function liquidTransition(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return;
  const program = gl.createProgram();
  const vertex = `#version 300 es
 out vec2 uv;
 void main(){
 vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
 uv=vec2(p.x,1.-p.y);
 gl_Position=vec4(p*2.-1.,0.,1.);
 }`;
  const fragment = `#version 300 es
 precision highp float;
 uniform sampler2D beforeImage,afterImage;
 uniform float amount;
 in vec2 uv;
 out vec4 color;
 void main(){
 float x=uv.x+.09*sin(uv.y*5.+amount*4.)+.08*cos(uv.y*8.-amount*3.);
 float d=x-mix(-.55,1.55,amount);
 float lens=exp(-d*d*28.);
 vec2 bend=vec2(.09,.032*cos(uv.y*10.))*lens;
 vec3 a=texture(beforeImage,uv-bend).rgb;
 vec3 b=texture(afterImage,uv+bend).rgb;
 color=vec4(mix(b,a,smoothstep(-.11,.11,d))+.15*lens,1.);
 }`;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const amount = gl.getUniformLocation(program, "amount");
  for (const [i, name] of ["beforeImage", "afterImage"].entries()) {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
  }
  let raf;
  function stop() {
    cancelAnimationFrame(raf);
    canvas.hidden = true;
  }
  document.addEventListener("motionchange", stop);
  canvas.onwebglcontextlost = stop;
  return (from, to) => {
    stop();
    if (gl.isContextLost() || !from.naturalWidth || !to.naturalWidth) return;
    for (const [i, image] of [from, to].entries()) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
    }
    const start = performance.now();
    function paint(now) {
      const fraction = (now - start) / 770;
      if (fraction >= 1) {
        stop();
        return;
      }
      gl.uniform1f(amount, fraction);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.hidden = false;
      raf = requestAnimationFrame(paint);
    }
    paint(start);
  };
}
