"use strict";
/* Katalog modeli: jedna definicja kształtu daje bryłę 3D i sylwetkę SVG.
   Układ: x w prawo, y do przodu, z w górę; długość ok. 2 jednostek. Kształty są uproszczone, nie w skali. */
const lustro=l=>l.concat([...l].reverse().map(([x,y])=>[-x,y]));
const Tu=(p,o={})=>({r:"T",p,x:0,z:0,sx:1,sz:1,...o}),Sk=(o,z=0,g=.05)=>({r:"S",o:lustro(o),z,g}),Pl=(o,x=0,g=.045)=>({r:"P",o,x,g}),Sm=(y,r,x=0,z=0)=>({r:"G",y,rr:r,x,z}),Og=(y,r,l,z=0,x=0)=>({r:"O",y,rr:r,l,z,x});
const dwa=(f,x)=>[f(x),f(-x)];
const KSZT={
  geran2:[Tu([[1,0],[.9,.08],[.6,.14],[-.6,.15],[-.88,.09],[-.94,0]]),Sk([[0,.78],[.13,.6],[.9,-.6],[.9,-.84],[.12,-.72]]),...dwa(x=>Pl([[-.46,-.17],[-.6,.3],[-.95,.3],[-.95,-.17]],x),.92),Sm(-1,.3)],
  geran3:[Tu([[1.08,0],[.95,.08],[.6,.14],[-.6,.15],[-.98,.12],[-1,.08]]),Sk([[0,.7],[.13,.48],[.8,-.62],[.8,-.86],[.12,-.76]]),...dwa(x=>Pl([[-.5,-.17],[-.64,.3],[-.95,.3],[-.95,-.17]],x),.82),Tu([[.1,.07],[.02,.1],[-.8,.1],[-.95,.07]],{z:.2}),Og(-1,.1,.75)],
  geran5:[Tu([[1.25,0],[1.08,.08],[.75,.12],[-.8,.12],[-1.1,.06],[-1.15,0]]),Sk([[0,.22],[1.05,.1],[1.05,-.1],[0,-.14]],.02),Sk([[0,-.82],[.42,-.95],[.42,-1.1],[0,-1.08]]),Pl([[-.75,.05],[-.95,.42],[-1.12,.42],[-1.12,.05]]),Tu([[-.05,.07],[-.14,.1],[-.7,.1],[-.82,.06]],{z:.23}),Og(-.84,.08,.6,.23)],
  gerbera:[Tu([[.8,.02],[.74,.12],[.4,.2],[-.55,.2],[-.78,.12]],{n:4}),Sk([[0,.45],[.18,.4],[.86,-.42],[.86,-.7],[.18,-.66]]),...dwa(x=>Pl([[-.4,0],[-.52,.26],[-.74,.26],[-.74,0]],x),.86),Sm(-.84,.24)],
  lancet:[Tu([[1,0],[.92,.08],[.6,.1],[-.9,.08],[-.95,0]]),Sk([[0,.42],[.62,.18],[.62,.04],[0,.16]],.04),Sk([[0,-.5],[.62,-.74],[.62,-.9],[0,-.76]],-.02),Pl([[-.5,0],[-.72,.34],[-.88,.34],[-.78,0]]),Pl([[.42,0],[.2,.34],[.05,.34],[.16,0]]),Sm(-1,.2)],
  molnia:[Tu([[.62,.02],[.55,.1],[.1,.12],[-.2,.08]],{n:4}),Sk([[0,.26],[1.05,.26],[1.05,-.08],[0,-.08]],.05),...dwa(x=>Tu([[.2,.04],[-.95,.03]],{x,n:4}),.3),Sk([[0,-.8],[.34,-.8],[.34,-1],[0,-1]],.03),...dwa(x=>Pl([[-.78,0],[-.86,.26],[-1,.26],[-1,0]],x),.3),Sm(.66,.26)],
  orlan:[Tu([[.8,.03],[.7,.12],[.2,.14],[-.3,.08],[-1,.04]]),Sk([[0,.36],[1.15,.24],[1.15,.08],[0,.06]],.13),Sk([[0,-.8],[.4,-.86],[.4,-1],[0,-1]],.03),Pl([[-.72,0],[-.9,.34],[-1.03,.34],[-1.03,0]]),Sm(.84,.24)],
  banderol:[Tu([[1.05,0],[.92,.1],[.7,.14],[-.85,.14],[-1,.09]]),Sk([[0,.12],[.62,.1],[.62,-.1],[0,-.14]],.02),Sk([[0,-.72],[.32,-.85],[.32,-.98],[0,-.96]]),Pl([[-.7,0],[-.84,.36],[-.98,.36],[-.98,0]]),Tu([[-.15,.06],[-.25,.09],[-.72,.09],[-.82,.06]],{z:-.24}),Og(-.84,.07,.45,-.24)],
  ch101:[Tu([[1.4,0],[1.2,.09],[.9,.14],[-.95,.14],[-1.25,.07],[-1.32,0]],{sx:1.25,sz:.85}),Sk([[0,.26],[.98,-.3],[.98,-.42],[0,0]],.02,.04),Sk([[0,-1],[.4,-1.2],[.4,-1.32],[0,-1.24]]),Pl([[-.95,0],[-1.16,.4],[-1.3,.4],[-1.3,0]]),Tu([[-.45,.05],[-.55,.08],[-1,.08],[-1.1,.05]],{z:-.25}),Og(-1.12,.07,.45,-.25)],
  kalibr:[Tu([[1.4,0],[1.25,.08],[1.05,.12],[-1.2,.12],[-1.35,.08]]),Sk([[0,.12],[.7,.08],[.7,-.06],[0,-.1]],0,.04),Sk([[0,-1],[.34,-1.16],[.34,-1.32],[0,-1.3]]),Pl([[-1,-.38],[-1.16,-.38],[-1.32,.38],[-1.16,.38]]),Og(-1.36,.08,.55)],
  iskanderk:[Tu([[1.2,0],[1,.1],[.8,.13],[-1.05,.13],[-1.15,.1]]),Sk([[0,-.02],[.6,-.3],[.6,-.44],[0,-.24]],0,.04),Sk([[0,-.85],[.36,-1],[.36,-1.14],[0,-1.12]]),Pl([[-.82,-.36],[-1,-.36],[-1.14,.36],[-.98,.36]]),Og(-1.16,.08,.55)],
  ch59:[Tu([[1.05,0],[.9,.12],[.6,.16],[-.8,.16],[-.95,.1]]),Sk([[0,-.05],[.62,-.5],[.62,-.74],[0,-.7]]),Sk([[0,.86],[.24,.72],[.24,.62],[0,.62]]),Pl([[-.05,0],[-.5,.5],[-.74,.5],[-.7,0]]),Tu([[.1,.08],[0,.11],[-.6,.11],[-.72,.08]],{z:-.32}),Og(-.74,.09,.45,-.32)],
  ch22:[Tu([[1.4,0],[1,.1],[.5,.16],[-1,.16],[-1.15,.12]]),Sk([[0,.45],[.62,-.55],[.62,-.75],[0,-.72]],0,.05),Sk([[0,-.8],[.42,-1.08],[.42,-1.2],[0,-1.12]]),Pl([[-.6,0],[-1,.52],[-1.18,.52],[-1.15,0]]),Tu([[.3,.06],[.2,.1],[-.8,.1]],{z:-.22}),Og(-1.16,.13,.9)],
  oniks:[Tu([[1.4,0],[1.16,.06],[1.14,.13],[.9,.15],[-1.15,.15],[-1.22,.12]]),Sk([[0,.25],[.5,-.2],[.5,-.5],[0,-.55]]),Pl([[.25,0],[-.2,.45],[-.5,.45],[-.55,0]]),Sk([[0,-.86],[.36,-1.04],[.36,-1.2],[0,-1.18]]),Og(-1.22,.12,1)],
  iskanderm:[Tu([[1.45,0],[1.1,.09],[.5,.17],[-.9,.18],[-1.15,.18]]),Sk([[0,-.78],[.42,-1.02],[.42,-1.18],[0,-1.15]],0,.06),Pl([[-.78,-.42],[-1.18,-.42],[-1.18,.42],[-.78,.42]],0,.05),Og(-1.16,.16,1.3)],
  kindzal:[Tu([[1.6,0],[1.25,.07],[.6,.16],[.4,.18],[-1,.18],[-1.02,.22],[-1.3,.2]]),Sk([[0,-.7],[.46,-.95],[.46,-1.05],[0,-1.04]],0,.06),Pl([[-.7,-.46],[-1.05,-.46],[-1.05,.46],[-.7,.46]],0,.05),Og(-1.3,.17,1.5)],
  cyrkon:[Tu([[1.5,0],[1.1,.07],[.5,.13],[-.9,.15],[-1.2,.13]],{sx:1.35,sz:.8}),Sk([[0,.9],[.24,.1],[.3,-1.1],[0,-1.1]],-.05,.06),Tu([[.35,.07],[.1,.11],[-1.1,.11]],{z:-.2,n:4}),Sk([[0,-.8],[.44,-1.05],[.44,-1.18],[0,-1.15]]),Og(-1.2,.12,1.6)],
  dron:[Sk([[0,.95],[.16,.55],[.86,-.68],[.8,-.84],[.12,-.66]],0,.1),Tu([[.9,0],[.6,.11],[-.6,.12],[-.8,0]])],
  odrzutowy:[Sk([[0,1.05],[.14,.6],[.74,-.62],[.7,-.8],[.12,-.7]],0,.1),Tu([[1.05,0],[.7,.11],[-.75,.12],[-.85,.09]]),Og(-.86,.11,.75)],
  manewrujaca:[Tu([[1.3,0],[1.1,.1],[.8,.13],[-1.05,.13],[-1.2,.08]]),Sk([[0,.14],[.74,-.1],[.74,-.24],[0,-.12]],0,.04),Sk([[0,-.88],[.36,-1.06],[.36,-1.2],[0,-1.16]]),Og(-1.2,.08,.5)],
  balistyczna:[Tu([[1.4,0],[1,.1],[.4,.17],[-1.1,.18]]),Sk([[0,-.75],[.4,-1],[.4,-1.14],[0,-1.1]],0,.06),Pl([[-.75,-.4],[-1.14,-.4],[-1.14,.4],[-.75,.4]],0,.05),Og(-1.1,.16,1.2)],
  "":[Tu([[.62,0],[0,.5],[-.62,0]],{n:4})],
  samolot:[Tu([[1.1,0],[1,.08],[.8,.12],[-.7,.12],[-1.1,.03]]),Sk([[0,.36],[1.02,-.3],[1.02,-.42],[0,-.06]],-.04),Sk([[0,-.8],[.4,-1.02],[.4,-1.12],[0,-1]]),Pl([[-.72,.05],[-1,.46],[-1.13,.46],[-1.06,.05]]),...dwa(x=>Tu([[.3,.05],[.25,.07],[-.05,.05]],{x,z:-.13}),.4)],
  mysliwiec:[Tu([[1.2,0],[.8,.08],[.3,.13],[-.8,.13],[-.95,.1]]),Sk([[0,.5],[.2,.3],[.8,-.42],[.8,-.58],[0,-.5]]),Sk([[.08,-.62],[.46,-.92],[.46,-1.04],[.08,-.92]]),...dwa(x=>Pl([[-.45,.05],[-.75,.42],[-.95,.42],[-.88,.05]],x),.16),Og(-.95,.09,.4)],
  smiglowiec:[Tu([[.7,0],[.6,.14],[.3,.22],[-.1,.2],[-.35,.08],[-1.1,.04]]),Pl([[-.95,0],[-1.08,.34],[-1.2,.34],[-1.12,0]]),{r:"W",rr:.95,z:.32}]};
KSZT.geran4=KSZT.geran3;KSZT.mgkr=KSZT.banderol;
/* n: nazwa, c: czym się wyróżnia, k: klasa, s: względna wielkość na mapie */
const MODELE={
  geran2:{n:"Gerań-2 / Shahed-136",k:"dron",c:"skrzydło delta, śmigło z tyłu"},gerbera:{n:"Gerbera",k:"dron",c:"mała, piankowa, często wabik",s:.8},lancet:{n:"Lancet",k:"dron",c:"dwa komplety skrzydeł w układzie X",s:.8},molnia:{n:"Mołnia",k:"dron",c:"proste skrzydło, dwie belki ogonowe",s:.85},orlan:{n:"Orłan / ZALA",k:"rozpoznawczy",c:"rozpoznawczy, śmigło z przodu",s:.85},
  geran3:{n:"Gerań-3 / Shahed-238",k:"odrzutowy",c:"jak Gerań-2, ale z silnikiem odrzutowym"},geran4:{n:"Gerań-4",k:"odrzutowy",c:"odrzutowa odmiana Gerania"},geran5:{n:"Gerań-5",k:"odrzutowy",c:"proste skrzydło, silnik nad kadłubem"},
  ch101:{n:"Ch-101 / Ch-555",k:"manewrujaca",c:"spłaszczony kadłub, skośne skrzydła"},kalibr:{n:"Kalibr",k:"manewrujaca",c:"smukły walec, krótkie proste skrzydła"},iskanderk:{n:"Iskander-K",k:"manewrujaca",c:"manewrujący, wystrzeliwany z lądu"},banderol:{n:"Banderol",k:"manewrujaca",c:"mały, silnik pod kadłubem",s:.85},mgkr:{n:"mały pocisk manewrujący",k:"manewrujaca",c:"kanały piszą „мгКР”",s:.85},ch59:{n:"Ch-59 / Ch-69",k:"manewrujaca",c:"szerokie stateczniki, silnik podwieszony",s:.9},ch22:{n:"Ch-22 / Ch-32",k:"manewrujaca",c:"duży, skrzydła delta, naddźwiękowy",s:1.1},oniks:{n:"Oniks",k:"manewrujaca",c:"naddźwiękowy, wlot powietrza w nosie"},
  iskanderm:{n:"Iskander-M / KN-23",k:"balistyczna",c:"stożkowy kadłub, cztery stery z tyłu"},kindzal:{n:"Kindżał",k:"balistyczna",c:"wystrzeliwany z samolotu",s:1.1},cyrkon:{n:"Cyrkon",k:"balistyczna",c:"hipersoniczny, płaski kadłub"}};
const KLASY={dron:"Drony śmigłowe",odrzutowy:"Drony odrzutowe",manewrujaca:"Pociski manewrujące",balistyczna:"Balistyczne i hipersoniczne"};
const ksztalt=k=>k.model&&KSZT[k.model]?k.model:KSZT[k.typ]?k.typ:"";
const nazwaMod=k=>MODELE[k.model]?.n||NAZ_TYP[k.typ];
/* sylwetka z góry; bez nazwanego modelu tylko obrys */
const f2=x=>+x.toFixed(2);
function sylwetka(id,{c="currentColor",r=34,az=0,pusty=!MODELE[id]&&id in NAZ_TYP}={}){
  const w=o=>`<path d="M${o.map(p=>f2(p[0])+" "+f2(-p[1])).join("L")}Z"/>`;let s="",t="";
  for(const e of KSZT[id]||KSZT[""]){
    if(e.r==="S")s+=w(e.o);else if(e.r==="T"){s+=w(lustro(e.p.map(([y,q])=>[q*e.sx,y])).map(p=>[p[0]+e.x,p[1]]))}
    else if(e.r==="P"){const y=e.o.map(p=>p[0]),a=Math.min(...y),b=Math.max(...y),g=Math.max(.035,e.g);s+=w([[e.x-g,a],[e.x+g,a],[e.x+g,b],[e.x-g,b]])}
    else if(e.r==="G")t+=`<ellipse cx="${e.x}" cy="${f2(-e.y)}" rx="${e.rr}" ry=".045" opacity=".75"/>`;
    else if(e.r==="W")t+=`<circle cy="0" r="${e.rr}" fill="none" stroke="${c}" stroke-width=".06" opacity=".7"/>`;
    else if(e.r==="O")t+=`<path d="M${e.x-e.rr} ${f2(-e.y)}L${e.x+e.rr} ${f2(-e.y)}L${e.x} ${f2(-e.y+e.l*.7)}Z" fill="#ffd9a0" opacity=".9"/>`}
  return `<svg class="syl" width="${r}" height="${r}" viewBox="-1.75 -1.75 3.5 3.5" aria-hidden="true"><g transform="rotate(${Math.round(az)||0})" fill="${pusty?"none":c}" ${pusty?`stroke="${c}" stroke-width=".11" stroke-linejoin="round"`:""}>${s}</g><g transform="rotate(${Math.round(az)||0})" fill="${c}">${t}</g></svg>`}
/* siatka trójkątów: x,y,z, nx,ny,nz, rodzaj (0 kadłub, 1 płomień, 2 śmigło) */
function siatka(id){
  const v=[],tr=(a,b,c,n,k=0)=>{for(const p of [a,b,c])v.push(...p,...n,k)};
  const nor=(a,b,c)=>{const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;return n.map(x=>x/l)};
  /* triangulacja uszami; obrysy bywają wklęsłe */
  const uszy=o=>{const P=o.map((_,i)=>i),out=[],A=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let s=0;for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length];s+=a[0]*b[1]-b[0]*a[1]}if(s<0)P.reverse();let g=0;
    while(P.length>3&&g++<300){let ok=false;for(let i=0;i<P.length;i++){const ia=P[(i+P.length-1)%P.length],ib=P[i],ic=P[(i+1)%P.length],a=o[ia],b=o[ib],c=o[ic],q=A(a,b,c);if(q<-1e-9)continue;if(q>1e-9&&P.some(j=>j!==ia&&j!==ib&&j!==ic&&A(a,b,o[j])>1e-9&&A(b,c,o[j])>1e-9&&A(c,a,o[j])>1e-9))continue;if(q>1e-9)out.push([ia,ib,ic]);P.splice(i,1);ok=true;break}if(!ok)break}out.push(P.slice(0,3));return out};
  const plyta=(o,na)=>{/* na(p,strona) -> punkt 3D */const T=uszy(o);for(const s of [0,1]){for(const t of T){const p=t.map(i=>na(o[i],s)),n=nor(...p);const zn=na(o[0],1).map((x,i)=>x-na(o[0],0)[i]),d=n[0]*zn[0]+n[1]*zn[1]+n[2]*zn[2];tr(...p,(d>0)===(s===1)?n:n.map(x=>-x))}}
    const cx=o.reduce((a,p)=>a+p[0],0)/o.length,cy=o.reduce((a,p)=>a+p[1],0)/o.length;for(let i=0;i<o.length;i++){const a=o[i],b=o[(i+1)%o.length],p=[na(a,0),na(b,0),na(b,1),na(a,1)];let n=nor(p[0],p[1],p[2]);const c=na([cx,cy],.5),m=p[0].map((x,j)=>x-c[j]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);tr(p[0],p[1],p[2],n);tr(p[0],p[2],p[3],n)}};
  for(const e of KSZT[id]||KSZT[""]){
    if(e.r==="S")plyta(e.o,(p,s)=>[p[0],p[1],e.z+(s-.5)*e.g]);
    else if(e.r==="P")plyta(e.o,(p,s)=>[e.x+(s-.5)*e.g,p[0],p[1]]);
    else if(e.r==="T"){const n=e.n||12,k0=n===4?Math.PI/4:0,pt=([y,q],a)=>[e.x+Math.cos(a)*q*e.sx,y,e.z+Math.sin(a)*q*e.sz];
      for(let i=1;i<e.p.length;i++)for(let j=0;j<n;j++){const a=k0+j/n*6.28319,b=k0+(j+1)/n*6.28319,A=pt(e.p[i-1],a),B=pt(e.p[i-1],b),C=pt(e.p[i],b),D=pt(e.p[i],a),dy=e.p[i-1][0]-e.p[i][0],dr=e.p[i][1]-e.p[i-1][1],l=Math.hypot(dy,dr)||1,N=q=>[Math.cos(q)*dy/l,dr/l,Math.sin(q)*dy/l],na=n===4?N((a+b)/2):N(a),nb=n===4?na:N(b);
        v.push(...A,...na,0,...B,...nb,0,...C,...nb,0,...A,...na,0,...C,...nb,0,...D,...na,0)}
      const o=e.p[e.p.length-1];if(o[1]>.01)for(let j=0;j<n;j++)tr([e.x,o[0],e.z],pt(o,k0+j/n*6.28319),pt(o,k0+(j+1)/n*6.28319),[0,-1,0])}
    else if(e.r==="G"||e.r==="W")for(let j=0;j<20;j++){const p=q=>e.r==="G"?[e.x+Math.cos(q)*e.rr,e.y,e.z+Math.sin(q)*e.rr]:[Math.cos(q)*e.rr,Math.sin(q)*e.rr,e.z];tr(e.r==="G"?[e.x,e.y,e.z]:[0,0,e.z],p(j/20*6.28319),p((j+1)/20*6.28319),[j%10/10,0,1],2)}
    else if(e.r==="O")for(let j=0;j<8;j++){const p=q=>[e.x+Math.cos(q)*e.rr,e.y,e.z+Math.sin(q)*e.rr],a=p(j/8*6.28319),b=p((j+1)/8*6.28319);v.push(...a,0,0,1,1,...b,0,0,1,1,e.x,e.y-e.l,e.z,0,0,0,1)}}
  return new Float32Array(v)}
/* który kształt dla samolotu z ADS-B */
const SMIGL=/^(H\d|EC|AS|A1[0-9]9|A139|B0[67]|B4\d\d|R22|R44|R66|S76|UH|H60|H64|CH47|H47|MI\d|W3|NH90|PZL|G2CA|EN28)/i,MYSL=/^(F16|F15|F35|F18|F22|EUFI|MIR2|RFAL|A10|MG29|SU2|HAWK|M346|T38|GRIP|JAS)/i;
const lotKszt=a=>SMIGL.test(a.typ||"")||a.kat==="A7"?"smiglowiec":MYSL.test(a.typ||"")||a.kat==="A6"?"mysliwiec":"samolot";
