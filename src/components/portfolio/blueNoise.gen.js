// Void-and-cluster blue noise (from the cabinet): evenly spread thresholds for stipple.
// The renderer ships the result of blueNoise(64) in blueNoise64.js instead of computing it
// on every visit. Run this to regenerate that file if the recipe ever changes.
export default function blueNoise(N){
 const total=N*N,sigma=1.9,R=6,ker=[];
 for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++)ker.push(dx,dy,Math.exp(-(dx*dx+dy*dy)/(2*sigma*sigma)));
 const energy=new Float32Array(total),bits=new Uint8Array(total),rank=new Float32Array(total);
 const apply=(i,sign)=>{const x=i%N,y=(i/N)|0;for(let k=0;k<ker.length;k+=3){energy[((y+ker[k+1]+N)%N)*N+(x+ker[k]+N)%N]+=sign*ker[k+2]}};
 const find=(bit,max)=>{let idx=-1,v=max?-Infinity:Infinity;for(let i=0;i<total;i++)if(bits[i]===bit){const e=energy[i];if(max?e>v:e<v){v=e;idx=i}}return idx};
 let seed=12345;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const ones=Math.round(total*.1);
 for(let n=0;n<ones;){const i=(rand()*total)|0;if(!bits[i]){bits[i]=1;apply(i,1);n++}}
 for(let it=0;it<total;it++){const c=find(1,true);bits[c]=0;apply(c,-1);const v=find(0,false);if(v===c){bits[c]=1;apply(c,1);break}bits[v]=1;apply(v,1)}
 const proto=bits.slice(),protoEnergy=energy.slice();
 for(let r=ones-1;r>=0;r--){const c=find(1,true);bits[c]=0;apply(c,-1);rank[c]=r}
 bits.set(proto);energy.set(protoEnergy);
 for(let r=ones;r<total;r++){const v=find(0,false);bits[v]=1;apply(v,1);rank[v]=r}
 const out=new Uint8Array(total);for(let i=0;i<total;i++)out[i]=Math.round((rank[i]+.5)/total*255);
 return out;
}
