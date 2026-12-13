/** Shared GLSL: simplex noise (Ashima/McEwan, MIT) and the procedural studio environment used for chrome reflections. */
export const noiseGLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const envGLSL = /* glsl */ `
uniform float uLightAngle; uniform float uLightPower; uniform vec3 uAccent;
// Procedural studio: obsidian dome, a blue horizon band, two strip softboxes and a cyan kicker.
vec3 studioEnv(vec3 r){
  float y = r.y;
  vec3 col = mix(vec3(0.002,0.006,0.02), vec3(0.015,0.05,0.14), smoothstep(-0.6,0.9,y));
  col += vec3(0.25,0.55,1.0) * exp(-pow((y-0.02)*5.5,2.0)) * 0.55;
  float a = atan(r.z, r.x) + uLightAngle;
  float box1 = smoothstep(0.90,0.965,cos(a-0.55)) * smoothstep(0.05,0.35,y) * (1.0-smoothstep(0.75,0.95,y));
  float box2 = smoothstep(0.93,0.985,cos(a+2.3)) * smoothstep(-0.35,0.0,y) * (1.0-smoothstep(0.45,0.75,y));
  float top  = smoothstep(0.82,0.98,y);
  col += vec3(0.92,0.97,1.0) * box1 * 3.2 * uLightPower;
  col += uAccent * box2 * 2.6 * uLightPower;
  col += vec3(0.55,0.8,1.0) * top * 1.1 * uLightPower;
  col += vec3(0.0,0.35,0.7) * smoothstep(0.7,1.0,-y) * 0.5;
  return col;
}
`;

/** Full-screen composite: renders the fluid as a thin refractive liquid-metal film over an engineered backdrop. */
export const compositeVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;

export const compositeFrag = /* glsl */ `
varying vec2 vUv;
uniform sampler2D uDye; uniform sampler2D uVel;
uniform vec2 uRes; uniform vec2 uDyeTexel; uniform float uTime;
uniform float uBloom; uniform float uRefr; uniform float uRefl; uniform float uScroll; uniform vec2 uMono;
${envGLSL}
float H(vec2 uv){ vec3 d = texture2D(uDye, uv).rgb; return dot(d, vec3(0.25, 0.5, 0.25)); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

vec3 backdrop(vec2 uv, float asp){
  vec2 c = uv - vec2(uMono.x, uMono.y);
  float rr = length(vec2(c.x * asp, c.y));
  vec3 base = mix(vec3(0.004,0.008,0.022), vec3(0.006,0.03,0.09), smoothstep(1.2, 0.0, rr));
  base += vec3(0.0,0.10,0.30) * exp(-rr*rr*5.0) * 0.6;
  // engineering grid: hairlines with perspective-less fade
  vec2 g = vec2(uv.x * asp, uv.y) * 14.0 + vec2(0.0, uScroll * 3.0);
  vec2 f = abs(fract(g) - 0.5);
  float line = max(smoothstep(0.485, 0.5, f.x), smoothstep(0.485, 0.5, f.y));
  base += vec3(0.25,0.55,0.95) * line * 0.07 * smoothstep(1.4, 0.2, rr);
  return base;
}

void main(){
  vec2 uv = vUv; float asp = uRes.x / uRes.y;
  vec2 e = uDyeTexel * 1.6;
  float h = H(uv);
  float hl = H(uv - vec2(e.x,0.0)), hr = H(uv + vec2(e.x,0.0)), ht = H(uv + vec2(0.0,e.y)), hb = H(uv - vec2(0.0,e.y));
  vec2 g = vec2(hr - hl, ht - hb);
  vec3 n = normalize(vec3(-g * 5.5 * uRefl, 1.0));
  vec2 vel = texture2D(uVel, uv).xy;
  float speed = length(vel);

  // optical distortion + subtle chromatic dispersion of the backdrop seen through the liquid film
  vec2 off = -g * (0.8 * uRefr) * (0.6 + h);
  vec3 bg;
  bg.r = backdrop(uv + off * 0.97, asp).r;
  bg.g = backdrop(uv + off * 1.00, asp).g;
  bg.b = backdrop(uv + off * 1.03, asp).b;

  // liquid-metal film shading
  float cover = smoothstep(0.015, 0.4, h);
  vec3 R = normalize(vec3(n.xy * 3.2, 0.55));
  vec3 env = studioEnv(R);
  float ndv = clamp(n.z, 0.0, 1.0);
  float fres = 0.18 + 0.82 * pow(1.0 - ndv, 3.0);
  vec3 tint = mix(vec3(0.0,0.45,1.0), vec3(0.55,0.95,1.0), clamp(h * 0.6, 0.0, 1.0));
  vec3 film = env * (0.25 + 0.75 * fres) * vec3(0.8, 0.92, 1.0);
  film += tint * (0.05 + 0.14 * h);
  float gm = length(g);
  film += vec3(0.7,0.95,1.0) * smoothstep(0.004, 0.05, gm) * 0.45 * uRefl; // crisp specular rims on ridges
  film += vec3(0.0,0.6,1.0) * clamp(speed * 0.004, 0.0, 0.5) * cover; // kinetic energy shimmer
  vec3 col = mix(bg, film / (1.0 + film * 0.6), cover * 0.9);

  // multi-scale bloom taken straight from the fluid thickness field
  vec3 bl = vec3(0.0);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398;
    vec2 d = vec2(cos(a), sin(a));
    bl += texture2D(uDye, uv + d * uDyeTexel * 7.0).rgb + texture2D(uDye, uv + d * uDyeTexel * 18.0).rgb * 0.7;
  }
  col += bl / 8.0 * vec3(0.10,0.42,0.9) * uBloom * 0.55;

  // vignette, grain, soft tone shaping
  float vig = smoothstep(1.25, 0.25, length((uv - 0.5) * vec2(asp * 0.8, 1.0)));
  col *= mix(0.55, 1.0, vig);
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (1.5 / 255.0);
  col = col / (1.0 + col * 0.35);
  gl_FragColor = vec4(col, 1.0);
}`;

/** Liquid-metal MK monogram: dense strokes deformed on the GPU, with analytically re-derived normals. */
export const monoVert = /* glsl */ `
uniform float uTime; uniform float uForm; uniform float uDeform; uniform float uScroll;
uniform vec3 uPointer; uniform float uPointerForce; uniform vec3 uClick; uniform float uRipple;
varying vec3 vWorldPos; varying vec3 vNormalW; varying float vDisp; varying float vForm;
${noiseGLSL}
float easeOut(float x){ return 1.0 - pow(1.0 - clamp(x,0.0,1.0), 3.0); }

vec3 deform(vec3 p, vec3 n, out float disp){
  // liquid -> monogram formation, staggered left-to-right so metal "pours" into the letterforms
  float stagger = (p.x * 0.5 + 0.5) * 0.35 + snoise(p * 0.8) * 0.08;
  float t = easeOut(uForm * 1.45 - stagger);
  vec3 blob = normalize(p + vec3(1e-3)) * 1.25;
  blob += n * snoise(p * 1.4 + vec3(0.0, uTime * 0.18, 0.0)) * 0.11;
  vec3 q = mix(blob, p, t);

  // procedural surface motion: slow 8-15s organic swells + subtle micro ripples
  float nz = snoise(p * 1.25 + vec3(0.0, 0.0, uTime * 0.09));
  float nz2 = snoise(p * 2.8 - vec3(uTime * 0.14, 0.0, 0.0));
  float d = (nz * 0.042 + nz2 * 0.011) * uDeform * (1.0 + (1.0 - t) * 0.75);

  // pointer: metal swells toward the cursor
  vec2 dp = p.xy - uPointer.xy;
  float pd = exp(-dot(dp, dp) * 1.9);
  d += pd * uPointerForce * 0.2 * (0.65 + 0.35 * snoise(p * 2.0 + uTime));

  // click: expanding ripple front travelling across the surface
  float r = length(p.xy - uClick.xy);
  float front = uClick.z * 2.6;
  float w = sin((r - front) * 10.0) * exp(-pow((r - front) * 2.4, 2.0)) * exp(-uClick.z * 1.1);
  d += w * 0.14 * uRipple * step(0.0, uClick.z);

  // scroll: subtle organic sway while preserving true 3D letterform proportions during 360-degree Y rotation
  float tw = uScroll * 0.16 * p.y;
  float cs = cos(tw), sn = sin(tw);
  q.xz = mat2(cs, -sn, sn, cs) * q.xz;
  q.x += sin(p.y * 2.0 + uScroll * 3.14) * uScroll * 0.04;

  disp = d;
  vForm = t;
  return q + n * d;
}

void main(){
  vec3 n0 = normalize(normal);
  vec3 tg = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 bt = cross(n0, tg);
  float d0, d1, d2;
  vec3 P0 = deform(position, n0, d0);
  vec3 P1 = deform(position + tg * 0.032, n0, d1);
  vec3 P2 = deform(position + bt * 0.032, n0, d2);
  vec3 nn = normalize(cross(P1 - P0, P2 - P0));
  if (dot(nn, n0) < 0.0) nn = -nn;
  vDisp = d0;
  vec4 wp = modelMatrix * vec4(P0, 1.0);
  vWorldPos = wp.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nn);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

export const monoFrag = /* glsl */ `
varying vec3 vWorldPos; varying vec3 vNormalW; varying float vDisp; varying float vForm;
uniform sampler2D uDye; uniform vec2 uRes; uniform float uRefl; uniform float uRefr; uniform float uBloom; uniform float uTime;
${envGLSL}
void main(){
  vec3 N = normalize(vNormalW);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);

  // chrome: high base reflectance, blue-biased; blurred by a second lookup for soft anisotropic streaks
  vec3 env = studioEnv(R) * 0.7 + studioEnv(normalize(R + vec3(0.0, 0.18, 0.0))) * 0.3;
  float F = 0.62 + 0.38 * pow(1.0 - ndv, 4.0);
  vec3 metal = (env * 1.9 + vec3(0.02,0.05,0.12)) * F * vec3(0.86, 0.93, 1.0) * uRefl;

  // controlled refraction: sample the live fluid field through the surface normal
  vec2 suv = gl_FragCoord.xy / uRes;
  vec3 seen = texture2D(uDye, suv + N.xy * 0.05 * uRefr).rgb;
  float thick = pow(1.0 - ndv, 1.5);
  metal += seen * vec3(0.5, 0.9, 1.4) * 0.9 * thick * uRefr;

  // thin-film iridescence, restricted to the blue-cyan-violet band
  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.55, 0.65, 0.8) + ndv * 0.9 + vDisp * 2.0));
  metal += irid * vec3(0.05, 0.12, 0.2) * (1.0 - ndv) * 1.6;

  // rim light + formation glow while liquid is still pouring in
  metal += vec3(0.1, 0.8, 1.0) * pow(1.0 - ndv, 3.0) * 0.55;
  metal += vec3(0.1, 0.5, 1.0) * (1.0 - vForm) * 0.25;
  metal += vec3(0.0, 0.4, 1.0) * uBloom * 0.04 * pow(1.0 - ndv, 2.0);

  metal = metal / (1.0 + metal * 0.35);
  gl_FragColor = vec4(metal, 1.0);
}`;
