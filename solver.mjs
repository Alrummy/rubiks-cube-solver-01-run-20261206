// Dependency-free deterministic two-phase solver. Coordinates and all lookup tables are generated at startup.
const FACE = 'URFDLB';
const BASIC = [
  { cp:[3,0,1,2,4,5,6,7], co:[0,0,0,0,0,0,0,0], ep:[3,0,1,2,4,5,6,7,8,9,10,11], eo:Array(12).fill(0) },
  { cp:[4,1,2,0,7,5,6,3], co:[2,0,0,1,1,0,0,2], ep:[8,1,2,3,11,5,6,7,4,9,10,0], eo:Array(12).fill(0) },
  { cp:[1,5,2,3,0,4,6,7], co:[1,2,0,0,2,1,0,0], ep:[0,9,2,3,4,8,6,7,1,5,10,11], eo:[0,1,0,0,0,1,0,0,1,1,0,0] },
  { cp:[0,1,2,3,5,6,7,4], co:Array(8).fill(0), ep:[0,1,2,3,5,6,7,4,8,9,10,11], eo:Array(12).fill(0) },
  { cp:[0,2,6,3,4,1,5,7], co:[0,1,2,0,0,2,1,0], ep:[0,1,10,3,4,5,9,7,8,2,6,11], eo:Array(12).fill(0) },
  { cp:[0,1,3,7,4,5,2,6], co:[0,0,1,2,0,0,2,1], ep:[0,1,2,11,4,5,6,10,8,9,3,7], eo:[0,0,0,1,0,0,0,1,0,0,1,1] }
];
const ID = {cp:[0,1,2,3,4,5,6,7],co:Array(8).fill(0),ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:Array(12).fill(0)};
function mul(a,b){
  const c={cp:new Uint8Array(8),co:new Uint8Array(8),ep:new Uint8Array(12),eo:new Uint8Array(12)};
  for(let i=0;i<8;i++){const j=b.cp[i];c.cp[i]=a.cp[j];c.co[i]=(a.co[j]+b.co[i])%3;}
  for(let i=0;i<12;i++){const j=b.ep[i];c.ep[i]=a.ep[j];c.eo[i]=(a.eo[j]+b.eo[i])%2;}
  return c;
}
const MOVE=[];
for(let f=0;f<6;f++){let cur=ID;for(let p=0;p<3;p++){cur=mul(cur,BASIC[f]);MOVE.push(cur);}}
export const moveName = m => FACE[(m/3)|0] + ['', '2', "'"][m%3];
const INV_MOVE=Uint8Array.from({length:18},(_,m)=>((m/3)|0)*3+(2-m%3));
const CORNER_POS=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const EDGE_POS=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const CC=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const EC=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
export function parseFacelets(input){
  const s=String(input).trim(); if(!/^[URFDLB]{54}$/.test(s))return null;
  for(let f=0;f<6;f++)if(s[f*9+4]!==FACE[f])return null;
  const c={cp:new Uint8Array(8),co:new Uint8Array(8),ep:new Uint8Array(12),eo:new Uint8Array(12)};
  const seenC=new Uint8Array(8),seenE=new Uint8Array(12);
  for(let i=0;i<8;i++){
    const p=CORNER_POS[i];let o=0;while(o<3&&s[p[o]]!=='U'&&s[p[o]]!=='D')o++;if(o===3)return null;
    const a=s[p[o]],b=s[p[(o+1)%3]],d=s[p[(o+2)%3]];let k=-1;
    for(let j=0;j<8;j++)if(CC[j]===a+b+d){k=j;break;} if(k<0||seenC[k])return null;
    seenC[k]=1;c.cp[i]=k;c.co[i]=o;
  }
  for(let i=0;i<12;i++){
    const a=s[EDGE_POS[i][0]],b=s[EDGE_POS[i][1]];let k=-1,o=0;
    for(let j=0;j<12;j++){if(EC[j]===a+b){k=j;break;}if(EC[j]===b+a){k=j;o=1;break;}}
    if(k<0||seenE[k])return null;seenE[k]=1;c.ep[i]=k;c.eo[i]=o;
  }
  return c;
}
const solved=c=>{for(let i=0;i<8;i++)if(c.cp[i]!==i||c.co[i])return false;for(let i=0;i<12;i++)if(c.ep[i]!==i||c.eo[i])return false;return true;};
function inverseCube(c){const r={cp:new Uint8Array(8),co:new Uint8Array(8),ep:new Uint8Array(12),eo:new Uint8Array(12)};for(let i=0;i<8;i++){r.cp[c.cp[i]]=i;r.co[c.cp[i]]=(3-c.co[i])%3;}for(let i=0;i<12;i++){r.ep[c.ep[i]]=i;r.eo[c.ep[i]]=c.eo[i];}return r;}
function apply(c,ms){for(const m of ms)c=mul(c,MOVE[m]);return c;}
const FACT=[1,1,2,6,24,120,720,5040,40320];
function rank(p,n=p.length,off=0){let r=0;for(let i=0;i<n;i++){let x=0;for(let j=i+1;j<n;j++)if(p[off+j]<p[off+i])x++;r+=x*FACT[n-i-1];}return r;}
function unrank(r,n){const pool=Array.from({length:n},(_,i)=>i),out=new Uint8Array(n);for(let i=0;i<n;i++){const f=FACT[n-i-1],d=(r/f)|0;r-=d*f;out[i]=pool.splice(d,1)[0];}return out;}
const P2=Uint8Array.from([0,1,2,4,7,9,10,11,13,16]);
const P2FACE=Uint8Array.from(P2,m=>(m/3)|0);
const NCOMB=495, GOAL_SLICE=494;
let T;
function buildTables(){
  const maskToIdx=new Int16Array(4096).fill(-1),idxToMask=new Uint16Array(NCOMB);let n=0;
  for(let mask=0;mask<4096;mask++){let bits=0;for(let x=mask;x;x&=x-1)bits++;if(bits===4){maskToIdx[mask]=n;idxToMask[n++]=mask;}}
  // The goal is the mask of the four slice edges in positions 8..11.
  const goal=maskToIdx[0xf00];
  const twist=new Uint16Array(2187*18),flip=new Uint16Array(2048*18),slice=new Uint16Array(NCOMB*18);
  const oriC=new Uint8Array(8),oriE=new Uint8Array(12);
  for(let x=0;x<2187;x++){let v=x,sum=0;for(let i=6;i>=0;i--){oriC[i]=v%3;v=(v/3)|0;sum+=oriC[i];}oriC[7]=(3-sum%3)%3;
    for(let m=0;m<18;m++){const q=MOVE[m];let z=0;for(let i=0;i<7;i++)z=z*3+(oriC[q.cp[i]]+q.co[i])%3;twist[x*18+m]=z;}}
  for(let x=0;x<2048;x++){let v=x,par=0;for(let i=10;i>=0;i--){oriE[i]=v&1;v>>=1;par^=oriE[i];}oriE[11]=par;
    for(let m=0;m<18;m++){const q=MOVE[m];let z=0;for(let i=0;i<11;i++)z=(z<<1)|(oriE[q.ep[i]]^q.eo[i]);flip[x*18+m]=z;}}
  for(let x=0;x<NCOMB;x++){const mask=idxToMask[x];for(let m=0;m<18;m++){const ep=MOVE[m].ep;let z=0;for(let i=0;i<12;i++)if(mask&(1<<ep[i]))z|=1<<i;slice[x*18+m]=maskToIdx[z];}}
  const cpMove=new Uint16Array(40320*10),udMove=new Uint16Array(40320*10),spMove=new Uint8Array(24*10);
  for(let x=0;x<40320;x++){const p=unrank(x,8),q=new Uint8Array(8);for(let j=0;j<10;j++){const m=MOVE[P2[j]];for(let i=0;i<8;i++)q[i]=p[m.cp[i]];cpMove[x*10+j]=rank(q);for(let i=0;i<8;i++)q[i]=p[m.ep[i]];udMove[x*10+j]=rank(q);}}
  for(let x=0;x<24;x++){const p=unrank(x,4),q=new Uint8Array(4);for(let j=0;j<10;j++){const e=MOVE[P2[j]].ep;for(let i=0;i<4;i++)q[i]=p[e[8+i]-8];spMove[x*10+j]=rank(q);}}
  function pair(a,sa,na,b,sb,nb,ga,gb){const size=na*nb,d=new Int8Array(size).fill(-1),q=new Int32Array(size);let h=0,t=1,start=ga*nb+gb;d[start]=0;q[0]=start;while(h<t){const cur=q[h++],x=(cur/nb)|0,y=cur-x*nb,nd=d[cur]+1;for(let m=0;m<sa;m++){const z=a[x*sa+m]*nb+b[y*sb+m];if(d[z]<0){d[z]=nd;q[t++]=z;}}}return d;}
  return {twist,flip,slice,cpMove,udMove,spMove,goal,pt:pair(twist,18,2187,slice,18,495,0,goal),pf:pair(flip,18,2048,slice,18,495,0,goal),pc:pair(cpMove,10,40320,spMove,10,24,0,0),pu:pair(udMove,10,40320,spMove,10,24,0,0),maskToIdx};
}
function tables(){return T||(T=buildTables());}
const MAX_P1=12;
function searchView(cube,budget){
  const t=tables();let nodes=0,aborted=false,best=null,target=22;
  let tw=0,fl=0,mask=0;for(let i=0;i<7;i++)tw=tw*3+cube.co[i];for(let i=0;i<11;i++)fl=(fl<<1)|cube.eo[i];for(let i=0;i<12;i++)if(cube.ep[i]>=8)mask|=1<<i;
  const sl=t.maskToIdx[mask],path1=new Uint8Array(MAX_P1+1),path2=new Uint8Array(20);
  const cpAt=Array.from({length:MAX_P1+1},()=>new Uint8Array(8)),epAt=Array.from({length:MAX_P1+1},()=>new Uint8Array(12));cpAt[0].set(cube.cp);epAt[0].set(cube.ep);
  const h0=Math.max(t.pt[tw*495+sl],t.pf[fl*495+sl]);
  function phase2(cp,ud,sp,depth,last,n){if(nodes>=budget){aborted=true;return false;}nodes++;
    const h=Math.max(t.pc[cp*24+sp],t.pu[ud*24+sp]);if(h>depth)return false;if(depth===0)return true;
    for(let j=0;j<10;j++){const f=P2FACE[j];if(f===last||last-f===3)continue;path2[n]=P2[j];if(phase2(t.cpMove[cp*10+j],t.udMove[ud*10+j],t.spMove[sp*10+j],depth-1,f,n+1))return true;if(aborted)return false;}return false;}
  function p1(a,b,s,rem,level,last,d1,total){if(nodes>=budget){aborted=true;return false;}nodes++;
    if(Math.max(t.pt[a*495+s],t.pf[b*495+s])>rem)return false;
    if(rem===0){if(a||b||s!==t.goal)return false;
      const cp=rank(cpAt[level]),ud=rank(epAt[level],8,0),sp=rank(epAt[level],4,8),h=Math.max(t.pc[cp*24+sp],t.pu[ud*24+sp]),left=total-d1;if(h>left)return false;
      for(let d=h;d<=left&&d<=18;d++){if(phase2(cp,ud,sp,d,last,0)){best=Array.from(path1.slice(0,d1)).concat(Array.from(path2.slice(0, /* phase2 length recovered below */ 0))); // replaced by caller path length
          best=Array.from(path1.slice(0,d1));for(let i=0;i<d;i++)best.push(path2[i]);return true;}if(aborted)return false;}return false;}
    for(let m=0;m<18;m++){const f=(m/3)|0;if(f===last||last-f===3)continue;path1[level]=m;
      const move=MOVE[m],srcC=cpAt[level],dstC=cpAt[level+1],srcE=epAt[level],dstE=epAt[level+1];for(let i=0;i<8;i++)dstC[i]=srcC[move.cp[i]];for(let i=0;i<12;i++)dstE[i]=srcE[move.ep[i]];
      if(p1(t.twist[a*18+m],t.flip[b*18+m],t.slice[s*18+m],rem-1,level+1,f,d1,total))return true;if(aborted)return false;}
    return false;}
  while(!aborted){if(best){target=best.length-1;if(target<h0)break;}if(target>26)break;let found=false;
    for(let d1=h0;d1<=Math.min(MAX_P1,target);d1++){if(p1(tw,fl,sl,d1,0,-1,d1,target)){found=true;break;}if(aborted)break;}
    if(aborted)break;if(found)continue;if(best)break;target+=2;
  }
  return best;
}
export function solveFacelets(facelets,nodeBudget=1400000){
  const c=parseFacelets(facelets);if(!c)return null;if(solved(c))return [];
  let a=null,b=null;try{a=searchView(c,nodeBudget);}catch{}try{b=searchView(inverseCube(c),nodeBudget);}catch{}
  if(b){const rev=[];for(let i=b.length-1;i>=0;i--)rev.push(INV_MOVE[b[i]]);b=rev;}
  let answer=a;if(!answer||(b&&b.length<answer.length))answer=b;
  if(!answer||!solved(apply(c,answer)))return null;return answer;
}
