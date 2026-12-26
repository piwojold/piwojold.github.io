"use strict";
const NAZ_TYP={odrzutowy:"jet drone",dron:"drone",manewrujaca:"cruise missile",balistyczna:"ballistic missile",rozpoznawczy:"reconnaissance drone",bomba:"guided bomb","":"unidentified object"};
const KOL=["var(--p0)","var(--p1)","var(--p2)","var(--p3)","var(--p4)"];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const godz=(t,s)=>new Date(t*1000).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",second:s?"2-digit":undefined,timeZone:"Europe/Warsaw"});
const dzien=t=>new Date(t*1000).toLocaleDateString("en-GB",{day:"numeric",month:"long",timeZone:"Europe/Warsaw"});
const temu=(t,n)=>{const m=Math.max(0,Math.round((n-t)/60));return m<1?"just now":m<60?m+" min ago":Math.floor(m/60)+" h ago"};
/* waga trasy: jak bardzo dotyczy granicy */
const waga=k=>k.pl>=2||(k.pl&&k.ku_zr>=2)?4:(k.pl||(k.d<=20&&k.ku))?3:k.d<=60?2:(k.d<=120||k.ku)?1:0;
const odl=k=>k.d>0?k.d+" km from the border":k.pl?"report from Poland, "+Math.abs(k.d)+" km from the border":"right at the border";
/* skąd wiadomo o trasie: nazwa kanału, godzina i odnośnik do wpisu */
let SPIS={};const spisuj=l=>{SPIS={};for(const z of l||[])SPIS[z.h.toLowerCase()]=z};const nazwaZr=h=>SPIS[h.toLowerCase()]?.nazwa||h;
const ZNAK={oficjalne:"official",alarmy:"alerts",monitoring:"monitoring",media:"media",pokaz:"demo"};
const odnosnik=(h,id,t)=>/^demo/.test(h)||!/^[\w\/]+$/.test(id||h)?esc(t):`<a href="https://t.me/${esc(id||h)}" target="_blank" rel="noreferrer noopener">${esc(t)}</a>`;
const zrodlaTrasy=(k,ile=5)=>!k.zrodla||!k.zrodla.length?"":`<ul class="zrl">${k.zrodla.slice(0,ile).map(z=>`<li><time>${godz(z.t)}</time> ${odnosnik(z.h,z.id,nazwaZr(z.h))}${z.kopia?` <span>copied from: ${esc(nazwaZr(z.kopia))}</span>`:""}</li>`).join("")}${k.zrodla.length>ile?`<li><span>and ${k.zrodla.length-ile}</span></li>`:""}</ul>`;
/* krótka nazwa na etykietę */
const krotko=k=>(MODELE[k.model]?.n||NAZ_TYP[k.typ]||"obiekt").split(" / ")[0].replace(/^(pocisk|ballistic|jet|cruise|reconnaissance|guided|unidentified|small|drone)/,x=>x[0].toUpperCase()+x.slice(1));
const gdzie=k=>(k.rola==="cel"?"towards: ":"")+k.miejsce;
async function api(u,d){const r=await fetch(u,d===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json","X-Straznica":"1"},body:JSON.stringify(d)});
  if(!r.ok){let e="";try{const j=(await r.json()).detail;e=typeof j==="string"?j:""}catch(_){}throw new Error(tlumS(e)||"Server error ("+r.status+")")}return tlum(await r.json())}
const MIASTA=[["Lublin",51.247,22.568,1],["Chełm",51.132,23.472],["Zamość",50.723,23.252],["Rzeszów",50.041,22.0,1],["Przemyśl",49.784,22.768],["Białystok",53.133,23.164,1],["Biała Podlaska",52.032,23.116],["Lviv",49.84,24.03,1],["Lutsk",50.747,25.325,1],["Kovel",51.215,24.709],["Rivne",50.62,26.25,1],["Brest",52.094,23.688],["Yavoriv",49.94,23.385],["Ternopil",49.553,25.595,1],["Zhytomyr",50.255,28.659,1],["Warsaw",52.23,21.01,1],["Kraków",50.06,19.94,1],["Kyiv",50.45,30.523,1]];
/* udział samolotów z niedokładnym GPS w komórce 0,5° */
const gpsPola=l=>l.map(k=>{const u=k.zle/k.n;return{a:k.lat,b:k.lon,c:u>=.1?"#ff5364":u>=.02?"#f5b04c":"#5fae95",o:u>=.02?.42:.13}});
class Mapa2D{
  constructor(id,o={}){
    this.o=o;this.m=L.map(id,{zoomControl:false,minZoom:5,maxZoom:12,zoomSnap:.5,maxBounds:[[43,10],[58,44]],attributionControl:true}).setView([50.75,24.1],7);
    L.control.zoom({position:"topright",zoomInTitle:"Zoom in",zoomOutTitle:"Zoom out"}).addTo(this.m);
    this.m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>').addAttribution("borders © OpenStreetMap via geoBoundaries (ODbL), Natural Earth, places © GeoNames (CC BY 4.0)");
    for(const [n,z] of [["lad",210],["pow",220],["pas",230],["linia",240],["slad",410],["ob",620]]){this.m.createPane(n).style.zIndex=z}
    this.m.getPane("lad").style.pointerEvents="none";this.m.getPane("pas").style.pointerEvents="none";
    this.g=L.layerGroup().addTo(this.m);this.gl=L.layerGroup().addTo(this.m);this.m.on("click",e=>this.o.mapa&&this.o.mapa(e.latlng.lat,e.latlng.lng));this.gotowa=this.wczytaj();
  }
  async wczytaj(){
    const [kr,ob,wo,po,pa]=await Promise.all(["kraje","obl","woj","pow","pasma"].map(n=>fetch(BAZA+"geo/"+n+".json").then(r=>r.json())));
    const st=getComputedStyle(document.documentElement),v=n=>st.getPropertyValue(n).trim();this.v=v;
    const g=(d,s,p)=>L.geoJSON(d,{pane:p,interactive:false,style:s});
    g(kr,{fillColor:v("--plyta"),fillOpacity:1,color:v("--kreska"),weight:1},"lad").addTo(this.m);
    g(ob,{fillColor:v("--lad"),fillOpacity:1,color:v("--kreska"),weight:1},"lad").addTo(this.m);
    g(wo,{fillColor:v("--polska"),fillOpacity:1,color:"#4a648c",weight:1},"lad").addTo(this.m);
    this.pow={};this.styl0={fillOpacity:0,color:"#40587f",weight:0,opacity:0};
    L.geoJSON(po,{pane:"pow",style:this.styl0,onEachFeature:(f,l)=>{this.pow[f.properties.id]=l;l.on("click",e=>this.o.powiat&&this.o.powiat(f.properties,e))}}).addTo(this.m);
    this.powiaty=po.features.map(f=>f.properties);
    const grc=await fetch(BAZA+"geo/rozwiniecie.json").then(r=>r.json());this.roz=grc;
    L.geoJSON(pa,{pane:"pas",interactive:false,style:f=>({color:v("--granica"),weight:1,opacity:f.properties.km===20?.75:.4,dashArray:"3 6"}),onEachFeature:(f,l)=>{
      const cs=f.geometry.type==="LineString"?f.geometry.coordinates:f.geometry.coordinates.flat();const c=cs.reduce((a,b)=>Math.abs(b[1]-51.72)<Math.abs(a[1]-51.72)&&b[0]>23?b:a);
      L.tooltip({permanent:true,direction:"center",className:"pasmo",pane:"pas"}).setLatLng([c[1],c[0]]).setContent(f.properties.km+" km").addTo(this.m)}}).addTo(this.m);


    this.et=L.layerGroup().addTo(this.m);const et=()=>{this.et.clearLayers();for(const [n,a,b,d] of MIASTA)if(d||this.m.getZoom()>=7)L.circleMarker([a,b],{pane:"pas",radius:2,color:v("--cichy"),weight:0,fillOpacity:.9,interactive:false}).bindTooltip(n,{permanent:true,direction:"right",offset:[4,0],className:d?"duze":""}).addTo(this.et)};
    this.m.on("zoomend",et);et();
    const g2=await fetch(BAZA+"geo/granica.json");if(g2.ok)L.polyline((await g2.json()).map(c=>[c[1],c[0]]),{pane:"linia",color:v("--granica"),weight:2.5,interactive:false}).addTo(this.m);
  }
  dymek(a,b,h){const p=L.popup().setLatLng([a,b]).setContent(h).openOn(this.m);return{set:x=>p.setContent(x)}}
  pokaz(id){const z=this.zn&&this.zn[id];if(z){this.m.panTo(z.getLatLng());z.openPopup()}}
  samoloty(l,op){this.gl.clearLayers();for(const s of l)L.marker([s.lat,s.lon],{pane:"slad",icon:L.divIcon({className:"",iconSize:[12,12],html:`<svg width="12" height="12" viewBox="-6 -6 12 12"><path transform="rotate(${+s.az||0})" d="M0-6 1 0 6 2 1 2 1 5-1 5-1 2-6 2-1 0Z" fill="${s.woj?"#ee86ba":"#9fb0c9"}"/></svg>`})}).bindPopup(op(s)).addTo(this.gl)}
  gps(l){this.gg??=L.layerGroup().addTo(this.m);this.gg.clearLayers();for(const k of gpsPola(l))L.rectangle([[k.a,k.b],[k.a+.5,k.b+.5]],{pane:"pas",stroke:false,fillColor:k.c,fillOpacity:k.o,interactive:false}).addTo(this.gg)}
  strefy(l,op){this.gs??=L.layerGroup().addTo(this.m);this.gs.clearLayers();for(const z of [...l].sort((a,b)=>b.poly[0].length-a.poly[0].length))for(const p of z.poly)L.polygon(p.map(c=>[c[1],c[0]]),{pane:"pow",color:KOLS[z.gr],weight:z.teraz?1.5:1,dashArray:z.teraz?null:"4 4",fillOpacity:z.teraz?.1:.03}).bindPopup(op([z])).addTo(this.gs);this.str=l}
  strefaPokaz(id){const z=this.str?.find(x=>x.id===id);if(z)this.m.fitBounds(z.poly.flat().map(c=>[c[1],c[0]]))}
  chmury(){}alarmy(){}animuj(){}odstep(){}skup(id){this.pokaz(id)}calosc(){this.m.setView([50.75,24.1],7)}
  podklad(t){this.osm??=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{pane:"pas",opacity:.45,maxZoom:12,attribution:"© OpenStreetMap contributors"});t?this.osm.addTo(this.m):this.osm.remove()}
  podswietl(ids,poz,moj){if(!this.pow)return;const s=new Set(ids);for(const i in this.pow){const z=s.has(+i),m=+i===moj;this.pow[i].setStyle(z||m?{fillColor:z?this.v("--p"+Math.max(2,poz)):"#fff",fillOpacity:z?.42:.08,color:m?"#fff":this.v("--p"+Math.max(2,poz)),weight:m?2:1,opacity:1}:this.styl0)}}
  rysuj(tr,opis){
    const otw=this.otw;this.g.clearLayers();this.zn={};
    for(const k of tr){
      const w=waga(k),c=this.v?this.v("--p"+w):"#fff",zg=k.stan==="koniec"||k.stan==="wygasla";
      if(k.slad&&k.slad.length>1)L.polyline(k.slad.map(p=>[p[1],p[2]]),{pane:"slad",color:c,weight:2,opacity:zg?.3:.75,interactive:false}).addTo(this.g);
      if(k.cel&&!zg)L.polyline([[k.lat,k.lon],[k.cel[1],k.cel[2]]],{pane:"slad",color:c,weight:1.5,opacity:.7,dashArray:"2 6",interactive:false}).addTo(this.g);
      const r=w>=2?40:32,ks=sylwetka(k.az==null&&!k.model?"":ksztalt(k),{c,r:26,az:k.az||0}).replace("<svg ",'<svg x="-13" y="-13" ');
      const h=`<svg width="${r}" height="${r}" viewBox="-13 -13 26 26" opacity="${zg?.4:1}">${ks}${k.stan==="sprawdzana"?`<circle r="12" fill="none" stroke="${c}" stroke-dasharray="3 3"/>`:""}${k.n>1?`<text x="11" y="-6" fill="#e6ecf5" font-size="12" font-weight="700" stroke="#101b2b" stroke-width="3" paint-order="stroke">×${k.n}</text>`:""}</svg>`;
      const z=L.marker([k.lat,k.lon],{pane:"ob",title:nazwaMod(k)+", "+odl(k),icon:L.divIcon({className:"ob",html:h,iconSize:[r,r],iconAnchor:[r/2,r/2]})}).addTo(this.g);
      if(opis){z.bindPopup(opis(k),{maxWidth:280});z.on("popupopen",()=>this.otw=k.id);z.on("popupclose",()=>{if(!this.rys)this.otw=null})}
      this.zn[k.id]=z}
    this.rys=true;if(otw&&this.zn[otw])this.zn[otw].openPopup();this.rys=false;
  }
}
/* rozwinięta granica: oś pozioma to położenie z północy na południe (północ po lewej), pionowa to km od granicy */
function pasek(el,roz,tr,klik){
  if(!roz)return;const W=el.clientWidth||900,H=el.clientHeight||150,l=46,r=14,g=8,dol=34,MX=150,PLK=26;
  const x=k=>l+(W-l-r)*Math.min(1,Math.max(0,k/roz.km)),y0=H-dol,y=d=>d>=0?y0-(y0-g)*Math.min(1,d/MX):y0+Math.min(12,-d/PLK*12);
  let s=`<defs><linearGradient id="gl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ee86ba" stop-opacity="0"/><stop offset="1" stop-color="#ee86ba" stop-opacity=".34"/></linearGradient><filter id="bl" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="5"/></filter></defs><rect fill="url(#gl)" x="${l}" y="${y(60)}" width="${W-l-r}" height="${y0-y(60)}"/><rect class="pl" x="${l}" y="${y0}" width="${W-l-r}" height="14"/>`;
  for(const d of [20,60,100,150])s+=`<line class="kr" x1="${l}" x2="${W-r}" y1="${y(d)}" y2="${y(d)}"/><text x="${l-6}" y="${y(d)+4}" text-anchor="end">${d}</text>`;
  s+=`<line class="gr" x1="${l}" x2="${W-r}" y1="${y0}" y2="${y0}"/><text class="pg" x="${l-6}" y="${y0+4}" text-anchor="end">km</text>`;
  let ost=-99;for(const [n,k] of roz.punkty){const a=x(k),sz=n.length*6.6;if(a-sz/2<ost+8)continue;ost=a+sz/2;s+=`<line stroke="#ee86ba" x1="${a}" x2="${a}" y1="${y0-4}" y2="${y0+4}"/><text x="${Math.min(a,W-r-sz/2)}" y="${H-5}" text-anchor="middle">${n}</text>`}
  for(const k of tr){if(k.d>MX||!k.gr)continue;const c=KOL[waga(k)],zg=k.stan==="koniec"||k.stan==="wygasla",p=(k.slad||[]).filter(q=>q[4]<=MX);
    if(p.length>1)s+=`<polyline fill="none" stroke="${c}" stroke-width="1.5" opacity="${zg?.3:.6}" points="${p.map(q=>x(q[3])+","+y(q[4])).join(" ")}"/>`;
    s+=`<g data-id="${k.id}" opacity="${zg?.4:1}" style="cursor:pointer">${zg?"":`<line x1="${x(k.gr[0])}" x2="${x(k.gr[0])}" y1="${y(k.gr[1])}" y2="${y0}" stroke="${c}" stroke-width="1" opacity=".5"/><circle cx="${x(k.gr[0])}" cy="${y(k.gr[1])}" r="9" fill="${c}" filter="url(#bl)" opacity=".9"/>`}<circle cx="${x(k.gr[0])}" cy="${y(k.gr[1])}" r="6" fill="${c}" stroke="#101b2b" stroke-width="1.5"/>${waga(k)>=2?`<text class="on" x="${x(k.gr[0])+10}" y="${Math.max(12,y(k.gr[1])-6)}">${k.d>0?k.d+" km":"in Poland"}</text>`:""}</g>`}
  el.setAttribute("viewBox",`0 0 ${W} ${H}`);el.innerHTML=s;if(klik)el.querySelectorAll("[data-id]").forEach(e=>e.onclick=()=>klik(+e.dataset.id));
}
