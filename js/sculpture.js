// A closed, twisted tube. Both the normals and the lighting move with the mesh.
const vertex = `#version 300 es
in vec2 uv;
uniform vec3 pose;
out vec3 n, pos;
out vec2 st;
mat2 rot(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 path(float t){
 float a=2.*t;
 return vec3(sin(t)+2.*sin(a),cos(t)-2.*cos(a),-1.12*sin(3.*t+0.22*sin(pose.z)));
}
vec3 surface(vec2 v){
 float t=v.x;
 vec3 center=path(t), tangent=normalize(path(t+.002)-path(t-.002));
 vec3 axis=normalize(cross(tangent,vec3(0,0,1)));
 vec3 up=cross(axis,tangent);
 float a=v.y+2.*t+.3*cos(3.*t+pose.z);
 float r=.80+.16*sin(3.*t+pose.z)+.065*cos(3.*v.y+2.*t);
 vec2 xy=rot(a)*vec2(1.,0.);
 return center+r*(axis*xy.x+up*xy.y);
}
vec3 turn(vec3 p){
 p.xy=rot(.43+.23*sin(pose.z*.69))*p.xy;
 p.yz=rot(pose.x)*p.yz;
 p.xz=rot(pose.y)*p.xz;
 return p;
}
void main(){
 st=uv;
 pos=turn(surface(uv));
 vec2 h=vec2(.0015,0.);
 n=turn(normalize(cross(surface(uv+h.xy)-surface(uv-h.xy),surface(uv+h.yx)-surface(uv-h.yx))));
 gl_Position=vec4(pos.xy/4.15,-pos.z*.13,1.-pos.z*.04);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 n,pos;
in vec2 st;
out vec4 color;
float strip(float x,float w,float edge){return 1.-smoothstep(w,w+edge,abs(x));}
void main(){
 vec3 N=normalize(n);
 vec3 eye=normalize(vec3(0,0,25)-pos);
 if(dot(N,eye)<0.)N=-N;
 vec3 r=reflect(-eye,N);
 float rim=pow(1.-max(0.,dot(N,eye)),2.5);
 float f=dot(r,normalize(vec3(-.38,.91,.24)))+.11*sin(pos.x+pos.y);
 float g=dot(r,normalize(vec3(.68,.4,-.6)));
 float b=dot(r,normalize(vec3(.55,-.4,.7)));
 vec3 blue=vec3(.035,.21,1.);
 vec3 ice=vec3(.54,.82,1.);
 vec3 c=vec3(.009,.026,.10);
 c+=blue*(.15+.82*strip(f+.39,.14,.54)+.68*strip(g-.76,.18,.34));
 c=mix(c,vec3(.012,.022,.074),strip(f-.24,.12,.22)*.92);
 c+=blue*strip(f-.6,.16,.13);
 c+=ice*(strip(f-.66,.018,.154)+.8*strip(f-.46,.001,.029));
 c+=vec3(.95,.99,1.)*strip(f-.73,.024,.041);
 c+=ice*strip(g+.78,.008,.066);
 c+=vec3(.53,.57,1.)*strip(b-.76,.01,.068)*smoothstep(-.5,.52,r.y);
 c+=vec3(.27,.12,.78)*strip(f+.89,.02,.09);
 float thread=st.y*103.+st.x*82.+sin(st.x*3.)*12.;
 float lines=pow(.5+.5*sin(thread),5.)*smoothstep(.04,.36,abs(sin(st.y*2.+st.x)));
 c*=1.-.38*lines;
 c+=ice*.17*lines;
 c*=smoothstep(-3.7,1.25,pos.z)*.81+.26;
 c+=rim*(ice*.55+blue*.35);
 color=vec4(c,1.);
}`;

function sculpture(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  // Reduce fill rate on software renderers and devices with limited memory.
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const compact =
    navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4 ||
    (debug &&
      /swiftshader|llvmpipe/i.test(
        gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      ));
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const points = [],
    indices = [],
    rows = compact ? 144 : 256,
    cols = compact ? 48 : 80;
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      points.push((i / rows) * 2 * Math.PI, (j / cols) * 2 * Math.PI);
      const a = i * (cols + 1) + j,
        b = a + cols + 1;
      if (i < rows && j < cols) indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  function buffer(target, array) {
    gl.bindBuffer(target, gl.createBuffer());
    gl.bufferData(target, array, gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER, new Float32Array(points));
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const uv = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const pose = gl.getUniformLocation(program, "pose");
  let time = 0,
    prev = 0,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    start,
    visible = false,
    raf;
  const paused = () =>
    reduced.matches || document.querySelector("dialog[open]");
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(
      pose,
      0.21 + x + 0.32 * Math.sin(time * 0.57),
      -0.29 + y + 0.52 * Math.sin(time * 0.46),
      time * 1.1,
    );
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
  }
  function animate(now) {
    if (!visible || paused() || document.hidden) return;
    raf = requestAnimationFrame(animate);
    if (now - prev < (compact ? 65 : 15)) return;
    time += Math.min(now - prev, 60) * 0.001;
    prev = now;
    x += (dx - x) * 0.115;
    y += (dy - y) * 0.115;
    draw();
  }
  function refresh() {
    cancelAnimationFrame(raf);
    if (!paused() && visible && !document.hidden)
      raf = requestAnimationFrame(animate);
  }
  new ResizeObserver(() => {
    canvas.width = canvas.height = Math.min(
      compact ? 380 : 1024,
      Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 1.6)),
    );
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  document.addEventListener("visibilitychange", refresh);
  reduced.addEventListener("change", refresh);
  for (const dialog of document.querySelectorAll("dialog"))
    new MutationObserver(refresh).observe(dialog, {
      attributes: true,
      attributeFilter: ["open"],
    });
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    start = [e.clientX, e.clientY, dx, dy];
  };
  canvas.onpointermove = (e) => {
    if (!start) return;
    dx = start[2] - (e.clientY - start[1]) * 0.009;
    dy = start[3] + (e.clientX - start[0]) * 0.009;
    if (paused()) {
      x = dx;
      y = dy;
      draw();
    }
  };
  canvas.onlostpointercapture = () => {
    start = null;
  };
  canvas.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
      return;
    e.preventDefault();
    dy += e.key === "ArrowLeft" ? -0.3 : e.key === "ArrowRight" ? 0.3 : 0;
    dx += e.key === "ArrowUp" ? -0.3 : e.key === "ArrowDown" ? 0.3 : 0;
    if (paused()) {
      x = dx;
      y = dy;
      draw();
    }
  };
  canvas.onwebglcontextlost = () => {
    visible = false;
    refresh();
    canvas.hidden = true;
  };
  canvas.hidden = false;
  return true;
}
// The canvas starts hidden to keep the poster visible until WebGL is ready.
// Initialize from the visible hero, never wait on the hidden canvas to intersect.
const knot = document.querySelector("#knot");
const knotArt = knot?.closest(".art");
let knotStarted = false;
function startKnot() {
  if (!knot || !knotArt || knotStarted || reduced.matches) return;
  // Initialization is synchronous and keeps the original poster on failure.
  try {
    knotStarted = Boolean(sculpture(knot));
  } catch (error) {
    knot.hidden = true;
    console.warn("Site.on: using the animated sculpture poster.", error);
  }
}
if (knotArt) {
  // Start eagerly, restoring the original entrance and drag interaction.
  startKnot();
  reduced.addEventListener("change", () => {
    if (!reduced.matches) startKnot();
  });
}
