// About page map: a drawing sheet that tilts from plan into an axonometric. A red section plane passes, each country rises
// as a slab, and every project becomes one tower floor (BIM floors are red). Picking a country explodes its tower by project type.
// Plain canvas 2D, no library. Data comes from #globeData, written by globeSection() in build.mjs.
// Timeline in ms: 0 frame and outlines, 2100 tilt, 3300 to 5600 section plane, then floors, 7000 arcs, 10500 unattended tour.
(() => {
const cv=document.querySelector('.globe');if(!cv)return;const data=JSON.parse(document.getElementById('globeData').textContent);
  const D={rings:data.rings,works:Object.entries(data.works).flatMap(([k,l])=>l.map(w=>[w.t,k,w.c,w.y]))},Q=Math.PI/180,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const F='Inter,"Segoe UI",sans-serif',INK='#0F0F0F',RED='#B0182D',PAPER='#FBFAF5';
const X=lo=>(lo-43)*.9,Y=la=>la-26;
const cl=t=>Math.max(0,Math.min(1,t)),out=t=>1-(1-cl(t))**3,io=t=>{t=cl(t);return t<.5?4*t*t*t:1-(-2*t+2)**3/2},back=t=>{t=cl(t);return 1+2.4*(t-1)**3+1.4*(t-1)**2};
const G={'Residential interior':'Home interiors',Residential:'Homes','Residential compound':'Homes','Office interior':'Office interiors',Commercial:'Commercial',Medical:'Medical',Recreational:'Leisure',Hotel:'Hotels',BIM:'BIM','Graduation project':'Graduation'};
// where each tower stands and how tall its label stem is; a country not listed here uses its pin
const T={KSA:[46.7,24.7,.5],Egypt:[31.24,29.6,.5],UAE:[54.5,23.7,1],Qatar:[51.3,25.3,2.1],Kuwait:[47.7,29.35,1.3],Iraq:[44.37,33.1,1]};
const C=data.places.map(({k,n,id,cap,pin})=>{const[lo,la,stem]=T[k]||[pin[0],pin[1],1];
 const m={};D.works.filter(w=>w[1]==k).forEach(w=>{const g=G[w[2]];m[g]=(m[g]||0)+1});
 const gr=Object.entries(m).sort((a,b)=>(a[0]=='BIM')-(b[0]=='BIM')||b[1]-a[1]),rings=D.rings.filter(r=>r[0]==id).map(r=>r[1].map(p=>[X(p[0]),Y(p[1])]));
 const xs=rings.flat().map(p=>p[0]),ys=rings.flat().map(p=>p[1]);
 return{k,n,lo:cap[0],la:cap[1],x:X(lo),y:Y(la),stem,gr,c:gr.reduce((a,g)=>a+g[1],0),rings,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),lift:0,a:1,e:0,h:0}});
const other=D.rings.filter(r=>!data.places.some(p=>p.id==r[0])).map(r=>r[1].map(p=>[X(p[0]),Y(p[1])]));
const km=(a,b)=>{const p=a.la*Q,q=b.la*Q,h=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin((b.lo-a.lo)*Q/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h))/10)*10};
const S={x0:-19,x1:19,y0:-13,y1:14},SLAB=1.15,FL=.068,FP=.56,GAP=.95;
const x=cv.getContext('2d');let open=null,cx=0,W=0,H=0,small=false,on=false,T0=0,focus=null,hover=null,auto=!still,step=0,stepAt=0,drag=null,uy=0,up=0,px=0,py=0,last=0;
const fit=()=>{cx=0;const b=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;small=W<640;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};fit();addEventListener('resize',fit);
// camera: target, yaw, pitch (90 = plan), pixels per unit at the target
const cam={x:0,y:0,z:0,yaw:0,pit:90,s:20};let cy,sy,cp,sp;const DIST=62;
const P=(a,b,z)=>{a-=cam.x;b-=cam.y;z-=cam.z;const r=a*cy-b*sy,f=a*sy+b*cy,d=f*cp-z*sp,k=cam.s*DIST/(DIST+d);return[cx+r*k,H/2-(f*sp+z*cp)*k,d,k]};
const poly=(pts,z)=>{x.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1],z);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.closePath()};
const line=(a,b)=>{x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()};
// text lying on a horizontal plane
const lay=(t,a,b,z,size,al='left',w=600)=>{const o=P(a,b,z),u=P(a+1,b,z),v=P(a,b-1,z);x.save();x.transform((u[0]-o[0])/20,(u[1]-o[1])/20,(v[0]-o[0])/20,(v[1]-o[1])/20,o[0],o[1]);x.font=`${w} ${size*20}px ${F}`;x.textAlign=al;x.fillText(t,0,0);x.restore()};
const mix=(a,b,t)=>a+(b-a)*t;
const height=(c,e)=>c.c*FL+(c.gr.length-1)*GAP*e;

function sheet(t){const v=[[S.x0,S.y0],[S.x1,S.y0],[S.x1,S.y1],[S.x0,S.y1]],q=1-sp;
 x.save();x.shadowColor='rgba(60,45,35,.34)';x.shadowBlur=46;x.shadowOffsetY=14+60*q;poly(v,-.25);x.fillStyle='#CFC8B9';x.fill();x.restore();poly(v,0);x.fillStyle=PAPER;x.fill();
 const fr=[[S.x0+.4,S.y0+.4],[S.x1-.4,S.y0+.4],[S.x1-.4,S.y1-.4],[S.x0+.4,S.y1-.4]],g=out(t/1300),L=W*3;if(g<1)x.setLineDash([L*g,L]);
 poly(fr,0);x.strokeStyle='rgba(15,15,15,.75)';x.lineWidth=1.3;x.stroke();x.setLineDash([]);
 x.save();poly(fr,0);x.clip();x.strokeStyle='rgba(15,15,15,.27)';x.lineWidth=.9;x.globalAlpha=out((t-500)/900);other.forEach(r=>{poly(r,0);x.stroke()});x.restore();
 x.save();x.globalAlpha=out((t-900)/700);const a=S.x1-11.4,b=S.y0+.4;poly([[a,b],[S.x1-.4,b],[S.x1-.4,b+3.7],[a,b+3.7]],0);x.fillStyle=PAPER;x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();line(P(a,b+1.45,0),P(S.x1-.4,b+1.45,0));x.fillStyle=INK;lay(`${D.works.length} PROJECTS`,a+.5,b+2.1,0,1.15,'left',800);x.fillStyle='#6E6159';lay(`1 floor = 1 project   Rev. ${data.year}`,a+.5,b+.5,0,.64,'left',500);x.restore()}

function hatch(c,z){x.save();x.beginPath();c.rings.forEach(r=>r.forEach((p,i)=>{const q=P(p[0],p[1],z);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}));x.clip();x.beginPath();const h=c.y1-c.y0,st=c.x1-c.x0>8?.62:.34;for(let a=c.x0-h;a<c.x1;a+=st){const p=P(a,c.y0,z),q=P(a+h,c.y1,z);x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1])}x.strokeStyle='rgba(176,24,45,.36)';x.lineWidth=1;x.stroke();x.restore()}
function walls(cs){const w=[];for(const c of cs){if(c.h<.01)continue;for(const r of c.rings)for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];w.push([c,a,b,P((a[0]+b[0])/2,(a[1]+b[1])/2,0)[2]])}}w.sort((a,b)=>b[3]-a[3]);
 for(const[c,a,b]of w){const z=c.lift*.8,p=P(a[0],a[1],z),q=P(b[0],b[1],z),r=P(b[0],b[1],z+c.h),s=P(a[0],a[1],z+c.h),n=Math.abs(Math.sin(Math.atan2(b[1]-a[1],b[0]-a[0])+.7+cam.yaw*Q)),f=.56+.5*n,m=1-cl((c.a-.3)/.7);x.fillStyle=x.strokeStyle=`rgb(${mix(176*f,222+14*f,m)|0},${mix(26*f,204+18*f,m)|0},${mix(46*f,196+20*f,m)|0})`;x.lineWidth=.7;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.lineTo(r[0],r[1]);x.lineTo(s[0],s[1]);x.closePath();x.fill();x.stroke()}x.globalAlpha=1}
function top(c,t){const z=c.lift*.8+c.h;if(c.h>.01){c.rings.forEach(r=>{poly(r,z);x.fillStyle=c==hover?'#FFF6F2':'#FFFDF9';x.fill()});if(c.a>.4)hatch(c,z);x.globalAlpha=1}
 const dr=out((t-900)/1700);c.rings.forEach(r=>{poly(r,z);if(dr<1){const L=r.length*cam.s*.5+300;x.setLineDash([L*3*dr,L*3])}x.strokeStyle=INK;x.lineWidth=1.5;x.globalAlpha=Math.max(.25,c.a);x.stroke();x.setLineDash([]);x.globalAlpha=1})}

function tower(c,t){const n=(c.c+5)*out((t-c.t2)/c.dur);if(n<=0||c.a<.32)return;let z=c.lift*.8+c.h,i=0;x.globalAlpha=cl((c.a-.3)/.7);const v=[[-FP,-FP],[FP,-FP],[FP,FP],[-FP,FP]].map(p=>[c.x+p[0],c.y+p[1]]);
 // the two faces that look at the camera
 const fs=[0,1,2,3].map(j=>{const a=v[j],b=v[(j+1)%4];return[j,P((a[0]+b[0])/2,(a[1]+b[1])/2,z)[2]]}).sort((a,b)=>b[1]-a[1]).slice(2).map(a=>a[0]);
 c.mark=[];c.gr.forEach(([g,k],gi)=>{const z0=z;let shown=0;for(let j=0;j<k;j++,i++){if(i>=n)break;shown++;const drop=(1-out((n-i)/5))*1.6,a=z+drop,b=a+FL*.7;for(const f of fs){const p=v[f],q=v[(f+1)%4],A=P(p[0],p[1],a),B=P(q[0],q[1],a),E=P(q[0],q[1],b),G=P(p[0],p[1],b),dk=f%2;x.fillStyle=g=='BIM'?(dk?'#8E1122':'#D22A42'):(dk?'#0F0D0D':'#453C39');x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.lineTo(E[0],E[1]);x.lineTo(G[0],G[1]);x.fill()}
  z+=FL;if(j==k-1||i+1>=n){poly(v,b);x.fillStyle=g=='BIM'?'#F3A3AD':'#D9D2C6';x.fill();x.strokeStyle=INK;x.lineWidth=.8;x.stroke()}}
  if(shown)c.mark.push([g,k,(z0+z)/2,z]);if(i<n)z+=GAP*c.e});
 c.top=z;x.globalAlpha=1}

function arcs(t,n){const A=C[0];C.slice(1).forEach((c,i)=>{const f=io((t-7000-i*260)/1100);if(f<=0)return;const al=focus?0:1;c.ar=mix(c.ar??1,al,.1);if(c.ar<.02)return;x.globalAlpha=c.ar;const L=Math.hypot(c.x-A.x,c.y-A.y),h=(1.2+L*.26)*(c.k=='UAE'?2.7:1),z0=SLAB,pt=u=>P(mix(A.x,c.x,u),mix(A.y,c.y,u),z0+4*h*u*(1-u));
 x.strokeStyle='rgba(176,24,45,.4)';x.lineWidth=1;x.setLineDash([3,4]);line(P(A.x,A.y,z0),P(mix(A.x,c.x,f),mix(A.y,c.y,f),z0));x.setLineDash([]);x.strokeStyle=RED;x.lineWidth=2;x.beginPath();for(let j=0;j<=30;j++){const q=pt(j/30*f);j?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.stroke();
 if(f>=1&&!still)for(let k=0;k<2;k++){const u=(n/2600+i*.21+k*.5)%1,q=pt(u);x.beginPath();x.arc(q[0],q[1],3.4,0,7);x.fillStyle=RED;x.fill()}
 if(f>.9&&!small&&(c.k=='Egypt'||c.k=='Iraq'||c.k=='UAE')){const q=pt(c.k=='Iraq'?.6:c.k=='UAE'?.56:.5),s=km(A,c).toLocaleString('en')+' km';x.font=`700 13px ${F}`;const w=x.measureText(s).width;x.fillStyle=PAPER;x.fillRect(q[0]-w/2-7,q[1]-11,w+14,22);x.strokeStyle=RED;x.lineWidth=1.2;x.strokeRect(q[0]-w/2-7,q[1]-11,w+14,22);x.fillStyle=RED;x.textAlign='center';x.fillText(s,q[0],q[1]+4.5)}x.globalAlpha=1})}

function labels(t){for(const c of C){const o=cl((t-c.t2-300)/500);if(!o||!c.top)continue;const big=c.c>50,z=c.top+(c.e>.05?.5:c.stem*(small?.8:1)),a=P(c.x,c.y,c.top),b=P(c.x,c.y,z);x.globalAlpha=o*(focus&&focus!=c?.0:1);if(!x.globalAlpha)continue;x.strokeStyle=INK;x.lineWidth=1.1;line(a,b);const num=Math.round(c.c*out((t-c.t2)/c.dur));x.textAlign='center';x.lineJoin='round';const f=focus==c,ns=big||f?(small?23:30):(small?14:17);x.strokeStyle='rgba(251,250,245,.92)';x.lineWidth=5;
  const w=(s,yy,ft,cl)=>{x.font=ft;x.strokeText(s,b[0],yy);x.fillStyle=cl;x.fillText(s,b[0],yy)};if(big||f||!small)w(c.n,b[1]-5,`600 13px ${F}`,INK);w(num,b[1]-(big||f||!small?20:5),`800 ${ns}px ${F}`,RED)}
 x.globalAlpha=1;const c=focus;if(c&&c.e>.55&&c.mark){x.globalAlpha=cl((c.e-.55)/.35);const k=P(c.x,c.y,SLAB)[3],r=FP*1.35*k,ln=small?20:54;c.mark.forEach(([g,n,z],i)=>{const q=P(c.x,c.y,z),a=q[0]+r,b=a+ln;x.strokeStyle=g=='BIM'?RED:INK;x.lineWidth=1.1;line([a,q[1]],[b,q[1]]);x.beginPath();x.arc(a,q[1],2.6,0,7);x.fillStyle=x.strokeStyle;x.fill();x.textAlign='left';x.strokeStyle='rgba(251,250,245,.92)';x.lineWidth=5;x.font=`800 ${small?15:18}px ${F}`;x.strokeText(n,b+8,q[1]+6);x.fillStyle=g=='BIM'?RED:INK;x.fillText(n,b+8,q[1]+6);const w=x.measureText(n).width;x.font=`500 ${small?13:15}px ${F}`;x.strokeText(g,b+15+w,q[1]+5.5);x.fillText(g,b+15+w,q[1]+5.5)});x.globalAlpha=1}}

const SCAN=[3300,5600];
C.forEach(c=>{c.t1=mix(SCAN[0],SCAN[1],(c.x0-S.x0)/(S.x1-S.x0));c.t2=c.t1+1500;c.dur=600+c.c*17});
function frame(n){requestAnimationFrame(frame);if(!on||!W)return;const t=still?1e6:n-T0,dt=Math.min(50,n-last);last=n;const ez=k=>still?1:1-Math.pow(1-k,dt/16.7);
 // unattended tour after the intro: Saudi Arabia, whole map, Egypt, whole map
 if(auto&&t>10500&&n>stepAt){const q=[C[0],null,C[1],null];pick(q[step%4],true);stepAt=n+(q[step%4]?6200:3800);step++}
 const tilt=io((t-2100)/2100),sway=still?0:Math.sin(n/5200)*4*tilt,base=Math.min(W/(small?33:36),H/(small?26:29)),c=focus;
 const total=c?height(c,1):0,fs=c?Math.min(small?34:46,H*.6/(total*.86+2.4)):0;
 const to=c?{x:c.x,y:c.y,z:SLAB+total*.5+.4,s:fs,pit:24,yaw:32}:{x:mix(0,small?-.6:.4,tilt),y:mix(.5,small?-1.2:-2.3,tilt),z:1.6*tilt,s:base*mix(small?.86:.93,1,tilt),pit:mix(90,42,tilt),yaw:30*tilt};
 to.yaw+=sway+uy+px*5*tilt;to.pit=Math.max(14,Math.min(90,to.pit+up+py*3*tilt));const fr=t<4300&&!c?1:ez(.06);for(const k in to)cam[k]+=(to[k]-cam[k])*(still?1:fr);
 const pw=open&&panel&&innerWidth>760?panel.offsetWidth:0;cx=cx?cx+((W-pw)/2-cx)*ez(.09):W/2;
 cy=Math.cos(cam.yaw*Q);sy=Math.sin(cam.yaw*Q);cp=Math.cos(cam.pit*Q);sp=Math.sin(cam.pit*Q);
 C.forEach(q=>{q.h=SLAB*back((t-q.t1)/1000);q.a+=((c&&c!=q?.3:1)-q.a)*ez(.09);q.e+=((c==q?1:0)-q.e)*ez(.07);q.lift+=((hover==q&&!c&&t>7000?1:0)-q.lift)*ez(.16)});
 x.clearRect(0,0,W,H);x.direction='ltr';sheet(t);const flat=C.filter(q=>q.lift<.02),li=C.filter(q=>q.lift>=.02);walls(flat);flat.forEach(q=>top(q,t));li.forEach(q=>{walls([q]);top(q,t)});
 if(t>SCAN[0]-300&&t<SCAN[1]+500){const u=cl((t-SCAN[0])/(SCAN[1]-SCAN[0])),a=mix(S.x0,S.x1,u),al=Math.min(1,(t-SCAN[0]+300)/300,(SCAN[1]+500-t)/500),v=[P(a,S.y0-.8,0),P(a,S.y1+.8,0),P(a,S.y1+.8,5),P(a,S.y0-.8,5)];x.globalAlpha=al;x.beginPath();v.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle='rgba(224,41,63,.13)';x.fill();x.strokeStyle='#E0293F';x.lineWidth=2;x.stroke();x.globalAlpha=1}
 arcs(t,n);[...C].sort((a,b)=>P(b.x,b.y,0)[2]-P(a.x,a.y,0)[2]).forEach(q=>tower(q,t));labels(t)}
// ---- projects by country: the buttons and the map open the photo gallery ----
const panel=document.querySelector('.gpanel'),chips=[...document.querySelectorAll('.gchips button')],esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
function pick(c){focus=c;uy=up=0;chips.forEach(b=>b.setAttribute('aria-pressed',!!c&&b.dataset.c===c.k))}
function openCountry(c){auto=false;skip();pick(c);open=c;const list=data.works[c.k]||[];
 panel.querySelector('.gp-k').textContent=`${list.length} project${list.length===1?'':'s'}`;panel.querySelector('.gp-t').textContent=data.names[c.k]||c.n;
 const grid=panel.querySelector('.gp-grid');grid.scrollTop=0;grid.innerHTML=list.length?list.map((w,k)=>`<a class="gp-item" style="--k:${Math.min(k,12)}" href="${esc(w.url)}" target="_blank" rel="noopener"><img src="../${esc(w.img)}" alt="" loading="lazy" decoding="async"><span><b>${esc(w.t)}</b><i>${esc(w.c)} · ${esc(w.y)}</i></span></a>`).join(''):'<p class="gp-empty">No photos online yet.</p>';
 panel.hidden=false;panel.classList.remove('on');void panel.offsetWidth;panel.classList.add('on')}
function closeCountry(){pick(null);open=null;panel.classList.remove('on');panel.hidden=true}
chips.forEach(b=>b.addEventListener('click',()=>{const c=C.find(c=>c.k===b.dataset.c);open===c?closeCountry():openCountry(c)}));
panel.querySelector('.gp-x').addEventListener('click',closeCountry);
const replay=document.querySelector('.greplay');if(still)replay.hidden=true;
replay.addEventListener('click',()=>{closeCountry();T0=performance.now();step=0;stepAt=0;auto=!still;C.forEach(c=>{c.top=0;c.ar=1})});
function skip(){const n=performance.now();if(n-T0<9500)T0=n-9500}
const hit=e=>{const b=cv.getBoundingClientRect(),a=e.clientX-b.left,d=e.clientY-b.top;let r=null;for(const c of C){if(c.top){const p=P(c.x,c.y,SLAB),q=P(c.x,c.y,c.top),w=FP*1.6*p[3];if(Math.abs(a-(p[0]+q[0])/2)<w&&d<p[1]+w&&d>q[1]-26)return c}}for(const c of C)for(const g of c.rings){let k=false;for(let i=0,j=g.length-1;i<g.length;j=i++){const p=P(g[i][0],g[i][1],c.h),q=P(g[j][0],g[j][1],c.h);if((p[1]>d)!=(q[1]>d)&&a<(q[0]-p[0])*(d-p[1])/(q[1]-p[1])+p[0])k=!k}if(k)r=c}return r};
cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,uy,up,m:0,t:e.pointerType};cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(drag){const a=e.clientX-drag.x,b=e.clientY-drag.y;if(Math.hypot(a,b)>6)drag.m=1;if(drag.m){auto=false;uy=Math.max(-150,Math.min(150,drag.uy-a*.28));if(drag.t=='mouse')up=Math.max(-28,Math.min(48,drag.up+b*.2));cv.style.cursor='grabbing'}return}if(e.pointerType!='mouse')return;const b=cv.getBoundingClientRect();px=(e.clientX-b.left)/W-.5;py=(e.clientY-b.top)/H-.5;hover=hit(e);cv.style.cursor=hover?'pointer':'grab'};
cv.onpointerup=e=>{const d=drag;drag=null;cv.style.cursor='grab';if(!d||d.m)return;const c=hit(e);if(open)c&&c!==open?openCountry(c):closeCountry();else if(c)openCountry(c);else{auto=false;pick(null)}};cv.onpointercancel=()=>drag=null;cv.onpointerleave=()=>{hover=null;px=py=0};
addEventListener('keydown',e=>{if(e.key=='Escape'&&open)closeCountry()});
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!T0)T0=performance.now();on=e.isIntersecting},{threshold:.2}).observe(cv);requestAnimationFrame(frame)
})();
