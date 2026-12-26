"use strict";
/* Pokaz bez serwera: odtwarza nagrane odpowiedzi programu. Lot i meldunki są zmyślone. */
(()=>{const org=window.fetch.bind(window),EN=document.documentElement.lang==="en",t0=Date.now()/1000;let N=null;const nag=org(BAZA+"nagranie.json").then(r=>r.json()).then(d=>N=d);
const J=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{"Content-Type":"application/json"}});
window.fetch=async(u,o)=>{const a=typeof u==="string"?u:u.url;if(!a.startsWith("/api/"))return org(u,o);await nag;const dl=N.stan.length*N.krok,min=(Date.now()/1000-t0)*8,petla=Math.floor(min/dl),i=Math.floor((min%dl)/N.krok),d=t0-N.t0+petla*dl;
 const prz=x=>typeof x==="number"&&x>1.7e9&&x<2e9?x+d:Array.isArray(x)?x.map(prz):x&&typeof x==="object"?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,prz(v)])):x,p=a.split("?")[0];
 if(o&&o.method==="POST")return J({detail:EN?"This works only in the installed program":"To działa tylko w zainstalowanym programie"},503);
 if(p==="/api/stan"){const s=N.stan[i];return J(prz({...s,t:N.t0+min%dl,meldunki:N.meldunki.slice(0,s.meldunki).reverse()}))}
 if(p==="/api/historia")return J(prz(N.historia.slice(0,i+1)));if(p==="/api/gps")return J([]);
 const k={"/api/strefy":"strefy","/api/zrodla":"zrodla","/api/epizody":"epizody","/api/zgloszenia":"zgloszenia"}[p];if(k)return J(prz(N[k]));if(p==="/api/wsteczny")return J({trwa:false,opis:"",blad:"",wynik:null});
 return J({detail:EN?"Online data is switched off in the demo":"W pokazie dane z sieci są wyłączone"},503)}})();
