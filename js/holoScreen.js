import*as r from"three";import{makeCanvas as n}from"./draw.js";import{prepareView as m,drawView as l,SW as u,SH as v}from"./screenViews.js";const c=`
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`,p=`
  uniform sampler2D map;
  uniform float uOpacity, uTime, uReveal;
  uniform vec3 uGlow;
  varying vec2 vUv;
  void main(){
    vec4 c = texture2D(map, vUv);
    float d = vUv.y;                               // UV glTF: 0 arriba \u2192 1 abajo
    float vis = 1.0 - smoothstep(uReveal - 0.015, uReveal, d);
    float front = (1.0 - smoothstep(0.0, 0.025, abs(d - uReveal))) * step(uReveal, 0.999);
    float scan = 0.93 + 0.07 * sin(vUv.y * 1300.0 - uTime * 3.0);
    float edge = smoothstep(0.0, 0.035, vUv.x) * smoothstep(1.0, 0.965, vUv.x)
               * smoothstep(0.0, 0.02, vUv.y) * smoothstep(1.0, 0.98, vUv.y);
    vec3 col = c.rgb * scan + uGlow * front * 1.4;
    float a = (c.a * vis + front * 0.9) * uOpacity * edge;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;export class HoloScreen{constructor(a){this.group=new r.Group,this.layers=[0,1].map(s=>{const o=n(u,v),t=new r.CanvasTexture(o);t.colorSpace=r.SRGBColorSpace,t.anisotropy=4,t.flipY=!1;const e=new r.ShaderMaterial({vertexShader:c,fragmentShader:p,transparent:!0,depthWrite:!1,side:r.DoubleSide,uniforms:{map:{value:t},uOpacity:{value:0},uTime:{value:0},uReveal:{value:1},uGlow:{value:new r.Color("#00CBBF")}}}),i=new r.Mesh(a.geometry,e);return i.matrixAutoUpdate=!1,i.matrix.copy(a.matrix),i.renderOrder=10+s,i.name="HoloLayer"+s,this.group.add(i),{canvas:o,ctx:o.getContext("2d"),tex:t,mat:e,mesh:i}}),this.front=0,this.token=0,this.anim=null,this.master=1}async show(a){const s=++this.token,o=await m(a);if(s!==this.token)return;const t=this.layers[1-this.front];l(t.ctx,a,o),t.tex.needsUpdate=!0;const e=this.layers[this.front];this.front=1-this.front,t.mesh.renderOrder=12,e.mesh.renderOrder=11,this.anim={t:0,prev:e,next:t,prevStart:e.mat.uniforms.uOpacity.value},t.mat.uniforms.uReveal.value=0,t.mat.uniforms.uOpacity.value=1}update(a,s){for(const t of this.layers)t.mat.uniforms.uTime.value=s;if(this.anim){const t=this.anim;t.t+=a;const e=Math.min(1,t.t/.85);t.next.mat.uniforms.uReveal.value=1-Math.pow(1-e,3),t.prev.mat.uniforms.uOpacity.value=t.prevStart*Math.max(0,1-t.t/.45),e>=1&&(this.anim=null)}const o=this.layers[this.front].mat.uniforms;this.anim||(o.uOpacity.value=this.master)}}
