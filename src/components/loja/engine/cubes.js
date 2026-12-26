// Every pixel of an object is one real cube of the three.js scene: same lights, same shadows and same camera as the toy
// models. Its way to the screen is worked out in the vertex shader from a few uniforms, so it plays both ways.
import * as T from 'three';
import { hash, upright } from './actors.js';

/** The room was baked looking down 30 degrees: this turns a cube so that its front faces that view. */
export const TILT = new T.Matrix3().set(1, 0, 0, 0, Math.sqrt(3) / 2, 0.5, 0, -0.5, Math.sqrt(3) / 2);
export const LOOK = new T.Vector3(0, 0.5, Math.sqrt(3) / 2);

const HEAD = /* glsl */`
attribute vec3 aPos; attribute vec4 aCol; attribute vec4 aAux; attribute vec3 aExt;
attribute vec4 aCell; attribute vec4 aTintA; attribute vec4 aTintB;
uniform mat4 uScr; uniform float uF, uCell, uTint, uBall, uGrow;
uniform vec2 uWave;
uniform mat4 uObj; uniform mat3 uTilt, uCam; uniform vec3 uDim, uLook; uniform vec2 uView; uniform float uDist, uRelief, uPlane;
varying vec3 vCube;
vec3 turn(vec3 v, vec3 k, float a){ float c=cos(a), s=sin(a); return v*c + cross(k,v)*s + k*dot(k,v)*(1.-c); }
float seg(float t, float d, float w){ return clamp((t-d*(1.-w))/w, 0., 1.); }
vec3 linear(vec3 c){ return mix(pow(c*0.9478672986+vec3(0.0521327014),vec3(2.4)), c*0.0773993808, vec3(lessThanEqual(c,vec3(0.04045)))); }
// Its place flattened on the picture plane: relief 0 is the drawing, 1 the solid room.
vec3 flatten_(vec3 p){ return p + uLook*(uPlane-dot(p,uLook))*(1.-uRelief); }
void cube(out vec3 P, out vec3 N){
  float r1=aAux.z, r2=aAux.w, r3=fract(r1*37.3+r2*91.7);
  vec3 axis=normalize(vec3(r1-.5, r2-.5, r3-.5)+1e-4), c=position; vec4 tint=vec4(0.);
  float len=max(1.,aExt.x);
  len=mix(len,1.,min(1.,seg(uF,aCell.z,.52)*5.));
  c.z=mix(c.z, c.z*len, uRelief);
  vec3 l=aPos;
  if(aExt.y>.5) l.y+=uBall;
  float w=(l.x+50.)/100.;
  l.z+=sin(l.x*.075-uWave.y)*uWave.x*w; l.y+=cos(l.x*.075-uWave.y)*uWave.x*.2*w;
  vec3 off=uTilt*(c*uDim); vec3 n=uTilt*normal;
  P=(uObj*vec4(flatten_(l),1.)).xyz; mat3 M=mat3(uObj);
  if(uF>0.){
    // Out of the object: up in an arc, one turn, and down on its own cell of the screen.
    float g0=seg(uF,aCell.z,.52), g=g0*g0*g0*(g0*(g0*6.-15.)+10.), up=sin(g*3.14159);
    vec3 to=(uScr*vec4(aCell.xy,0.,1.)).xyz, way=to-P;
    vec2 flat2=vec2(dot(way,uCam[0]),dot(way,uCam[1]));
    P=mix(P,to,g)+uCam*vec3(-flat2.y*.16*(r1-.2)*up, flat2.x*.12*(r1-.3)*up+uView.y*.26*r2*up, uDist*(.05+.12*r3*r3)*up);
    float spin=up*4.5*(r2-.5);
    vec3 sc=turn(vec3(position.xy,position.z*.9)*uCell, axis, spin);
    off=mix(M*turn(c*uDim, axis, spin), mat3(uScr)*vec3(sc.x,sc.y,sc.z)*aCell.w, g);
    if(g<=0.) off=M*(uTilt*(c*uDim)); else if(g<.5) off=mix(M*(uTilt*turn(c*uDim,axis,spin)), mat3(uScr)*sc*aCell.w, g);
    n=mix(M*(uTilt*turn(normal,axis,spin)), mat3(uScr)*turn(normal,axis,spin), step(.5,g));
    tint=vec4(mix(aTintA.rgb,aTintB.rgb,uTint),smoothstep(.5,.9,g));
  } else { off=M*off; n=M*n; }
  P+=off*uGrow; N=normalize(n);
  vCube=linear(mix(aCol.rgb,tint.rgb,tint.a));
}`;

const BOX = (() => {
  return new T.BoxGeometry(1, 1, 1).translate(0, 0, -0.5); // its front at z 0
})();

function materials(uniforms) {
  const patch = (m, depth) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms); if (depth) s.uniforms.uRelief = { value: 1 }; // the drawing is flat at rest, its shadow is not
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal, cubeP; cube(cubeP, objectNormal);')
        .replace('#include <begin_vertex>', depth ? 'vec3 cubeP, cubeN; cube(cubeP, cubeN); vec3 transformed = cubeP;' : 'vec3 transformed = cubeP;');
      if (!depth) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCube; uniform float uBaked;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vCube;')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vCube, uBaked);\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => `cubes${+depth}`;
    return m;
  };
  return [patch(new T.MeshLambertMaterial({ color: '#fff', shadowSide: T.DoubleSide }), false), patch(new T.MeshDepthMaterial({ side: T.DoubleSide }), true)];
}

/** Shared by every cube: the axes of the camera, half the visible world and how far the visitor is. */
export const eye = { uCam: { value: new T.Matrix3() }, uView: { value: new T.Vector2(1, 1) }, uDist: { value: 100 } };

/**
 * @param {object[]} list cubes, as they come from actors.js
 * @param {{place?: Function, pivot?: number[], dim?: number[], tilt?: T.Matrix3, most?: number}} o
 */
export function cubes(list, { place = upright, pivot = [0, 0, 0], dim = [1, 1, 1], tilt = TILT, most = list.length } = {}) {
  const g = new T.InstancedBufferGeometry(); g.setIndex(BOX.index); g.setAttribute('position', BOX.attributes.position); g.setAttribute('normal', BOX.attributes.normal);
  const pos = new Float32Array(most * 3), col = new Uint8Array(most * 4), aux = new Float32Array(most * 4), ext = new Float32Array(most * 3);
  const at = (name, array, size, norm = false) => { const a = new T.InstancedBufferAttribute(array, size, norm); g.setAttribute(name, a); return a; };
  const A = [at('aPos', pos, 3), at('aCol', col, 4, true), at('aAux', aux, 4), at('aExt', ext, 3)];
  const uniforms = {
    ...eye, uObj: { value: new T.Matrix4() }, uTilt: { value: tilt }, uDim: { value: new T.Vector3(...dim) }, uLook: { value: LOOK },
    uRelief: { value: 1 }, uPlane: { value: -(pivot[1] * 0.5 + pivot[2] * Math.sqrt(3) / 2) }, uBaked: { value: 0 },
    uScr: { value: new T.Matrix4() }, uF: { value: 0 }, uCell: { value: 1 }, uTint: { value: 0 }, uBall: { value: 0 }, uGrow: { value: 1 }, uWave: { value: new T.Vector2() },
  };
  const [material, depth] = materials(uniforms), m = new T.Mesh(g, material);
  m.customDepthMaterial = depth; m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  const fill = (next) => {
    next.forEach((p, i) => {
      const [x, y, z] = place(p);
      pos.set([x - pivot[0], y - pivot[1], z - pivot[2]], i * 3); col.set([p.col >> 16, (p.col >> 8) & 255, p.col & 255, 255], i * 4);
      aux[i * 4 + 2] = hash(p.x * 3 + 1, p.y + i % 3); aux[i * 4 + 3] = hash(p.y * 7 + 2, p.x + i % 3);
      ext.set([p.len, p.kind, 0], i * 3);
    });
    g.instanceCount = next.length; A.forEach((a) => { a.needsUpdate = true; });
  };
  fill(list);
  const u = Object.fromEntries(Object.keys(uniforms).map((k) => [k, uniforms[k]]));
  return {
    mesh: m, u, fill, n: list.length, most,
    /** Its cell on the screen for every cube, and the colours of the interface at the start and at the end. */
    screen(cells, from, to) { at('aCell', cells, 4); at('aTintA', from, 4, true); at('aTintB', to, 4, true); },
  };
}

/** Where an upright object stands: the middle of its base. */
export function footing(list, place = upright) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of list) { const [x, y, z] = place(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return { pivot: [(x0 + x1) / 2, y0, (z0 + z1) / 2], w: x1 - x0 + 1, h: y1 - y0 + 1, d: z1 - z0 + 1 };
}
