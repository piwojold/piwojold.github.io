"use strict";
/* Mapa 3D (MapLibre GL). Wysokość lotu obiektów jest umowna: komunikaty jej nie podają.
   Pułap stref i samolotów jest prawdziwy, tylko powiększony WYS razy, żeby było go widać. */
let ML=null;
const PUL=5600,WYS=2,KMST=111.32;
const kolo=(r,n=10,cx=0,cy=0)=>[...Array(n)].map((_,i)=>[cx+r*Math.cos(i/n*6.2832),cy+r*Math.sin(i/n*6.2832)]);
const naMape=(k,p)=>[k[0]+p[0]/(KMST*Math.cos(k[1]*Math.PI/180)),k[1]+p[1]/KMST];
const F=(g,p={})=>({type:"Feature",properties:p,geometry:g}),FC=f=>({type:"FeatureCollection",features:f});
const kmp=(a,b)=>Math.hypot((b[0]-a[0])*KMST*Math.cos((a[1]+b[1])*Math.PI/360),(b[1]-a[1])*KMST);
/* zagęszczenie łamanej, żeby wstęgi leżały na rzeźbie terenu */
const gesto=(l,co)=>{const o=[l[0]];for(let i=1;i<l.length;i++){const n=Math.max(1,Math.ceil(kmp(l[i-1],l[i])/co));for(let j=1;j<=n;j++)o.push([l[i-1][0]+(l[i][0]-l[i-1][0])*j/n,l[i-1][1]+(l[i][1]-l[i-1][1])*j/n])}return o};
const KOLS={zakaz:"#6fd3ff",wojsko:"#a99bff",adiz:"#58c7b6",lotnisko:"#7f9fd6",inne:"#9aa8bd"};
/* przyjęte prędkości przelotowe, te same co w silniku */
const PRED={odrzutowy:420,dron:185,manewrujaca:800,rozpoznawczy:120};
const zgasla=k=>k.stan==="koniec"||k.stan==="wygasla";
class Mapa3D{
  constructor(id,o={}){
    this.o=o;this.el=document.getElementById(id);const st=getComputedStyle(document.documentElement);this.v=n=>st.getPropertyValue(n).trim();this.tr=[];this.lot=[];this.str=[];
    this.spokoj=matchMedia("(prefers-reduced-motion:reduce)").matches;
    this.wid={center:[24.2,50.85],zoom:innerWidth<700?5.7:6.55,pitch:54,bearing:-14};this.start=this.spokoj?this.wid:{center:[27,50.2],zoom:5,pitch:12,bearing:14};
    this.m=new ML.Map({container:id,style:{version:8,sources:{},layers:[{id:"tlo",type:"background",paint:{"background-color":"#070d18"}}]},...this.start,minZoom:4.6,maxZoom:11.5,maxPitch:75,maxBounds:[[11.5,45.6],[36,57]],attributionControl:false,cooperativeGestures:!!o.powiat&&innerWidth<700,locale:{"NavigationControl.ZoomIn":"Przybliż","NavigationControl.ZoomOut":"Oddal","NavigationControl.ResetBearing":"Przeciągnij, żeby obrócić. Kliknij, żeby ustawić północ u góry","CooperativeGesturesHandler.WindowsHelpText":"Przytrzymaj Ctrl, żeby przybliżyć mapę","CooperativeGesturesHandler.MacHelpText":"Przytrzymaj ⌘, żeby przybliżyć mapę","CooperativeGesturesHandler.MobileHelpText":"Przesuwaj mapę dwoma palcami","Popup.Close":"Zamknij","Map.Title":"Mapa","AttributionControl.ToggleAttribution":"Pokaż źródła mapy"},canvasContextAttributes:{antialias:true}});
    if(o.odstep)this.m.setPadding(o.odstep());
    this.m.addControl(new ML.NavigationControl({visualizePitch:true}),"top-right");
    this.m.addControl(new ML.AttributionControl({compact:true,customAttribution:'© OpenStreetMap przez geoBoundaries (ODbL), Natural Earth, © GeoNames (CC BY 4.0), rzeźba: USGS (SRTM, GMTED2010), NOAA (ETOPO1), Copernicus (EU-DEM)'}),"bottom-left");this.m.once("load",()=>setTimeout(()=>this.el.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show"),6000));
    const b=document.createElement("button");b.className="rzut";b.type="button";b.textContent="Widok z góry";b.onclick=()=>this.rzut();this.el.append(b);this.brz=b;
    this.nad=document.createElement("div");this.nad.className="nad";this.el.append(this.nad);this.ety=new Map();
    this.gotowa=new Promise((ok,zle)=>{this.m.once("load",()=>this.wczytaj().then(ok,zle));setTimeout(()=>zle(new Error("mapa 3D nie wystartowała")),20000)});
  }
  /* poświata idzie po wygładzonym przebiegu, bo na meandrach rzek rozmyta linia nakłada się na siebie */
  wygladz(g,kr=.09){const o=[];let d=0,sx=0,sy=0,n=0;for(let i=0;i<g.length;i++){if(i)d+=Math.hypot((g[i][0]-g[i-1][0])*.63,g[i][1]-g[i-1][1]);sx+=g[i][0];sy+=g[i][1];n++;if(d>kr||i===g.length-1){o.push([sx/n,sy/n]);d=sx=sy=n=0}}return o.map((p,i)=>i&&i<o.length-1?[(o[i-1][0]+2*p[0]+o[i+1][0])/4,(o[i-1][1]+2*p[1]+o[i+1][1])/4]:p)}
  rzut(){const g=this.m.getPitch()>8;this.m.easeTo({pitch:g?0:54,bearing:g?0:-14,duration:this.spokoj||this.bezAnim?0:900})}
  calosc(){this.m.easeTo({...this.wid,duration:this.spokoj||this.bezAnim?0:900})}
  async wczytaj(){
    const m=this.m,v=this.v,j=n=>fetch(BAZA+"geo/"+n+".json").then(r=>{if(!r.ok)throw new Error(n);return r.json()});
    const [kr,ob,wo,po,pa,gr,rz,sw]=await Promise.all(["kraje","obl","woj","pow","pasma","granica","rozwiniecie","swiatla"].map(j));this.roz=rz;this.powiaty=po.features.map(f=>f.properties);this.gran=this.wygladz(gr,.05);
    const s=(n,d)=>m.addSource(n,{type:"geojson",data:d}),w=(id,type,source,paint,x={})=>m.addLayer({id,type,source,paint,...x});
    for(const [n,d] of Object.entries({kraje:kr,obl:ob,woj:wo,pow:po,pasma:pa,gran:F({type:"LineString",coordinates:gr}),poswiata:F({type:"LineString",coordinates:this.wygladz(gr)}),swiatla:FC(sw.map(([o,a,p])=>F({type:"Point",coordinates:[o,a]},{p})))}))s(n,d);
    for(const n of ["gps","strefy","slady","cele","punkty"])s(n,FC([]));
    const dem={type:"raster-dem",tiles:[new URL(BAZA,location.href).href+"geo/dem/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,minzoom:4,maxzoom:7,bounds:[11.3,45.1,33.7,56.9]};m.addSource("teren",dem);m.addSource("cien",dem);
    w("kraje","fill","kraje",{"fill-color":"#0d1626"});w("obl","fill","obl",{"fill-color":"#13213a"});w("woj","fill","woj",{"fill-color":"#24406b"});
    m.addLayer({id:"barwa",type:"color-relief",source:"cien",paint:{"color-relief-opacity":.38,"color-relief-color":["interpolate",["linear"],["elevation"],-5,"#050b16",0,"#0d2036",120,"#142c48",220,"#274a6b",350,"#4b6f86",700,"#7f9a9d",1300,"#c3cfcb",2200,"#ffffff"]}});
    m.addLayer({id:"rzezba",type:"hillshade",source:"cien",paint:{"hillshade-exaggeration":.9,"hillshade-shadow-color":"#02060e","hillshade-highlight-color":"#9cc0ef","hillshade-accent-color":"#081020","hillshade-illumination-direction":305,"hillshade-illumination-anchor":"map"}});
    const z2=(a,b)=>["interpolate",["exponential",1.7],["zoom"],5,["*",a,["+",.35,["get","p"]]],11,["*",b,["+",.35,["get","p"]]]];
    w("sw-p","circle","swiatla",{"circle-color":"#ff9d3c","circle-radius":z2(2.6,46),"circle-blur":1,"circle-opacity":["interpolate",["linear"],["get","p"],0,.10,1,.2,3,.42],"circle-pitch-alignment":"map"},{filter:[">=",["get","p"],.5]});
    w("sw-j","circle","swiatla",{"circle-color":"#ffe3b0","circle-radius":z2(.75,9),"circle-blur":.8,"circle-opacity":["interpolate",["linear"],["get","p"],0,.35,1.5,.8],"circle-pitch-alignment":"map"});
    w("al-w","fill","obl",{"fill-color":"#ff2f4a","fill-opacity":.13},{filter:["in",["get","n"],["literal",[]]]});w("al-p","line","obl",{"line-color":"#ff4d63","line-width":9,"line-blur":9,"line-opacity":.5},{filter:["in",["get","n"],["literal",[]]]});
    w("gps","fill","gps",{"fill-color":["get","c"],"fill-opacity":["get","o"]});
    w("obl-l","line","obl",{"line-color":"#4d6a99","line-width":.8,"line-opacity":.55});w("woj-l","line","woj",{"line-color":"#8fb0e3","line-width":1,"line-opacity":.45});w("kraje-l","line","kraje",{"line-color":"#6c89b8","line-width":1.2,"line-opacity":.8});
    w("pow-k","fill","pow",{"fill-color":"#fff","fill-opacity":0});w("pow-moj","line","pow",{"line-color":"#fff","line-width":2.5},{filter:["==",["get","id"],-1]});
    w("str-w","fill","strefy",{"fill-color":["get","c"],"fill-opacity":["get","o"]});
    w("str-l","line","strefy",{"line-color":["get","c"],"line-width":["get","g"],"line-opacity":["*",.32,["get","g"]]},{filter:["get","teraz"]});
    w("str-p","line","strefy",{"line-color":["get","c"],"line-width":1,"line-opacity":.4,"line-dasharray":[3,3]},{filter:["!",["get","teraz"]]});
    w("pasma","line","pasma",{"line-color":v("--granica"),"line-width":1.2,"line-opacity":["case",["==",["get","km"],20],.7,.35],"line-dasharray":[2,3]});
    w("gran-p","line","poswiata",{"line-color":v("--granica"),"line-width":26,"line-blur":24,"line-opacity":.55},{layout:{"line-join":"round","line-cap":"round"}});w("gran-l","line","gran",{"line-color":"#ffe0ee","line-width":2.2},{layout:{"line-join":"round"}});
    w("cienie","line","slady",{"line-color":"#01040a","line-width":8,"line-blur":7,"line-opacity":.7});w("slady","line","slady",{"line-color":["get","c"],"line-width":1.2,"line-opacity":["*",.45,["get","o"]]});
    w("cele","line","cele",{"line-color":["get","c"],"line-width":2,"line-opacity":.85,"line-dasharray":[1,2.5]});
    w("puls","circle","punkty",{"circle-color":"transparent","circle-radius":0,"circle-stroke-color":["get","c"],"circle-stroke-width":2,"circle-stroke-opacity":0,"circle-pitch-alignment":"map"},{filter:[">=",["get","w"],3]});
    w("stopa-p","circle","punkty",{"circle-color":["get","c"],"circle-radius":22,"circle-blur":1,"circle-opacity":["*",.5,["get","o"]],"circle-pitch-alignment":"map"});
    w("stopa","circle","punkty",{"circle-color":["get","c"],"circle-radius":3.5,"circle-opacity":["*",.95,["get","o"]],"circle-pitch-alignment":"map"});
    w("zagr","fill-extrusion","pow",{"fill-extrusion-color":v("--p3"),"fill-extrusion-opacity":.3,"fill-extrusion-height":1800},{filter:["in",["get","id"],["literal",[]]]});
    m.setTerrain({source:"teren",exaggeration:9});
    m.setSky({"sky-color":"#040914","horizon-color":"#3f3a68","fog-color":"#0e1830","fog-ground-blend":.5,"horizon-fog-blend":.75,"sky-horizon-blend":.8,"atmosphere-blend":0});
    m.setLight({anchor:"map",position:[1.4,300,38],color:"#ffffff",intensity:.45});
    this.w=new Warstwa();this.w.stoi=this.spokoj;m.addLayer(this.w);this.w.poRys=()=>this.nadpisy();
    this.et=MIASTA.map(([n,a,b,d])=>{const e=document.createElement("div");e.className="miasto"+(d?" duze":"");e.textContent=n;return[new ML.Marker({element:e,anchor:"left",offset:[7,0],opacityWhenCovered:"0.25"}).setLngLat([b,a]).addTo(m),d]});
    for(const f of pa.features){const c=(f.geometry.type==="LineString"?f.geometry.coordinates:f.geometry.coordinates.flat()).reduce((a,b)=>Math.abs(b[1]-51.78)<Math.abs(a[1]-51.78)&&b[0]>23?b:a),e=document.createElement("div");e.className="miasto km";e.textContent=f.properties.km+" km";new ML.Marker({element:e}).setLngLat(c).addTo(m)}
    const zo=()=>{const z=m.getZoom();for(const [k,d] of this.et)k.getElement().hidden=!d&&z<6.9;this.brz.textContent=m.getPitch()>8?"Widok z góry":"Widok 3D"};m.on("moveend",zo);zo();
    let rk=0;m.on("zoom",()=>{if(!rk)rk=requestAnimationFrame(()=>{rk=0;this.modele()})});
    /* gdy doczyta się rzeźba, ściany muszą usiąść na nowej wysokości */
    let od=0,su=null;m.on("idle",()=>{const q=[[23.6,51.1],[22.7,49.5],[24,49.8],[25.3,50.7],[20,49.4]].map(p=>Math.round(m.queryTerrainElevation(p)||0)).join();if(q!==su){su=q;clearTimeout(od);od=setTimeout(()=>{this.modele();this.scianyStref();this.kurtyna()},50)}});
    m.on("click",e=>this.klik(e));m.on("mousemove",e=>{m.getCanvas().style.cursor=this.traf(e.point)?"pointer":""});
    this.ok=true;this.kurtyna();if(!this.spokoj){this.tetno();m.easeTo({...this.wid,duration:3600,easing:x=>1-(1-x)**3})}
  }
  kurtyna(){const c0=rgb(this.v("--granica")),l=gesto(this.gran,7),q=[];let s=0;
    /* granica jaśnieje i zmienia kolor tam, gdzie coś jest najbliżej */
    const zag=this.tr.filter(k=>!zgasla(k)&&waga(k)>=2).map(k=>({p:k.wlot&&k.d>0?[k.wlot[1],k.wlot[0]]:[k.lon,k.lat],c:rgb(this.v("--p"+waga(k)))}));
    const st=l.map(p=>{let f=0,c=c0;for(const z of zag){const d=kmp(p,z.p),x=Math.exp(-d*d/2450);if(x>f){f=x;c=z.c}}return{c:c0.map((v,i)=>v+(c[i]-v)*Math.min(1,f*1.3)),a:.5+.5*f,h:8000*(1+.9*f)}});for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],A=st[i-1],B=st[i],za=this.w.teren(...a),zb=this.w.teren(...b),d=s;s+=kmp(a,b);q.push([[...a,za,A.c,A.a,d,0,3],[...b,zb,B.c,B.a,s,0,3],[...b,zb+B.h,B.c,B.a,s,1,3],[...a,za+A.h,A.c,A.a,d,1,3]])}this.w.wstaw("granica",q);this.m.triggerRepaint()}
  /* co jest pod kursorem: najpierw obiekty, potem samoloty */
  traf(p){if(!this.ok)return null;let n=null,o=24;for(const [t,l] of [["o",this.w.ob],["s",this.w.sam]]){for(const x of l){const e=this.w.ekran(x.o,x.a,x.h);if(!e)continue;const d=Math.hypot(e[0]-p.x,e[1]-p.y);if(d<o){o=d;n={t,id:x.id,i:x.i}}}if(n)return n}return n}
  klik(e){const f=this.traf(e.point);if(f){if(f.t==="s"){const s=this.lot[f.i];if(s)this.dymek(s.lat,s.lon,this.lotOpis(s));return}this.wybierz(f.id);return}
    if(this.o.mapa&&this.o.mapa(e.lngLat.lat,e.lngLat.lng))return;
    if(this.o.powiat){const p=this.m.queryRenderedFeatures(e.point,{layers:["pow-k"]})[0];if(p)this.o.powiat(p.properties);return}
    const z=this.str.length&&this.m.queryRenderedFeatures(e.point,{layers:["str-w"]});if(z&&z.length){const s=[...new Set(z.map(x=>x.properties.id))].map(i=>this.str.find(q=>q.id===i)).filter(Boolean);if(s.length)this.dymek(e.lngLat.lat,e.lngLat.lng,this.strOpis(s))}}
  wybierz(id){if(this.o.obiekt)this.o.obiekt(id);else this.pokaz(id,true)}
  /* pełny ruch, gdy coś leci; w spokoju rzadsze odświeżanie. Na wolnym sprzęcie animacja sama się wyłącza */
  animuj(tak){this.bezAnim=!tak;document.body.classList.toggle("oszcz",!tak);this.w.stoi=!tak||this.spokoj;this.m.triggerRepaint()}
  tetno(){let ost=0,pop=0,wol=0;const k=t=>{requestAnimationFrame(k);if(document.hidden||this.bezAnim){pop=0;return}if(pop&&t-pop>120){if((wol+=Math.min(1500,t-pop))>5000){this.animuj(false);this.o.wolno&&this.o.wolno();return}}else wol=Math.max(0,wol-20);pop=t;
    const leci=this.tr.some(x=>!zgasla(x));if(t-ost<(leci||this.krec?33:90))return;ost=t;
    if(this.alarmy_n){const f=.5+.5*Math.sin(t/900);this.m.setPaintProperty("al-w","fill-opacity",.08+.1*f);this.m.setPaintProperty("al-p","line-opacity",.3+.4*f)}
    if(this.krec&&!this.m.isMoving())this.m.setBearing(this.m.getBearing()+.12);if(this.tr.some(x=>waga(x)>=3)){const f=(t%1800)/1800;this.m.setPaintProperty("puls","circle-radius",8+56*f);this.m.setPaintProperty("puls","circle-stroke-opacity",.9*(1-f))}this.m.triggerRepaint()};requestAnimationFrame(k)}
  skala(){return Math.min(24,Math.max(.8,14.5*2**(6.5-this.m.getZoom())))} /* km na jednostkę bryły: stały rozmiar na ekranie */
  modele(){if(!this.ok)return;const s=this.skala(),g=s*.05,q=[],T=(o,a)=>this.w.teren(o,a),now=performance.now(),st0=new Map(this.w.ob.map(x=>[x.id,x])),sto=[];
    this.w.ob=this.tr.map(k=>{const w=waga(k),zg=zgasla(k),pp=st0.get(k.id),c=rgb(zg?"#5d6f8c":this.v("--p"+w)),H=zg?s*200:PUL,l=(k.slad||[]).map(p=>[p[2],p[1]]);
      if(!zg&&l.length>1){const d=gesto(l,6),n=d.length;let u=0;for(let i=1;i<n;i++){const a=d[i-1],b=d[i],f0=((i-1)/(n-1))**1.4,f1=(i/(n-1))**1.4,h0=H*(.55+.45*f0),h1=H*(.55+.45*f1),za=T(...a),zb=T(...b),u0=u;u+=kmp(a,b);
        q.push([[...a,za,c,0,u0,0,1],[...b,zb,c,0,u,0,1],[...b,zb+h1,c,.5*f1+.04,u,1,1],[...a,za+h0,c,.5*f0+.04,u0,1,1]]);
        const kx=KMST*Math.cos(a[1]*Math.PI/180),dx=(b[0]-a[0])*kx,dy=(b[1]-a[1])*KMST,L=Math.hypot(dx,dy)||1,nx=-dy/L*g,ny=dx/L*g,P=(p,z)=>naMape(p,[nx*z,ny*z]);
        q.push([[...P(a,1),za+h0,c,.95*f0+.05,u0,0,1],[...P(b,1),zb+h1,c,.95*f1+.05,u,0,1],[...P(b,-1),zb+h1,c,.95*f1+.05,u,0,1],[...P(a,-1),za+h0,c,.95*f0+.05,u0,0,1]])}}
      if(!zg){const p=[k.lon,k.lat],z=T(...p);for(const [x,y] of [[g*.4,0],[0,g*.4]]){const a=naMape(p,[x,y]),b=naMape(p,[-x,-y]);q.push([[...a,z,c,.9,0,0,0],[...b,z,c,.9,0,0,0],[...b,z+H,c,.35,0,1,0],[...a,z+H,c,.35,0,1,0]])}}
      /* stożek: dokąd obiekt doleci w 10 minut, jeśli utrzyma kurs; kreski co 5 minut */
      if(!zg&&k.az!=null&&w>=1&&PRED[k.typ]){const R=Math.min(140,PRED[k.typ]/6),N=10,B=6,pk=(r,b)=>{const a=(k.az+b*13)*Math.PI/180,q=naMape([k.lon,k.lat],[Math.sin(a)*R*r,Math.cos(a)*R*r]);return[...q,T(...q)+250,c,.5*(1-r)*(w>=2?1:.55)+.05,r*2,b,4]};for(let i=0;i<N;i++)for(let j=0;j<B;j++){const r0=i/N,r1=(i+1)/N,b0=j/B*2-1,b1=(j+1)/B*2-1;sto.push([pk(r0,b0),pk(r1,b0),pk(r1,b1),pk(r0,b1)])}}
      if(!zg&&k.wlot&&k.d>0&&k.do_wlotu<=150&&w>=2){const p=[k.wlot[1],k.wlot[0]],z=T(...p);for(const [x,y] of [[g*1.1,0],[0,g*1.1]]){const a=naMape(p,[x,y]),b=naMape(p,[-x,-y]);sto.push([[...a,z,c,.95,0,0,0],[...b,z,c,.95,0,0,0],[...b,z+15000,c,0,0,1,0],[...a,z+15000,c,0,0,1,0]])}}
      let p0=null,t0=0;if(pp){if(pp.o===k.lon&&pp.a===k.lat){p0=pp.p0;t0=pp.t0}else{const q=this.w.poz_(pp);if(kmp(q,[k.lon,k.lat])<200&&!this.spokoj&&!this.bezAnim){p0=q;t0=now}}}
      return{id:k.id,w,p0,t0,o:k.lon,a:k.lat,h:H,az:k.az||0,s:s*(MODELE[k.model]?.s||1)*(w>=2?1.12:.88),c,al:zg?.55:1,k:k.az==null&&!k.model?"":ksztalt(k)}});
    this.w.sam=this.lot.map((a,i)=>({i,o:a.lon,a:a.lat,h:(+a.alt||0)*.3048*WYS,az:a.az||0,s:s*.62,c:rgb(a.woj?"#ff9fd0":"#c3d2ea"),k:lotKszt(a)}));
    this.w.wstaw("slady",q);this.w.wstaw("stozki",sto);this.m.triggerRepaint()}
  /* podpisy nad obiektami przy granicy; HTML, żeby były ostre */
  nadpisy(){const m=[];for(const k of this.tr){if(zgasla(k)||waga(k)<1)continue;const e=this.w.gdzie(k.id);if(e)m.push([k,e])}m.sort((a,b)=>waga(b[0])-waga(a[0])||a[0].d-b[0].d);const jest=new Set(),zaj=[];
    for(const [k,[x,y]] of m.slice(0,innerWidth<700?3:7)){let d=this.ety.get(k.id);if(!d){d=document.createElement("button");d.type="button";d.onclick=()=>this.wybierz(k.id);this.nad.append(d);this.ety.set(k.id,d)}const h=`${this.wyb===k.id?"<u></u>":""}<b>${esc(k.n>1?k.n+" × ":"")}${esc(krotko(k))}</b><span>${k.d>0?k.d+" km":"w Polsce"}${k.eta!=null&&k.d>0&&k.d<=120?", ok. "+k.eta+" min":""}</span>`;if(d._h!==h){d._h=h;d.innerHTML=h;d.className="etyk p"+waga(k)+(this.wyb===k.id?" wyb":"");d._w=d.offsetWidth}
      let Y=y-54,X=x+20;for(let i=0;i<6;i++){if(!zaj.some(z=>Math.abs(z[1]-Y)<44&&X<z[0]+z[2]+6&&X+d._w>z[0]-6))break;Y-=46}zaj.push([X,Y,d._w]);d.style.transform=`translate(${Math.round(X)}px,${Math.round(Y)}px)`;jest.add(k.id)}
    for(const [i,d] of this.ety)if(!jest.has(i)){d.remove();this.ety.delete(i)}}
  rysuj(tr,opis){this.tr=tr;this.opis=opis;if(!this.ok)return;const kl=JSON.stringify(tr.map(k=>[k.id,k.lat,k.lon,k.az,k.stan,k.model,k.typ,k.n,waga(k),k.cel,k.wlot,(k.slad||[]).length]));if(kl===this.klr&&this.otw==null&&this.sled==null)return;this.klr=kl;const c=k=>this.v("--p"+waga(k)),S=n=>this.m.getSource(n);
    S("slady").setData(FC(tr.filter(k=>(k.slad||[]).length>1).map(k=>F({type:"LineString",coordinates:k.slad.map(p=>[p[2],p[1]])},{c:c(k),o:zgasla(k)?.4:1}))));
    S("cele").setData(FC(tr.filter(k=>k.cel&&!zgasla(k)).map(k=>F({type:"LineString",coordinates:[[k.lon,k.lat],[k.cel[2],k.cel[1]]]},{c:c(k)}))));
    S("punkty").setData(FC(tr.map(k=>F({type:"Point",coordinates:[k.lon,k.lat]},{c:c(k),w:zgasla(k)?0:waga(k),id:k.id,o:zgasla(k)?.4:1}))));this.modele();this.kurtyna();if(this.sled!=null){const k=tr.find(x=>x.id===this.sled&&!zgasla(x));if(k)this.m.easeTo({center:[k.lon,k.lat],duration:this.spokoj||this.bezAnim?0:1500});else this.sled=null}
    if(this.otw!=null){const k=tr.find(x=>x.id===this.otw);if(k&&opis){this.dym.setLngLat([k.lon,k.lat]);const h=opis(k);if(this.dymH!==h){this.dymH=h;this.dym.setHTML(h)}}else if(this.dym)this.dym.remove()}}
  alarmy(l){if(!this.ok)return;const k=l.join();if(k===this.alk)return;this.alk=k;this.alarmy_n=l.length;for(const w of ["al-w","al-p"])this.m.setFilter(w,["in",["get","n"],["literal",l]])}
  skup(id){const k=this.tr.find(x=>x.id===id);this.wyb=id;for(const d of this.ety.values())d._h="";if(k)this.m.easeTo({center:[k.lon,k.lat],zoom:Math.max(7.4,this.m.getZoom()),pitch:Math.max(50,this.m.getPitch()),duration:this.spokoj||this.bezAnim?0:1200});this.m.triggerRepaint()}
  odstep(p){this.m.easeTo({padding:p,duration:this.spokoj||this.bezAnim?0:450})}
  /* zrzut samej mapy z podpisem źródeł */
  zrzut(tyt){return new Promise(ok=>{this.m.once("render",()=>{const s=this.m.getCanvas(),c=document.createElement("canvas");c.width=s.width;c.height=s.height;const x=c.getContext("2d"),d=s.width/s.clientWidth;x.drawImage(s,0,0);x.font=`${11*d}px Overpass,sans-serif`;x.fillStyle="rgba(6,11,21,.75)";x.fillRect(0,c.height-22*d,c.width,22*d);x.fillStyle="#c7d4e8";x.fillText(tyt+"  |  granice © OpenStreetMap przez geoBoundaries, Natural Earth, miejscowości © GeoNames, rzeźba USGS, NOAA, Copernicus",10*d,c.height-7*d);for(const [k,e] of this.ety){const q=this.w.gdzie(k);if(!q)continue;x.font=`700 ${13*d}px Overpass,sans-serif`;x.fillStyle="#fff";x.strokeStyle="#060b15";x.lineWidth=4*d;const t=e.innerText.replace(/\n/g,", ");x.strokeText(t,(q[0]+18)*d,(q[1]-26)*d);x.fillText(t,(q[0]+18)*d,(q[1]-26)*d)}c.toBlob(ok,"image/png")});this.m.triggerRepaint()})}
  podswietl(ids,poz,moj){if(!this.ok)return;const k=JSON.stringify([ids,poz,moj]);if(k===this.pk)return;this.pk=k;this.m.setFilter("zagr",["in",["get","id"],["literal",ids]]);this.m.setPaintProperty("zagr","fill-extrusion-color",this.v("--p"+Math.max(2,poz)));this.m.setFilter("pow-moj",["==",["get","id"],moj??-1])}
  dymek(lat,lon,h,wys=0){if(this.dym)this.dym.remove();let y=0;if(wys){const a=this.w.ekran(lon,lat,0),b=this.w.ekran(lon,lat,wys);if(a&&b)y=a[1]-b[1]}
    const d=new ML.Popup({maxWidth:"330px",offset:[0,-y-14]}).setLngLat([lon,lat]).setHTML(h).addTo(this.m);d.on("close",()=>{if(this.dym===d){this.otw=null;this.dym=null}});this.dym=d;return{set:x=>d.setHTML(x)}}
  pokaz(id,bez){const k=this.tr.find(x=>x.id===id);if(!k)return;if(!bez)this.m.easeTo({center:[k.lon,k.lat],zoom:Math.max(7.6,this.m.getZoom()),duration:this.spokoj||this.bezAnim?0:900});if(this.opis){this.dymH=this.opis(k);this.dymek(k.lat,k.lon,this.dymH,PUL);this.otw=id}}
  samoloty(l,op){this.lot=l;this.lotOpis=op;this.modele()}
  strefy(l,op){this.str=l;this.strOpis=op;if(!this.ok)return;this.m.getSource("strefy").setData(FC(l.flatMap(z=>z.poly.map(p=>F({type:"Polygon",coordinates:[p]},{id:z.id,c:KOLS[z.gr],teraz:!!z.teraz,g:z.wsch&&z.typ==="R"?2.4:z.gr==="zakaz"?1.6:1,o:z.gr==="adiz"?.02:z.wsch&&z.typ==="R"?.13:z.gr==="zakaz"?.07:z.teraz?.03:.012})))));this.scianyStref()}
  strefaPokaz(id){const z=this.str.find(x=>x.id===id);if(!z)return;const p=z.poly.flat(),x=p.map(q=>q[0]),y=p.map(q=>q[1]);this.m.fitBounds([[Math.min(...x),Math.min(...y)],[Math.max(...x),Math.max(...y)]],{maxZoom:8.5,pitch:this.m.getPitch(),bearing:this.m.getBearing(),duration:this.spokoj||this.bezAnim?0:900});const c=[(Math.min(...x)+Math.max(...x))/2,(Math.min(...y)+Math.max(...y))/2];this.dymek(c[1],c[0],this.strOpis([z]))}
  scianyStref(){if(!this.ok)return;const q=[];for(const z of this.str){if(!z.teraz)continue;const o=z.okna[0],c=rgb(KOLS[z.gr]),R=z.wsch&&z.typ==="R",si=R?1:z.gr==="zakaz"?.7:o.d>0?.22:.42,dol=o.d*WYS,gora=Math.min(o.g??13000,13000)*WYS;
      for(const p of z.poly){const l=gesto(p,R?7:14);let u=0;for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],za=this.w.teren(...a),zb=this.w.teren(...b),u0=u;u+=kmp(a,b);const r=R?2:0,w=(h0,h1,a0,a1,rr)=>q.push([[...a,za+h0,c,a0*si,u0,h0/1000,rr],[...b,zb+h0,c,a0*si,u,h0/1000,rr],[...b,zb+h1,c,a1*si,u,h1/1000,rr],[...a,za+h1,c,a1*si,u0,h1/1000,rr]]);
        w(dol,gora,R?.3:.2,R?.12:.04,r);w(gora-(R?160:80),gora+(R?160:80),.8,.8,0);if(dol>0)w(dol-60,dol+60,.4,.4,0)}}}
    this.w.wstaw("strefy",q);this.m.triggerRepaint()}
  gps(l){this.m.getSource('gps').setData(FC(gpsPola(l).map(k=>F({type:'Polygon',coordinates:[[[k.b,k.a],[k.b+.5,k.a],[k.b+.5,k.a+.5],[k.b,k.a+.5],[k.b,k.a]]]},{c:k.c,o:k.o}))))}
  podklad(tak){const m=this.m;if(tak&&!m.getSource("osm")){m.addSource("osm",{type:"raster",tiles:["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],tileSize:256,maxzoom:12,attribution:"© autorzy OpenStreetMap"});m.addLayer({id:"osm",type:"raster",source:"osm",paint:{"raster-opacity":.45,"raster-saturation":-.7,"raster-brightness-max":.75}},"barwa")}else if(m.getLayer("osm"))m.setLayoutProperty("osm","visibility",tak?"visible":"none")}
  /* chmury z Meteosata: podczerwień 10,5 µm; zimne wierzchołki chmur są jasne, ciemny ląd staje się przezroczysty */
  chmury(tak){const m=this.m;if(!tak){if(m.getLayer("chmury")){m.removeLayer("chmury");m.removeSource("chmury")}return}
    if(!this.prot){this.prot=true;ML.addProtocol("chmury",async(p,ab)=>{const r=await fetch(p.url.replace("chmury://","https://"),{signal:ab.signal});if(!r.ok)throw new Error("EUMETSAT "+r.status);const b=await createImageBitmap(await r.blob()),c=new OffscreenCanvas(b.width,b.height),x=c.getContext("2d",{willReadFrequently:true});x.drawImage(b,0,0);const d=x.getImageData(0,0,b.width,b.height),q=d.data;for(let i=0;i<q.length;i+=4){const j=Math.min(1,Math.max(0,(q[i]-108)/105));q[i]=205;q[i+1]=220;q[i+2]=245;q[i+3]=q[i+3]?Math.round(j*j*(3-2*j)*205):0}x.putImageData(d,0,0);return{data:await (await c.convertToBlob()).arrayBuffer()}})}
    this.chmury(false);const t=Math.floor(Date.now()/600000);m.addSource("chmury",{type:"raster",tiles:["chmury://view.eumetsat.int/geoserver/wms?service=WMS&version=1.3.0&request=GetMap&layers=mtg_fd:ir105_hrfi&styles=&format=image/png&transparent=true&crs=EPSG:3857&width=256&height=256&bbox={bbox-epsg-3857}&n="+t],tileSize:256,maxzoom:7,attribution:"chmury: © EUMETSAT"});
    m.addLayer({id:"chmury",type:"raster",source:"chmury",paint:{"raster-opacity":.6,"raster-fade-duration":600}},"obl-l")}
}
/* wybór silnika: 3D, a na sprzęcie bez WebGL 2 zwykła mapa płaska */
async function nowaMapa(id,o){
  try{const t=document.createElement("canvas").getContext("webgl2");if(!t)throw new Error("brak WebGL 2");t.getExtension("WEBGL_lose_context")?.loseContext();
    ML=await import(new URL(BAZA+"s/maplibre-gl.mjs",location.href).href);ML.setWorkerUrl(new URL(BAZA,location.href).href+"s/maplibre-gl-worker.mjs");const m=new Mapa3D(id,o);
    try{await m.gotowa}catch(e){m.m.remove();throw e}return m}
  catch(e){console.info("Mapa płaska:",e.message);const s=document.getElementById(id);s.className="";s.innerHTML="";const m=new Mapa2D(id,o);await m.gotowa;return m}
}
