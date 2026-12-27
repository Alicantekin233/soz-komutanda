import{MeshoptSimplifier as S}from'meshoptimizer';import fs from'fs';await S.ready;S.useExperimentalFeatures=true;
const o=JSON.parse(fs.readFileSync('lod_g.json')),r={};
for(const k in o){const m=o[k],p=new Float32Array(m.X),a=new Float32Array(m.A),I=new Uint32Array(m.I);r[k]=m.h.map((h,q)=>{let[ix,e]=S.simplifyWithAttributes(I,p,3,a,5,[.35,.35,.35,q?.6:1.6,q?.6:1.6],null,h*3,1,['Prune']);if(ix.length>h*3*1.25){const[z]=S.simplifySloppy?S.simplifySloppy(ix,p,3,null,h*3,1):[ix];if(z.length>90)ix=z}console.log(k,I.length/3,'->',ix.length/3,e.toFixed(3));return[...ix]})}
fs.writeFileSync('lod_c.json',JSON.stringify(r));
