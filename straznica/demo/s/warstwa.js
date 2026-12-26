"use strict";
/* Własna warstwa WebGL 2 na mapie: modele z oświetleniem, świetlne ślady, ściany stref i kurtyna granicy. */
const MX=o=>(o+180)/360,MY=a=>(180-180/Math.PI*Math.log(Math.tan(Math.PI/4+a*Math.PI/360)))/360,MZ=a=>1/(40075016.7*Math.cos(a*Math.PI/180));
const rgb=c=>{c=c.replace("#","");if(c.length===3)c=[...c].map(x=>x+x).join("");return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255)};
const mnoz=(a,b)=>{const o=new Float64Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o};
const VS_M=`#version 300 es
in vec3 p;in vec3 n;in float k;uniform mat4 M;uniform vec2 cs;out vec3 vn;out float vk;out vec3 vp;
void main(){vp=p;vk=k;vn=vec3(n.x*cs.x+n.y*cs.y,-n.x*cs.y+n.y*cs.x,n.z);gl_Position=M*vec4(p,1.);}`;
const FS_M=`#version 300 es
precision highp float;in vec3 vn;in float vk;in vec3 vp;uniform vec3 c;uniform float al;uniform float t;out vec4 o;
void main(){
 if(vk>1.5){float r=atan(vp.x,vp.z)*3.-t*25.;float a=.22+.2*sin(r);o=vec4(mix(c,vec3(1),.5)*a,a*.6)*al;return;}
 if(vk>.5){float a=clamp(vn.z,0.,1.);o=vec4(mix(vec3(1.,.35,.1),vec3(1.,.95,.75),a)*a*(.85+.15*sin(t*31.)),a*.25)*al;return;}
 vec3 n=normalize(vn);vec3 l=normalize(vec3(-.45,.5,.8));float d=max(dot(n,l),0.);float g=.5+.5*n.z;
 vec3 b=mix(c,vec3(1),.18);vec3 q=b*(.30+.25*g+.75*d)+vec3(1)*pow(max(dot(n,normalize(l+vec3(0,-.6,.6))),0.),24.)*.45;
 o=vec4(q*al,al);}`;
const VS_S=`#version 300 es
in vec3 p;in vec4 c;in vec2 u;in float r;uniform mat4 M;out vec4 vc;out vec2 vu;flat out float vr;void main(){vc=c;vu=u;vr=r;gl_Position=M*vec4(p,1.);}`;
/* r: 0 zwykła poświata, 1 ślad z biegnącym światłem, 2 ściana kreskowana */
const FS_S=`#version 300 es
precision highp float;in vec4 vc;in vec2 vu;flat in float vr;uniform float t;out vec4 o;
void main(){float a=vc.a;
 if(vr>3.5){float f=fract(vu.x),l=smoothstep(.93,.985,f)+smoothstep(.05,.0,f);float w=pow(max(0.,1.-abs(fract(vu.x*.5-t*.16)-.5)*5.),2.);a*=(1.-vu.y*vu.y)*(.55+.7*l+.5*w);}
 else if(vr>2.5){float n=.62+.3*sin(vu.x*.055+t*.7)*sin(vu.x*.021-t*.43+2.)+.16*sin(vu.x*.19-t*1.3);float s=.72+.28*sin(vu.x*1.5+sin(t*.6+vu.x*.05)*2.2);a*=n*s*pow(1.-vu.y,1.3)*1.7+.5*pow(1.-vu.y,9.);}
 else if(vr>1.5){float h=fract((vu.x+vu.y*6.)/9.);a*=.45+1.1*smoothstep(.0,.08,h)*smoothstep(.34,.26,h);}
 else if(vr>.5){float f=fract(vu.x/70.-t*.22);a*=.75+1.6*pow(f,10.);}
 a=min(a,1.);o=vec4(vc.rgb*a,a*.55);}`;
/* miękka poświata zwrócona do widza; rozmiar w pikselach */
const VS_B=`#version 300 es
uniform mat4 M;uniform vec2 sz;out vec2 q;void main(){vec2 v=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;q=v;vec4 p=M*vec4(0,0,0,1);p.xy+=v*sz*p.w;gl_Position=p;}`;
const FS_B=`#version 300 es
precision highp float;in vec2 q;uniform vec3 c;uniform float al;out vec4 o;void main(){float r=length(q);if(r>1.)discard;float a=pow(1.-r,2.6)*al;o=vec4(mix(c,vec3(1),pow(1.-r,8.)*.6)*a,a*.15);}`;
class Warstwa{
  constructor(){this.id="straznica-3d";this.type="custom";this.renderingMode="3d";this.ob=[];this.sam=[];this.sm=new Map();this.dane={};this.poz=new Map()}
  onAdd(m,gl){this.m=m;this.gl=gl;const pr=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)}gl.linkProgram(p);return p};
    this.pb=pr(VS_B,FS_B);this.ub={};for(const n of ["M","sz","c","al"])this.ub[n]=gl.getUniformLocation(this.pb,n);this.vb=gl.createVertexArray();this.pm=pr(VS_M,FS_M);this.ps=pr(VS_S,FS_S);this.um={};for(const n of ["M","cs","c","al","t"])this.um[n]=gl.getUniformLocation(this.pm,n);this.us={M:gl.getUniformLocation(this.ps,"M"),t:gl.getUniformLocation(this.ps,"t")};this.t0=performance.now()}
  model(id){let s=this.sm.get(id);if(s)return s;const gl=this.gl,d=siatka(id),n=d.length/7,kol=[[],[]];for(let i=0;i<n;i+=3)kol[d[i*7+6]>.5?1:0].push(i);const z=new Float32Array(d.length);let w=0;for(const q of kol)for(const i of q){z.set(d.subarray(i*7,(i+3)*7),w);w+=21}
    const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,z,gl.STATIC_DRAW);for(const [a,k,o] of [["p",3,0],["n",3,12],["k",1,24]]){const l=gl.getAttribLocation(this.pm,a);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,28,o)}}gl.bindVertexArray(null);
    s={va,a:kol[0].length*3,b:kol[1].length*3};this.sm.set(id,s);return s}
  /* płynne przejście między kolejnymi pozycjami; to tylko animacja, nie przewidywanie */
  poz_(x){if(!x.p0)return[x.o,x.a];const f=Math.min(1,(performance.now()-x.t0)/1500);if(f>=1){x.p0=null;return[x.o,x.a]}const e=f*f*(3-2*f);return[x.p0[0]+(x.o-x.p0[0])*e,x.p0[1]+(x.a-x.p0[1])*e]}
  gdzie(id){const x=this.ob.find(q=>q.id===id);if(!x)return null;const p=this.poz_(x);return this.ekran(p[0],p[1],x.h)}
  teren(o,a){return this.m.queryTerrainElevation?.([o,a])||0}
  /* wstęgi: lista [p1,p2,p3,p4] z kolorem na wierzchołek; współrzędne względem środka, żeby nie tracić dokładności */
  wstaw(nazwa,czw){if(!this.gl)return;const gl=this.gl,O=this.sr,v=new Float32Array(czw.length*6*10);let i=0;
    for(const q of czw)for(const j of [0,1,2,0,2,3]){const [o,a,z,c,al,u,h,r]=q[j];v[i++]=MX(o)-O[0];v[i++]=MY(a)-O[1];v[i++]=z*MZ(a);v[i++]=c[0];v[i++]=c[1];v[i++]=c[2];v[i++]=al;v[i++]=u;v[i++]=h;v[i++]=r}
    let d=this.dane[nazwa];if(!d){d=this.dane[nazwa]={va:gl.createVertexArray(),b:gl.createBuffer()};gl.bindVertexArray(d.va);gl.bindBuffer(gl.ARRAY_BUFFER,d.b);for(const [a,k,o] of [["p",3,0],["c",4,12],["u",2,28],["r",1,36]]){const l=gl.getAttribLocation(this.ps,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,40,o)}gl.bindVertexArray(null)}
    gl.bindBuffer(gl.ARRAY_BUFFER,d.b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);d.n=czw.length*6}
  get sr(){return[MX(24.35),MY(50.75)]}
  render(gl,arg){const P=arg.defaultProjectionData?.mainMatrix||arg.modelViewProjectionMatrix,t=this.stoi?0:(performance.now()-this.t0)/1000,O=this.sr;this.P=P;
    gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.STENCIL_TEST);
    const T=new Float64Array([1,0,0,0,0,1,0,0,0,0,1,0,O[0],O[1],0,1]),MS=new Float32Array(mnoz(P,T));
    const swiatlo=n=>{const d=this.dane[n];if(!d||!d.n)return;gl.useProgram(this.ps);gl.uniformMatrix4fv(this.us.M,false,MS);gl.uniform1f(this.us.t,t);gl.bindVertexArray(d.va);gl.drawArrays(gl.TRIANGLES,0,d.n)};
    const cv=gl.canvas,dpr=cv.width/(cv.clientWidth||cv.width);
    const blask=()=>{gl.useProgram(this.pb);gl.bindVertexArray(this.vb);for(const x of this.ob){if(x.al<1)continue;const [o,a]=this.poz_(x),B=new Float64Array([1,0,0,0,0,1,0,0,0,0,1,0,MX(o),MY(a),(x.h+this.teren(o,a))*MZ(a),1]),R=(x.w>=3?74:x.w>=2?58:40)*dpr*(x.w>=3?1+.12*Math.sin(t*4):1);gl.uniformMatrix4fv(this.ub.M,false,new Float32Array(mnoz(P,B)));gl.uniform2f(this.ub.sz,R/cv.width*2,R/cv.height*2);gl.uniform3fv(this.ub.c,x.c);gl.uniform1f(this.ub.al,x.w>=2?.75:.45);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}};
    const mod=ost=>{gl.useProgram(this.pm);gl.uniform1f(this.um.t,t);for(const x of [...this.sam,...this.ob]){const s=this.model(x.k);if(ost?!s.b:!s.a)continue;const [xo,xa]=this.poz_(x),r=x.az*Math.PI/180,c=Math.cos(r),q=Math.sin(r),z=x.s*1000*MZ(xa);
      const B=new Float64Array([c*z,q*z,0,0,q*z,-c*z,0,0,0,0,z,0,MX(xo),MY(xa),(x.h+this.teren(xo,xa))*MZ(xa),1]);gl.uniformMatrix4fv(this.um.M,false,new Float32Array(mnoz(P,B)));gl.uniform2f(this.um.cs,c,q);gl.uniform3fv(this.um.c,x.c);gl.uniform1f(this.um.al,x.al??1);gl.bindVertexArray(s.va);ost?gl.drawArrays(gl.TRIANGLES,s.a,s.b):gl.drawArrays(gl.TRIANGLES,0,s.a)}};
    gl.depthMask(true);mod(false);gl.depthMask(false);swiatlo("strefy");swiatlo("granica");swiatlo("stozki");swiatlo("slady");blask();mod(true);gl.depthMask(true);gl.bindVertexArray(null);
    this.poRys&&this.poRys()}
  /* punkt na ekranie w pikselach CSS */
  ekran(o,a,h){const P=this.P;if(!P)return null;const x=MX(o),y=MY(a),z=(h+this.teren(o,a))*MZ(a),w=P[3]*x+P[7]*y+P[11]*z+P[15];if(w<=0)return null;const c=this.m.getCanvas();return[((P[0]*x+P[4]*y+P[8]*z+P[12])/w+1)/2*c.clientWidth,(1-(P[1]*x+P[5]*y+P[9]*z+P[13])/w)/2*c.clientHeight]}
}

/* obracany model w oknie obiektu; korzysta z tych samych brył i świateł co mapa */
class Podglad{
  constructor(cv){this.cv=cv;this.kat=.7;this.id=null;const gl=this.gl=cv.getContext("webgl2",{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return;const p=this.p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,VS_M],[gl.FRAGMENT_SHADER,FS_M]]){const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);gl.attachShader(p,q)}gl.linkProgram(p);this.u={};for(const n of ["M","cs","c","al","t"])this.u[n]=gl.getUniformLocation(p,n);
    this.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.b);gl.useProgram(p);for(const [a,k,o] of [["p",3,0],["n",3,12],["k",1,24]]){const l=gl.getAttribLocation(p,a);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,k,gl.FLOAT,false,28,o)}}
    let x0=null;cv.onpointerdown=e=>{x0=e.clientX;this.trzyma=true;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(x0!==null){this.kat-=(e.clientX-x0)*.012;x0=e.clientX;this.rys()}};cv.onpointerup=cv.onpointercancel=()=>{x0=null;this.trzyma=false}}
  ustaw(id,kol){this.kol=rgb(kol);if(!this.gl)return;if(id!==this.id){this.id=id;const d=siatka(id),n=d.length/21,z=new Float32Array(d.length);let w=0;this.a=0;for(const f of [0,1])for(let i=0;i<n;i++)if((d[i*21+6]>.5?1:0)===f){z.set(d.subarray(i*21,i*21+21),w);w+=21;if(!f)this.a+=3}this.n=n*3;let mx=1;for(let i=0;i<d.length;i+=7)mx=Math.max(mx,Math.abs(d[i+1])*(d[i+6]===1?.8:1));this.od=4.1*Math.max(.86,mx/1.38);this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.b);this.gl.bufferData(this.gl.ARRAY_BUFFER,z,this.gl.STATIC_DRAW)}this.rys();this.kreci()}
  kreci(){if(this.petla)return;const wolno=matchMedia("(prefers-reduced-motion:reduce)").matches;let o=0;const k=t=>{if(!this.cv.isConnected||!this.cv.offsetParent){this.petla=0;return}this.petla=requestAnimationFrame(k);if(t-o<30)return;if(!this.trzyma&&!wolno)this.kat+=.014;o=t;this.rys()};this.petla=requestAnimationFrame(k)}
  rys(){const gl=this.gl,cv=this.cv;if(!gl||!this.n)return;const d=Math.min(2,devicePixelRatio||1),W=cv.clientWidth*d|0,H=cv.clientHeight*d|0;if(!W)return;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const c=Math.cos(this.kat),s=Math.sin(this.kat),p=1.02,cp=Math.cos(p),sp=Math.sin(p),f=2.55,n=.1,r=30,as=W/H;
    const Rz=[c,-s,0,0,s,c,0,0,0,0,1,0,0,0,0,1],Rx=[1,0,0,0,0,cp,-sp,0,0,sp,cp,0,0,0,-this.od,1],Pe=[f/as,0,0,0,0,f,0,0,0,0,-(r+n)/(r-n),-1,0,0,-2*r*n/(r-n),0];
    gl.useProgram(this.p);gl.uniformMatrix4fv(this.u.M,false,new Float32Array(mnoz(Pe,mnoz(Rx,Rz))));gl.uniform2f(this.u.cs,c,s);gl.uniform3fv(this.u.c,this.kol);gl.uniform1f(this.u.al,1);gl.uniform1f(this.u.t,performance.now()/1000);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,this.a);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,this.a,this.n-this.a);gl.depthMask(true)}
}
