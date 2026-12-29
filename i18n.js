
// ---------- LANGUAGE AND UNITS ----------
// Texts on screen are written as «English|Español». lx() keeps the half that is needed.
const pref={get(k,d){try{return JSON.parse(localStorage.getItem('trote-'+k))??d}catch{return d}}};
let LANG=pref.get('lang',/^es/i.test(navigator.language||'')?'es':'en'),UNIT=pref.get('unit',null);
// Kilometres unless the phone is in US English and in the United States. Many phones elsewhere use US English too.
if(!UNIT){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}UNIT=/^en-US/i.test(navigator.language||'')&&/^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Boise|Indiana|Kentucky)|Pacific\/Honolulu)/.test(z)?'mi':'km'}
const lx=s=>{s=String(s);for(let p;p!=s;){p=s;s=s.replace(/«([^«|»]*)\|([^«»]*)»/g,(m,a,b)=>LANG=='es'?b:a)}return s};
const loc=()=>LANG=='es'?'es-PE':'en-GB';
const U=()=>UNIT=='mi'?{m:1609.344,n:'mi',min:2,max:9}:{m:1000,n:'km',min:3,max:15};
const km=m=>(m/U().m).toFixed(1),kmu=m=>km(m)+' '+UNIT;
const near=m=>{m=Math.max(0,m);return UNIT=='mi'?m<300?Math.round(m*3.281/50)*50+' ft':kmu(m):m<1000?Math.round(m/10)*10+' m':kmu(m)};
// The same distances in words, for the voice.
const far=(m,step=10)=>UNIT=='mi'?m<300?`${Math.max(m<30?10:50,m<30?Math.round(m*.3281)*10:Math.round(m*3.281/50)*50)} «feet|pies»`:`${km(m)} «miles|millas»`:m<1000?`${Math.round(m/step)*step||step} «metres|metros»`:`${km(m)} «kilometres|kilómetros»`;
const EN={S:JSON.parse(JSON.stringify(S)),T:T.map(t=>[t.name,t.area,t.text,t.tip]),H:{...HOOK},M:{...MORE}};
function applyLang(){const es=LANG=='es';document.documentElement.lang=LANG;
 for(const k in S){const e=EN.S[k],x=es?SES[k]:null;S[k][0]=x?.[0]??e[0];S[k][3]=x?.[1]??e[3];for(const[o,b,i]of[[HOOK,EN.H,2],[MORE,EN.M,3]]){const v=es?x?.[i]:b[k];if(v)o[k]=v;else delete o[k]}}
 T.forEach((t,i)=>['name','area','text','tip'].forEach((p,j)=>t[p]=(es?TES[t.id]?.[j]:null)??EN.T[i][j]))}
applyLang();
