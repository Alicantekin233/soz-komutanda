// Görkemli giriş: oyun açılırken kısa bir film (düşman safları, bizim saflar, meydana yükseliş ve ad), her savaştan önce üç çekimlik sahne.
// Kamera çekimleri js/sahne3d.js içindeki girisCek'tedir; ikisi de aynı saati (w.film.t) okur. "Geç" düğmesi her zaman vardır.
const ACILIS={ad:'Açılış',bolum:0,hava:'acik',isik:'aksam',tema:'bozkir',yer:'',ev:[],kaya:[[22,60,4],[80,56,4.5]],orman:[[6,40,11],[96,44,11]],tepe:[[14,14,16],[84,12,18]],calilik:[[38,78,8],[70,70,8]],plan:'hat',ey:34,yol:0,e:{piyade:330,okcu:110,suvari:90},kom:{ad:'Mavi Taht',ofke:.5,huy:'kibirli'}};
const ACILIS_ORDU={piyade:300,okcu:100,suvari:80};
const Giris=(()=>{let k=null,W=null,yazilar=[],bit=null,sn=0,no=0;const E=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 const kor=()=>`<div class="korlar">${Array.from({length:16},(_,i)=>`<i style="left:${(i*37+11)%100}%;animation-delay:${-(i*1.7%7)}s;animation-duration:${5+i*13%5}s"></i>`).join('')}</div>`;
 const CIZGI='<svg class="kilic" viewBox="0 0 400 22" aria-hidden="true"><path d="M0 11l150-2.500v5zM400 11l-150-2.500v5z" fill="currentColor"/><path d="M200 1l9 10-9 10-9-10z" fill="currentColor"/><path d="M174 11l6-6 6 6-6 6zM214 11l6-6 6 6-6 6z" fill="currentColor" opacity=".7"/></svg>';
 const UNVAN=`<span class="unvan"><span>Söz</span><span>Komutanda</span></span>`;
 function kur(w,l,sure,son,cls,ses){sok();W=w;yazilar=l;bit=son;sn=sure;no=-1;w.film={t:0,tip:cls=='ac'?'acilis':'savas',sure};k=document.createElement('div');k.id='film';k.className=cls;k.innerHTML=`<div class="yz" aria-live="polite"></div>${ses?'<button type="button" class="sesac">Sesi aç</button>':''}<button type="button" class="gec">Geç</button>`;document.body.append(k);document.body.classList.add('sahnede');
  k.querySelector('.gec').onclick=e=>{e.stopPropagation();son_()};if(ses){k.onclick=()=>{ses();k?.querySelector('.sesac')?.remove()}}}
 function sok(){if(k)k.remove();k=null;if(W)W.film&&(W.film.bitti=1);W=null;document.body.classList.remove('sahnede')}
 function son_(){const f=bit;bit=null;const e=k;k=null;if(e){e.classList.add('git');e.style.pointerEvents='none';setTimeout(()=>e.remove(),650)}document.body.classList.remove('sahnede');if(W?.film){W.film.bitti=1;W.film.t=Math.max(W.film.t,sn)}W=null;f?.()}
 addEventListener('keydown',e=>{if(k&&['Escape','Enter',' '].includes(e.key)&&e.target.tagName!='BUTTON'){e.preventDefault();son_()}});
 return{UNVAN,CIZGI,kor,E,kur,sok,gec:son_,get var(){return!!k},adim(w,dt){if(w.film?.bitti&&w.film.tip=='acilis')w.film.t+=dt;if(!k||w!==W)return;const f=w.film;f.t+=dt;let i=-1;yazilar.forEach((y,q)=>{if(f.t>=y[0])i=q});if(i!=no){no=i;const y=yazilar[i];k.querySelector('.yz').innerHTML=y[1];if(y[2])y[2]()}if(f.t>=sn)son_()}}})();
