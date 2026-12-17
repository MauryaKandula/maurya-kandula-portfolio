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
  col += vec3(0.25,0.55,1.0) * exp(-pow(abs(y-0.02)*5.5,2.0)) * 0.55;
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
uniform float uBloom; uniform float uRefr; uniform float uRefl; uniform float uScroll; uniform vec2 uMono; uniform float uDive; uniform float uScatter; uniform float uSediment;
uniform float uBackdrop; uniform float uWave; uniform float uCaustic;
${envGLSL}
float H(vec2 uv){ vec3 d = texture2D(uDye, uv).rgb; return dot(d, vec3(0.25, 0.5, 0.25)); }
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

vec3 backdrop(vec2 uv, float asp){
  vec2 c = uv - vec2(uMono.x, uMono.y);
  float rr = length(vec2(c.x * asp, c.y));
  vec3 base = mix(vec3(0.004,0.008,0.022), vec3(0.006,0.03,0.09), 1.0 - smoothstep(0.0, 1.2, rr));
  base += vec3(0.0,0.10,0.30) * exp(-rr*rr*5.0) * 0.6;
  // engineering grid: hairlines with perspective-less fade
  vec2 g = vec2(uv.x * asp, uv.y) * 14.0 + vec2(0.0, uScroll * 3.0);
  vec2 f = abs(fract(g) - 0.5);
  float line = max(smoothstep(0.485, 0.5, f.x), smoothstep(0.485, 0.5, f.y));
  base += vec3(0.25,0.55,0.95) * line * 0.032 * (1.0 - smoothstep(0.2, 1.4, rr));
  return base * uBackdrop;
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
  float cover = smoothstep(0.012, 0.32, h);
  vec3 R = normalize(vec3(n.xy * 3.2, 0.55));
  vec3 env = studioEnv(R);
  float ndv = clamp(n.z, 0.0, 1.0);
  float fres = 0.18 + 0.82 * pow(1.0 - ndv, 3.0);
  vec3 tint = mix(vec3(0.0,0.45,1.0), vec3(0.55,0.95,1.0), clamp(h * 0.6, 0.0, 1.0));
  vec3 film = env * (0.25 + 0.75 * fres) * vec3(0.8, 0.92, 1.0);
  film += tint * (0.05 + 0.14 * h);
  float gm = length(g);
  film += vec3(0.7,0.95,1.0) * smoothstep(0.004, 0.048, gm) * 0.52 * uRefl; // crisp specular rims on ridges
  film += vec3(0.0,0.6,1.0) * clamp(speed * 0.004, 0.0, 0.5) * cover; // kinetic energy shimmer
  vec3 col = mix(bg, film / (1.0 + film * 0.6), cover * 0.9);

  // A grazing caustic follows the sculpture. The dye gradient refracts its
  // edges, keeping a quiet waterline even when the field has settled.
  vec2 q = (uv - uMono + clamp(off, -0.06, 0.06) * 0.38) * vec2(asp, 1.0);
  float phase = uTime * 0.21 + uScroll * 3.0;
  float fold = sin(4.4*q.x + phase) * 0.08 + 0.034*sin(8.5*q.x - phase);
  float crest = q.y + 0.22 - 0.34*q.x - fold;
  float seam = crest + 0.04*sin(5.0*q.x + 3.0*q.y + phase) - 0.016;
  float glow = exp(-abs(crest)*13.0);
  float edge = exp(-abs(seam)*105.0) + 0.55*exp(-abs(crest)*220.0);
  float focus = mix(0.45, 1.0, smoothstep(0.6,1.4,asp)) * exp(-q.x*q.x*4.0) * (1.0 - 0.68*cover);
  col += (vec3(0.0,0.16,0.53)*glow + vec3(0.06,0.52,0.97)*edge) * uWave * focus;

  // Refracted shafts from a distant surface. Use the same thickness gradient
  // as the waterline so a pointer impulse bends the light as well as the film.
  float depth = smoothstep(0.0, 0.68, uScroll) * (1.0 - smoothstep(0.80, 1.0, uScroll));
  vec2 water = uv + clamp(off, -0.035, 0.035) * 0.18;
  float fall = 1.0 - water.y;
  float source = mix(0.5, 0.72, smoothstep(0.48,0.9,uDive)) - 0.14*depth;
  float ray = ((water.x-source)*asp + 0.19*fall) / (0.48 + fall);
  float drift = uTime * 0.105;
  float bends = 0.38*sin(ray*11.0+drift) + 0.19*sin(ray*17.0-drift*1.3);
  float caustic = 0.5 + 0.5*cos(24.0*ray + bends*6.0 + drift);
  float sun = exp(-ray*ray*1.9 - fall*2.75);
  float shafts = (0.38 + caustic*caustic*0.42 + 0.13*sin(ray*72.0 + 4.0*bends)) * sun;
  vec3 scattering = mix(vec3(0.025,0.32,0.57), vec3(0.006,0.09,0.34), depth);
  col += scattering * shafts * uScatter;
  // Intersecting, refracted folds suggest distant ocean caustics in this same pass.
  vec2 floorUv = vec2(water.x * asp, water.y * 1.4) + off * 0.22;
  float c1 = sin(floorUv.x * 12.0 + floorUv.y * 8.0 + drift);
  float c2 = sin(floorUv.x * -9.0 + floorUv.y * 11.0 - drift * 0.7 + c1 * 0.6);
  float lace = pow(max(0.0, 1.0 - abs(c1 + c2)), 12.0);
  col += vec3(0.008,0.12,0.23) * lace * uCaustic * (0.25 + depth * 0.5) * (1.0 - smoothstep(0.15,0.9,uv.y));
  col *= 1.0 - depth * 0.10;
  if (uSediment > 0.0) {
    // One subpixel glint per sparse cell, carried inward during the descent.
    vec2 grid = (q + vec2(0.0, 0.012*uTime + uScroll*0.65)) * 11.0;
    grid += q * 13.0 * smoothstep(0.07, 0.54, uDive);
    vec2 cell = floor(grid);
    float seed = hash12(cell);
    vec2 mote = fract(grid) - 0.15 - 0.7*vec2(seed, hash12(cell+3.7));
    float sparkle = 0.55 + 0.45*cos(seed*40.0 + uTime*0.71);
    float pixel = clamp(24.0/uRes.y, 0.013, 0.04);
    float dust = (1.0 - smoothstep(0.0, pixel*1.5, length(mote))) * sparkle;
    col += vec3(0.44,0.84,1.0) * dust * uSediment * step(0.74,seed) * (0.32 + sun);
  }

  // multi-scale bloom taken straight from the fluid thickness field
  vec3 bl = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.047198;
    vec2 d = vec2(cos(a), sin(a));
    bl += texture2D(uDye, uv + d * uDyeTexel * 7.0).rgb + texture2D(uDye, uv + d * uDyeTexel * 18.0).rgb * 0.7;
  }
  col += bl / 6.0 * vec3(0.10,0.42,0.9) * uBloom * 0.55;

  // vignette, grain, soft tone shaping
  float vig = 1.0 - smoothstep(0.25, 1.25, length((uv - 0.5) * vec2(asp * 0.8, 1.0)));
  col *= mix(0.4, 1.0, vig);
  if (uDive < 1.0) {
    float d = length(q);
    float wave = d - (uDive - 0.54)*2.5;
    float ring = exp(-abs(wave)*90.0) * smoothstep(0.54,0.62,uDive) * (1.0-smoothstep(0.63,0.98,uDive));
    vec3 distant = vec3(0.002, 0.12, 0.36) * exp(-d*8.0);
    col = mix(distant, col, smoothstep(0.02, 0.48, uDive));
    col += vec3(0.18,0.68,1.0)*ring*0.58;
  }
  col += (hash12(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * (1.5 / 255.0);
  col = col / (1.0 + col * 0.35);
  gl_FragColor = vec4(col, 1.0);
}`;

/** Liquid-titanium MK: smooth beveled mesh; analytic surface-gradient normals keep bevels crisp while faces ripple. */
export const monoVert = /* glsl */ `
attribute vec3 currentPos;
uniform float uLiquid; uniform float uTime; uniform float uForm; uniform float uDeform; uniform float uScroll;
uniform vec3 uPointer; uniform float uPointerForce; uniform vec3 uClick; uniform float uRipple;
varying vec3 vWorldPos; varying vec3 vNormalW; varying float vDisp; varying float vForm;
${noiseGLSL}
float easeOut(float x){ return 1.0 - pow(1.0 - clamp(x,0.0,1.0), 3.0); }

vec3 basePos(vec3 p, vec3 n, out float t){
  float stagger = (p.x * 0.5 + 0.5) * 0.35 + snoise(p * 0.8) * 0.08;
  t = mix(easeOut(uForm * 1.45 - stagger), 1.0, smoothstep(0.92,1.0,uForm));
  vec3 blob = vec3(0.12*p.x, p.y*0.78, p.z*0.5);
  blob.x += 0.18*sin(p.y*3.0 + uTime*1.6);
  blob += n * snoise(p * 1.4 + vec3(0.0, uTime * 0.18, 0.0)) * 0.08;
  vec3 q = mix(blob, p, t);
  float tw = uScroll * 0.08 * p.y;
  float cs = cos(tw), sn = sin(tw);
  q.xz = mat2(cs, -sn, sn, cs) * q.xz;
  return q;
}

float dispField(vec3 p, vec3 n0, float t){
  float faceMask = mix(0.35, 1.0, abs(n0.z));
  float nz = snoise(p * 1.25 + vec3(0.0, 0.0, uTime * 0.09));
  float nz2 = snoise(p * 2.8 - vec3(uTime * 0.14, 0.0, 0.0));
  float d = (nz * 0.014 + nz2 * 0.0035) * uDeform * faceMask * (1.0 + (1.0 - t) * 0.5);
  vec2 dp = p.xy - uPointer.xy;
  d += exp(-dot(dp, dp) * 1.9) * uPointerForce * 0.075 * (0.65 + 0.35 * snoise(p * 2.0 + uTime));
  float r = length(p.xy - uClick.xy);
  float front = uClick.z * 2.6;
  float w = sin((r - front) * 10.0) * exp(-pow(abs(r - front) * 2.4, 2.0)) * exp(-uClick.z * 1.1);
  d += w * 0.065 * uRipple * step(0.0, uClick.z);
  return d;
}

void main(){
  vec3 n0 = normalize(normal);
  vec3 tg = normalize(cross(n0, abs(n0.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 bt = cross(n0, tg);
  float eps = 0.028;
  float t;
  vec3 P = basePos(position, n0, t);
  float d0 = dispField(position, n0, t);
  float d1 = dispField(position + tg * eps, n0, t);
  float d2 = dispField(position + bt * eps, n0, t);
  vec3 nn = normalize(n0 - (tg * (d1 - d0) + bt * (d2 - d0)) / eps);
  vDisp = d0; vForm = t;
  P += n0 * d0;
  if (uLiquid > 0.001) {
    float k = uLiquid * t;
    vec3 stream = currentPos;
    float x = stream.x;
    float a = 2.55*x - 2.8*uTime + 6.0*uScroll;
    float b = 4.6*x - 1.7*uTime;
    float c = 2.0*x + 1.9*uTime;
    // Inverse-transpose of the travelling shear, applied to ellipsoid normals.
    vec3 n = (stream - vec3(sign(position.x)*0.82,0.,0.)) / vec3(1.2769,0.09,0.1156);
    n.x -= (0.9435*cos(a)+0.368*cos(b))*n.y + 0.48*cos(c)*n.z;
    stream.y += 0.37*sin(a) + 0.08*sin(b);
    stream.z += 0.24*sin(c);
    P = mix(P,stream,k);
    nn = normalize(mix(nn,normalize(n),k) + vec3(0.,0.,0.00001));
  }
  vec4 wp = modelMatrix * vec4(P, 1.0);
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
  float aa = clamp(length(fwidth(N)) * 1.5, 0.0, 0.35);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);

  vec3 baseTint = vec3(0.03, 0.07, 0.16);
  vec3 satin = studioEnv(normalize(R + vec3(0.0, 0.22, 0.0)));
  vec3 clear = studioEnv(R);
  float F = 0.54 + 0.46 * pow(1.0 - ndv, 4.2);
  vec3 metal = baseTint + (satin * 0.55 + clear * 1.25 * (1.0 - aa)) * F * vec3(0.78, 0.88, 1.0) * uRefl;

  vec2 suv = gl_FragCoord.xy / uRes;
  vec3 seen = texture2D(uDye, suv + N.xy * 0.04 * uRefr).rgb;
  // Long studio strip reflected across the brushed face, with a cool falloff.
  float band = dot(R, vec3(0.10, 0.19, 0.0)) + dot(vWorldPos.xy, vec2(-0.063, 0.195)) + 0.10 + 0.13*sin(uTime*0.24);
  float strip = exp(-band*band*85.0) + 0.65*exp(-abs(band-0.05)*65.0);
  metal += vec3(0.14,0.29,0.49) * strip * (1.0-aa) * uRefl * uLightPower;
  metal += seen * vec3(0.5, 0.9, 1.4) * 0.45 * pow(1.0 - ndv, 1.5) * uRefr;

  vec3 irid = 0.5 + 0.5 * cos(6.2831 * (vec3(0.55, 0.65, 0.8) + ndv * 0.9 + vDisp * 2.0));
  metal += irid * vec3(0.05, 0.12, 0.2) * (1.0 - ndv) * 0.55;

  metal += vec3(0.16, 0.78, 1.0) * pow(1.0 - ndv, 3.6) * 0.36 * (1.0 - aa * 0.5);
  metal += vec3(0.1, 0.5, 1.0) * (1.0 - vForm) * 0.25;
  metal += vec3(0.0, 0.4, 1.0) * uBloom * 0.03 * pow(1.0 - ndv, 2.0);

  metal = metal / (1.0 + metal * 0.35);
  metal *= mix(0.18, 1.0, smoothstep(0.0, 0.78, vForm));
  gl_FragColor = vec4(metal, 1.0);
}`;