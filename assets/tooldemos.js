// Small looping tool animations for the What's new page (same drawings as the v1.00 video). No dependencies.
// Each demo: draw(t) on a 1100 x 740 canvas, length in seconds, and the step texts. Runs only while it is on screen.
(function () {
'use strict';
let x;
const BG='#F4F2EC',INK='#1A1412',MUT='#6E6159',RED='#B0182D',BE='#E3D8C3',LN='#CFC4B0',SF='#FDFCF9',DEEP='#6E0F1E',A='';
const cl=v=>Math.max(0,Math.min(1,v)),E=v=>1-Math.pow(1-cl(v),3),P=(t,a,d=.7)=>E((t-a)/d);
const F=(s,w=600,f='"Segoe UI"')=>x.font=`${w} ${s}px ${f}`;const MONO='Consolas';
function txt(s,X,Y,col=INK,al='left'){x.fillStyle=col;x.textAlign=al;x.textBaseline='alphabetic';x.fillText(s,X,Y)}
function ls(v){x.letterSpacing=v+'px'}
function line(a,b,d,e,p=1,col=INK,w=3){if(p<=0)return;x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(a+(d-a)*p,b+(e-b)*p);x.stroke()}
function rect(X,Y,W,H,fill,st,w=2){if(fill){x.fillStyle=fill;x.fillRect(X,Y,W,H)}if(st){x.strokeStyle=st;x.lineWidth=w;x.strokeRect(X,Y,W,H)}}
function al(a,f){x.save();x.globalAlpha*=cl(a);f();x.restore()}
function pop(p,X,Y,f){if(p<=0)return;x.save();x.globalAlpha*=cl(p);x.translate(X,Y);const s=.8+.2*p;x.scale(s,s);f();x.restore()}
function tick(X,Y,s,p,col=RED,w=4){if(p<=0)return;const a=cl(p*2.4),b=cl((p-.4)/.6);line(X,Y,X+s*.35,Y+s*.35,a,col,w);if(b>0)line(X+s*.35,Y+s*.35,X+s,Y-s*.45,b,col,w)}
function dim(a,b,d,y,s,p){line(a,y,d,y,p,RED,2.5);if(p>.6)al((p-.6)*2.5,()=>{line(a-7,y+7,a+7,y-7,1,RED,3);line(d-7,y+7,d+7,y-7,1,RED,3);F(24,600);txt(s,(a+d)/2,y-12,RED,'center')})}

const head=()=>{};
const LOOKS=[['Line drawing','#FDFCF9','#FDFCF9','#FDFCF9','#1A1412','#FDFCF9','#FDFCF9'],['Najdi Clay','#EFE3CF','#E2C49E','#C98F62','#4A2E20','#F7EEDF','#A9A06F'],['Black & Gold','#1E1A18','#3A332D','#B8924A','#E9DCC0','#2A2420','#57503A'],['Hijazi Coral','#F6E9E0','#EFC4B3','#B0182D','#5B1A20','#FBF3EC','#B9B48E']];
function planView(l,sh){const X=800,Y=170,[,bg,fl,ac,ink,wet,gr]=l;rect(X,Y,1000,620,bg);const line0=l===LOOKS[0];
 const ox=X+90,oy=Y+60,W=640,H=460; // villa
 rect(X+760,Y+60,200,460,gr,line0?ink:null,2); // garden
 rect(X+785,Y+300,150,190,line0?bg:l===LOOKS[2]?'#8A7A55':'#D8E0D2',ink,2.5);x.strokeStyle=ink;for(let i=0;i<3;i++)line(X+805,Y+345+i*50,X+915,Y+345+i*50,1,ink,1.5);
 const R=[[0,0,250,200,fl],[250,0,130,200,wet],[380,0,260,270,fl],[0,200,380,70,wet],[0,270,230,190,wet],[230,270,410,190,fl]];R.forEach(r=>rect(ox+r[0],oy+r[1],r[2],r[3],r[4]));
 if(!line0){x.save();x.globalAlpha=.35;for(let i=0;i<13;i++)line(ox+230,oy+270+i*15,ox+640,oy+270+i*15,1,ac,1);for(let i=0;i<5;i++)line(ox+250+i*26,oy,ox+250+i*26,oy+200,1,ac,1);for(let i=0;i<8;i++)line(ox+250,oy+i*26,ox+380,oy+i*26,1,ac,1);x.restore()}
 const f=(a,b,w,h,c=ac)=>{if(sh)rect(ox+a+7*sh,oy+b+7*sh,w,h,'rgba(20,12,10,.22)');rect(ox+a,oy+b,w,h,line0?bg:c,ink,2.5)};
 const li=l===LOOKS[2]?'#E9DCC0':'#FDFCF9';
 f(60,14,130,130);rect(ox+72,oy+22,48,28,li,ink,2);rect(ox+130,oy+22,48,28,li,ink,2);line(ox+60,oy+64,ox+190,oy+64,1,ink,2);f(20,18,32,32,li);f(198,18,32,32,li);
 f(440,14,130,130);rect(ox+452,oy+22,48,28,li,ink,2);rect(ox+510,oy+22,48,28,li,ink,2);line(ox+440,oy+64,ox+570,oy+64,1,ink,2);f(400,236,220,24,li);
 f(262,14,44,90,li);x.beginPath();x.ellipse(ox+284,oy+59,14,34,0,0,7);x.stroke();f(334,20,34,42,li);f(326,90,42,34,li);
 f(12,282,100,36,li);rect(ox+20,oy+290,32,20,null,ink,2);for(let i=0;i<4;i++){x.beginPath();x.arc(ox+74+(i%2)*22,oy+292+Math.floor(i/2)*16,5,0,7);x.stroke()}f(60,366,110,64);for(let i=0;i<3;i++){f(66+i*36,344,26,16,li);f(66+i*36,436,26,16,li)}
 f(290,396,190,48);f(290,330,48,66);f(370,330,80,42,li);f(560,300,22,130,li);
 // walls
 const s=9*sh;const WL=[[-8,-8,656,12],[-8,456,656,12],[-8,-8,12,476],[636,-8,12,476],[246,0,8,200],[376,0,8,270],[0,196,90,8],[150,196,140,8],[340,196,40,8],[0,266,120,8],[180,266,250,8],[500,266,140,8],[226,270,8,60],[226,400,8,60]];
 if(sh>0){x.fillStyle='rgba(20,12,10,.26)';WL.forEach(w=>x.fillRect(ox+w[0]+s,oy+w[1]+s,w[2],w[3]))}WL.forEach(w=>{x.fillStyle=ink;x.fillRect(ox+w[0],oy+w[1],w[2],w[3])});
 for(const w of[[70,-8,110,12],[440,-8,130,12],[290,456,190,12]]){rect(ox+w[0],oy+w[1],w[2],w[3],bg,ink,2);line(ox+w[0],oy+w[1]+6,ox+w[0]+w[2],oy+w[1]+6,1,ink,1.5)}rect(ox+636,oy+320,12,100,bg,ink,2);
 x.strokeStyle=ink;x.lineWidth=2;for(const[a,b,r,p,q]of[[90,200,60,-Math.PI/2,0],[290,200,50,-Math.PI/2,0],[120,270,60,0,Math.PI/2]]){x.beginPath();x.moveTo(ox+a,oy+b);x.arc(ox+a,oy+b,r,p,q);x.closePath();x.stroke()}
 // trees
 for(const[a,b,r]of[[830,125,38],[905,185,46],[835,235,30],[48,130,26],[44,330,30],[50,500,24]]){if(sh){x.fillStyle='rgba(20,12,10,.2)';x.beginPath();x.arc(X+a+14*sh,Y+b+14*sh,r,0,7);x.fill()}x.fillStyle=line0?bg:a>700?ac:gr;x.strokeStyle=ink;x.lineWidth=2.5;x.beginPath();x.arc(X+a,Y+b,r,0,7);x.fill();x.stroke();for(let k=0;k<6;k++)line(X+a,Y+b,X+a+Math.cos(k*1.047)*r*.8,Y+b+Math.sin(k*1.047)*r*.8,1,ink,1.2)}
}

function iso(cx,cy,s){return(a,b,z)=>[cx+(a-b)*.866*s,cy+(a+b)*.5*s-z*s]}
function poly(p,fill,st=INK,w=3){x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=w;x.stroke()}}
function box(I,a,b,z,w,d,h,c1,c2,c3){poly([I(a,b+d,z),I(a+w,b+d,z),I(a+w,b+d,z+h),I(a,b+d,z+h)],c2);poly([I(a+w,b,z),I(a+w,b+d,z),I(a+w,b+d,z+h),I(a+w,b,z+h)],c3);poly([I(a,b,z+h),I(a+w,b,z+h),I(a+w,b+d,z+h),I(a,b+d,z+h)],c1)}

const note=()=>{};
const presentation=(t,d)=>{head(t,'NEW',['Presentation','Studio'],'Plans, sections, elevations and 3D views as presentation drawings.');
 const k=Math.min(3,Math.floor(Math.max(0,t-1.1)/1.55)),f=E(((t-1.1)-k*1.55)/.55),X=800,Y=170,W=1000,H=620,sh=P(t,2,3.4),dr=l=>planView(l,l===LOOKS[0]?0:sh);
 al(P(t,.2),()=>{x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();dr(LOOKS[Math.max(0,k-1)]);if(k>0){x.beginPath();x.rect(X,Y,W*f,H);x.clip();dr(LOOKS[k])}x.restore();if(k>0&&f<1)line(X+W*f,Y,X+W*f,Y+H,1,RED,5);rect(X,Y,W,H,null,INK,3);rect(X,Y+H-52,300,52,RED);F(26,600);txt(LOOKS[k][0],X+22,Y+H-17,'#fff')});
 al(P(t,3.6),()=>{F(120,600);ls(-5);txt('32',114,790,RED);ls(0);F(34,600);txt('looks',270,790)})};
const wardrobe=(t,d)=>{head(t,'APPROVED',['Wardrobe','Builder'],'Doors, drawers and corner units, fitted to your wall.');
 const X=800,Y=210,W=560,H=520,p=P(t,.2,.8);line(X-30,Y+H,X+W+30,Y+H,p,INK,5);line(X-30,Y+H,X-30,Y-30,p,INK,5);line(X+W+30,Y+H,X+W+30,Y-30,p,INK,5);
 const q=P(t,.7,.7);al(q,()=>{rect(X,Y+H*(1-q),W,H*q,SF,INK,4)});
 if(t>1.2){const v=P(t,1.2,.6);for(const u of[187,374])line(X+u,Y,X+u,Y+H,v,INK,4);for(const y of[110,220,330])line(X,Y+y,X+187,Y+y,v,INK,3);line(X+187,Y+80,X+374,Y+80,v,INK,3);line(X+200,Y+110,X+361,Y+110,v,RED,6)}
 for(let i=0;i<3;i++)al(P(t,1.6+i*.12,.4),()=>{rect(X+193,Y+350+i*56,175,50,BE,INK,2.5);line(X+262,Y+375+i*56,X+300,Y+375+i*56,1,INK,4)});
 al(P(t,2,.5),()=>{rect(X+380,Y+6,174,H-12,'rgba(176,24,45,.10)',RED,3);line(X+398,Y+230,X+398,Y+300,1,RED,6)});
 dim(X,Y,X+W,Y+H+58,'1800',P(t,2.2,.7));
 const cx=1440;al(P(t,2.5,.5),()=>{F(24,400,MONO);ls(3);txt('CUT LIST',cx,236,RED);ls(0)});[['Side panel','2','2400×580'],['Shelf','4','564×560'],['Drawer front','3','560×180'],['Door','1','2380×597'],['Top / bottom','2','1764×580']].forEach((r,i)=>al(P(t,2.7+i*.18,.4),()=>{const y=300+i*66;F(26,600);txt(r[0],cx,y);F(24,400,MONO);txt(r[1],cx+200,y,MUT,'right');txt(r[2],1800,y,MUT,'right');line(cx,y+22,1800,y+22,1,LN,2)}))};
const annotate=(t,d)=>{head(t,'IMPROVED',['Auto','Annotate'],'Floor and ceiling plans, and linked models too.');
 const X=820,Y=190,W=960,H=560;al(P(t,.1),()=>{rect(X,Y,W,H,SF,INK,14);line(X+420,Y,X+420,Y+330,1,INK,10);line(X+420,Y+430,X+420,Y+H,1,INK,10);line(X+420,Y+260,X+W,Y+260,1,INK,10);
  rect(X+60,Y+330,190,160,BE,INK,3);rect(X+70,Y+340,80,40,SF,INK,2);rect(X+160,Y+340,80,40,SF,INK,2);rect(X+560,Y+60,240,90,BE,INK,3);rect(X+700,Y+400,180,100,BE,INK,3);
  F(28,600);txt('BEDROOM',X+210,Y+230,INK,'center');txt('LIVING',X+690,Y+225,INK,'center');txt('DINING',X+600,Y+350,INK,'center')});
 [['WT-01',90,90,14,90],['FF-02',300,150,300,190],['FUR-05',340,410,250,410],['WT-03',520,205,425,205],['FUR-02',880,105,800,105],['D-04',500,380,425,380],['FF-01',560,470,560,520],['FUR-07',800,350,800,400]].forEach(([s,a,b,e,g],i)=>{const u=.8+i*.24,q=P(t,u,.35);if(q<=0)return;line(X+e,Y+g,X+a,Y+b,q,RED,2.5);x.fillStyle=RED;x.beginPath();x.arc(X+e,Y+g,6,0,7);x.fill();pop(P(t,u+.15,.3),X+a,Y+b,()=>{rect(-48,-20,96,40,SF,RED,3);F(22,600);txt(s,0,8,INK,'center')})});
 al(P(t,3),()=>{tick(124,676,34,P(t,3.05,.5),RED,6);F(32,600);txt('No tag on top of the model',184,686)})};
const metadata=(t,d)=>{head(t,'NEW',['Metadata'],'Sheets, elements and links in one register. Your model isn\'t changed.');
 const X=800,Y=190,cw=[200,330,150,170,150],hd=['Sheet','Title','Status','Revision','Elements'],R=[['A-101','Ground floor plan','S2','P03','412'],['A-102','First floor plan','S2','P03','386'],['A-201','Elevations','S1','P02','148'],['A-301','Sections','S1','P02','205'],['A-401','Joinery details','S0','','97'],['A-501','Finish schedule','S2','P04','530'],['A-601','Door schedule','S2','P01','64']];
 al(P(t,.1),()=>{rect(X,Y,1000,64,INK);let a=X;F(25,600);hd.forEach((h,i)=>{txt(h,a+18,Y+41,'#fff');a+=cw[i]})});
 R.forEach((r,j)=>{const q=P(t,.5+j*.2,.4);al(q,()=>{const y=Y+64+j*70;rect(X,y,1000,70,j%2?SF:'#ECE8DD',LN,1.5);let a=X;r.forEach((s,i)=>{F(25,i?400:600);if(!s){const w=P(t,2.6,.4);rect(a+8,y+10,cw[i]-16,50,`rgba(176,24,45,${.14*w})`,w>0?RED:null,3);al(w,()=>txt('empty',a+22,y+43,RED))}else txt(s,a+18,y+43,i?MUT:INK);a+=cw[i]})})});
 al(P(t,2.9),()=>{F(32,600);let y=626;for(const l of['Empty values are','found for you'])txt(l,120,y+=0||44)})};
const views=(t,d)=>{head(t,A,['Element Views','Room Data Sheets'],'Doors, windows and rooms, drawn and placed for you.');
 for(let k=2;k>0;k--)al(P(t,2.6+(3-k)*.2),()=>rect(840+k*26,200-k*24,900,590,SF,LN,3));al(P(t,.15),()=>{rect(840,200,900,590,SF,INK,4);rect(1590,200,150,590,'#ECE8DD',INK,3);F(22,600);txt('ROOM 101',1606,740);F(19,400);txt('Bedroom',1606,766,MUT);rect(1606,216,40,40,RED)});
 const v=(i,a,b,w,h,n,f)=>pop(P(t,.7+i*.35,.45),a+w/2,b+h/2,()=>{x.translate(-w/2,-h/2);f(w,h);F(20,600);txt(n,0,h+30,MUT)});
 v(0,880,240,310,200,'Plan',(w,h)=>{rect(0,0,w,h,BE,INK,7);rect(90,16,120,100,SF,INK,2.5);line(90,50,210,50,1,INK,2);rect(20,h-34,120,24,SF,INK,2)});
 v(1,1240,240,310,200,'Elevation',(w,h)=>{rect(0,0,w,h,SF,INK,3);rect(30,60,90,h-60,BE,INK,3);line(105,130,105,150,1,RED,4);rect(170,50,110,80,'#ECE8DD',INK,3);line(225,50,225,130,1,INK,2)});
 v(2,880,520,310,200,'Section',(w,h)=>{x.fillStyle=INK;x.fillRect(0,h-16,w,16);x.fillRect(0,0,w,16);x.fillRect(0,0,14,h);x.fillRect(w-14,0,14,h);line(14,46,w-14,46,1,RED,3);rect(60,h-80,130,64,BE,INK,2.5)});
 v(3,1240,520,310,200,'3D',(w,h)=>{const I=iso(w/2,72,30);poly([I(0,0,0),I(4,0,0),I(4,4,0),I(0,4,0)],BE,INK,2.5);poly([I(0,0,0),I(4,0,0),I(4,0,2),I(0,0,2)],SF,INK,2.5);poly([I(0,0,0),I(0,4,0),I(0,4,2),I(0,0,2)],'#ECE8DD',INK,2.5);box(I,1,1,0,2,1.6,.6,SF,RED,DEEP)});
 note(t,3,'One sheet per room')};
const boxed=(t,d)=>{const SW=1.55,u=t-SW,ex=cl(u/.3);
 if(ex<1)al(1-ex,()=>head(t,A,['Section Box'],'One click around what you select.'));
 if(u>0)al(ex,()=>head(u,A,['Exploded','View'],'A new 3D view, split by part, workset or level. With labels.'));
 const I=iso(1240,520-15*E((u-.35)/1.5),68-10*E((u-.35)/1.5)),g=E((u-.35)/1.5)*2,e=E((u-1.9)/1)*.42,n=4,zk=k=>(k-1)*(1.05+g)-.45;
 al(P(t,.1),()=>{if(g>.02){x.setLineDash([6,8]);for(const[p,q]of[[n/2,-n/2],[n/2,n/2],[-n/2,n/2]])line(...I(p,q,zk(0)),...I(p,q,zk(2)+.16),1,MUT,2);x.setLineDash([])}
  for(let k=0;k<3;k++){const z=zk(k),y=z+.16+e;box(I,-n/2,-n/2,z,n,n,.16,'#ECE8DD','#C9B79C','#B7A485');box(I,-1.6,-1.6,y,1.4,3.2,.78,k===1?RED:SF,k===1?DEEP:'#E3D8C3',k===1?'#8E1426':'#CFC4B0');box(I,.4,-1.6,y,1.2,1.5,.78,SF,'#E3D8C3','#CFC4B0')}});
 const bx=d<0?0:P(t,.4,.5)*(1-ex);if(bx>0)al(bx,()=>{const a=2.35,z0=-1.75,z1=1.85,c=(p,q,z)=>I(p*a,q*a,z);x.setLineDash([12,8]);for(const z of[z0,z1])poly([c(-1,-1,z),c(1,-1,z),c(1,1,z),c(-1,1,z)],null,RED,4);for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]])line(...c(p,q,z0),...c(p,q,z1),1,RED,4);x.setLineDash([])});
 ['Ground floor','First floor','Second floor'].forEach((s,k)=>al(P(u,1.5+k*.2,.4),()=>{const q=I(n/2,-n/2,zk(k)+.08),r=P(u,1.5+k*.2,.5);x.fillStyle=RED;x.beginPath();x.arc(q[0],q[1],7,0,7);x.fill();line(q[0],q[1],q[0]+110*r,q[1],1,RED,3);rect(q[0]+110,q[1]-26,190,52,SF,RED,3);F(26,600);txt(s,q[0]+205,q[1]+9,INK,'center')}));
 [['Rooms',.9],['Floor slab',.08]].forEach(([s,z],i)=>al(P(u,2.9+i*.25,.4),()=>{const q=I(-n/2+(i?0:.4),n/2-(i?0:.4),zk(2)+(i?.08:.16+e+.4));line(q[0]-60,q[1]-(i?0:20),q[0],q[1],1,INK,2.5);F(24,600);txt(s,q[0]-70,q[1]-(i?-8:12),INK,'right')}))};
const params=(t,d)=>{head(t,A,['Param Sync','Excel Table'],'Edit in Excel, bring it back, and keep newer Revit changes.');
 const pan=(a,h,c)=>{rect(a,200,400,60,c);F(27,600);txt(h,a+20,240,'#fff')};al(P(t,.1),()=>{pan(800,'Revit',INK);pan(1400,'Excel',DEEP)});
 const nv=P(t,2.2,.4);[['Mark','D-01','D-01'],['Fire rating','30 min','60 min'],['Width','900','900'],['Finish','Oak','Walnut'],['Room','101','101']].forEach((r,j)=>al(P(t,.3+j*.1,.4),()=>{const y=260+j*78,ch=r[1]!==r[2];for(const a of[800,1400]){rect(a,y,400,78,j%2?SF:'#ECE8DD',LN,1.5);F(26,400);txt(r[0],a+20,y+48,MUT);const e=a===1400,ed=P(t,1.2,.4),hot=ch&&(e?ed:nv)>0;if(hot)rect(a+200,y+8,190,62,`rgba(176,24,45,${.14*(e?ed:nv)})`,RED,2.5);F(26,600);txt(hot?r[2]:r[1],a+215,y+48,hot?RED:INK)}}));
 const ar=(y,p,dir)=>{if(p<=0)return;const a=dir>0?1222:1378,b=dir>0?1378:1222;line(a,y,b,y,p,RED,6);if(p>.8){line(b-18*dir,y-16,b,y,1,RED,6);line(b-18*dir,y+16,b,y,1,RED,6)}};ar(400,P(t,.7,.5),1);ar(500,P(t,1.7,.5),-1);};
const mid=(k,f)=>{x.save();x.translate(1310,490);x.scale(k,k);f();x.restore()};
const link=q=>mid(1.75,()=>{for(let k=0;k<6;k++){const a=k*1.047+.5,c=Math.cos(a)*185,e=Math.sin(a)*105;line(c,e,0,0,P(q,k*.12,.5),RED,3);rect(c-30,e-22,60,44,BE,INK,3)}rect(-46,-36,92,72,RED,INK,3);F(28,700);txt('RVT',0,10,'#fff','center')});
const cad=q=>mid(1.75,()=>{const p=P(q,.2,1);rect(-220,-110,170,220,INK);for(const[a,b,c,e]of[[-200,-80,-70,-80],[-200,-80,-200,80],[-200,20,-110,20],[-110,20,-110,80]])line(a,b,c,e,1,'#C9B79C',3);line(-30,0,30,0,p,RED,6);if(p>.8){line(14,-14,30,0,1,RED,6);line(14,14,30,0,1,RED,6)}al(P(q,.8,.5),()=>{rect(50,-110,170,220,BG,INK,3);rect(70,-90,24,180,'#CFC4B0',INK,3);rect(94,10,90,30,BE,INK,3);rect(94,40,24,50,'#CFC4B0',INK,3);line(120,-60,190,-60,1,RED,3);line(94,-10,120,-60,1,RED,3)})});
const pattern=q=>{x.save();x.beginPath();x.rect(780,140,1060,700);x.clip();mid(1.95,()=>{for(let a=-6;a<=6;a++)for(let b=-4;b<=4;b++){const r=Math.hypot(a,b),p=P(q,r*.12,.4);if(p<=0)continue;const z=(20-r*1.6)*p;x.save();x.translate(a*42+(b%2?21:0),b*37);x.rotate(Math.PI/4+r*.12);x.fillStyle=(a+b)%3?'#C9B79C':RED;x.fillRect(-z/1.4,-z/1.4,z*1.4,z*1.4);x.strokeStyle=INK;x.lineWidth=1.5;x.strokeRect(-z/1.4,-z/1.4,z*1.4,z*1.4);x.restore()}
  });x.restore()};
// revision cloud
function cloud(X,Y,W,H,p){if(p<=0)return;const r=17,pts=[];const nx=Math.round(W/26),ny=Math.round(H/26);for(let i=0;i<nx;i++)pts.push([X+(i+.5)*W/nx,Y,Math.PI,0]);for(let i=0;i<ny;i++)pts.push([X+W,Y+(i+.5)*H/ny,-Math.PI/2,Math.PI/2]);for(let i=nx-1;i>=0;i--)pts.push([X+(i+.5)*W/nx,Y+H,0,Math.PI]);for(let i=ny-1;i>=0;i--)pts.push([X,Y+(i+.5)*H/ny,Math.PI/2,Math.PI*1.5]);
 x.strokeStyle=RED;x.lineWidth=4;pts.slice(0,Math.ceil(pts.length*p)).forEach(q=>{x.beginPath();x.arc(q[0],q[1],r*.82,q[2],q[3]);x.stroke()})}
const checker=t=>{rect(800,170,1000,640,SF,INK,4);rect(1630,170,170,640,'#ECE8DD',INK,3);F(24,600);txt('A-101',1650,740);F(20,400);txt('Rev P03',1650,770,MUT);
 rect(860,300,560,330,BG,INK,9);line(1160,300,1160,630,1,INK,7);F(26,600);txt('LIVING',1010,520,INK,'center');txt('BEDROOM',1290,520,INK,'center');
 line(860,245,1160,245,1,INK,2);line(1160,245,1420,245,1,INK,2);for(const a of[860,1160,1420])line(a-7,252,a+7,238,1,INK,3);F(24,600);txt('5000 *',1010,233,INK,'center');txt('4300',1290,233,INK,'center');
 for(const[a,b,s]of[[1220,380,'D-04'],[1262,402,'WT-01']]){rect(a-46,b-20,92,40,SF,INK,2.5);F(22,600);txt(s,a,b+8,INK,'center')}F(11,400);txt('see detail 5/A-501',900,585,INK);rect(900,690,300,70,SF,INK,2.5);F(22,400);txt('Notes',916,732,MUT);
 const y=P(t,.3,1.2);if(t<2)al(1-cl((t-1.5)/.4),()=>line(800,170+640*y,1800,170+640*y,1,RED,5));
 [[950,196,120,50,1.5],[1158,346,168,92,2.3],[884,560,140,44,3.1]].forEach(c=>cloud(c[0],c[1],c[2],c[3],P(t,c[4],.8)));
 [['1',1086,206,2],['2',1346,356,2.8],['3',1046,570,3.6]].forEach(([s,a,b,u])=>pop(P(t,u,.35),a,b,()=>{x.fillStyle=RED;x.beginPath();x.moveTo(0,-26);x.lineTo(28,20);x.lineTo(-28,20);x.closePath();x.fill();F(22,700);txt(s,0,14,'#fff','center')}))};
const issues=t=>{rect(800,190,560,600,SF,INK,4);line(1060,190,1060,480,1,INK,6);line(800,480,1360,480,1,INK,6);line(1160,480,1160,790,1,INK,6);
 [[920,330,'12'],[1220,320,'13'],[1000,640,'14']].forEach(([a,b,s],i)=>pop(P(t,.3+i*.25,.4),a,b,()=>{const g=i===1&&t>4.2;x.fillStyle=g?'#2E6B3F':RED;x.beginPath();x.arc(0,0,30,0,7);x.fill();F(25,700);txt(s,0,9,'#fff','center')}));
 al(P(t,1.1),()=>{line(1250,320,1410,260,P(t,1.1),RED,3);rect(1410,190,390,350,SF,RED,4);F(28,600);txt('Issue 13',1434,240);F(24,400);txt('Door clashes with joinery',1434,280,MUT);
  [['Status',t>4.2?'Closed':t>2?'In progress':'Open',2],['Assigned',t>2.9?'Sara':'—',2.9],['Due','30 Dec',0]].forEach(([k,v,u],i)=>{const y=340+i*62,h=u&&t>u?1-cl((t-u-.8)/.6):0;if(h>0)rect(1424,y-34,362,50,'rgba(176,24,45,'+.16*h+')');F(24,400);txt(k,1434,y,MUT);F(24,600);txt(v,1770,y,h>0?RED:INK,'right')})});
 al(P(t,3.3,.4),()=>{rect(1410,580,390,150,'#ECE8DD',LN,3);F(24,600);txt('Sara added a comment',1434,626);F(24,400);txt('Moved 150 mm, please check',1434,664,MUT);txt('Both changes are kept',1434,702,RED)})};
const align=t=>{const m=E((t-1.7)/1.1);[[800,'A-101'],[1330,'A-102']].forEach(([X,s],i)=>al(P(t,.15+i*.2),()=>{rect(X,220,470,520,SF,INK,4);rect(X,660,470,80,'#ECE8DD',INK,3);F(26,600);txt(s,X+20,710);const dx=i?46*(1-m):0,dy=i?-44*(1-m):0,a=X+90+dx,b=320+dy;rect(a,b,280,240,BG,INK,7);line(a+150,b,a+150,b+130,1,INK,5);line(a,b+130,a+280,b+130,1,INK,5);if(i)rect(a+20,b+155,90,60,BE,INK,2.5);rect(a-24,b-24,328,288,null,i&&m<1?RED:LN,2.5)}));
 al(P(t,.9)*1,()=>{x.setLineDash([12,9]);line(800,320,1800,320,P(t,.9),RED,3);line(800,560,1800,560,P(t,1.05),RED,3);x.setLineDash([])});tick(1680,700,34,P(t,3,.5),RED,6)};
const D={
 presentation:[presentation,7.4,[[0,'Your plan as it is in Revit'],[1.1,'Pick a look: Najdi Clay'],[2.6,'Black & Gold, with Revit\'s own shadows'],[4.2,'32 looks, applied to one view or many']]],
 wardrobe:[wardrobe,4.6,[[0,'Pick the wall or niche'],[1.2,'Add divisions, shelves and a rail'],[1.7,'Add drawers and doors'],[2.5,'Get the cut list for the workshop']]],
 annotate:[annotate,4.2,[[0,'Open a floor or ceiling plan'],[.8,'Tags go to free space, with straight leaders'],[2.8,'Nothing in the model is covered']]],
 metadata:[metadata,4.4,[[0,'Read the sheets and elements'],[1.4,'One Excel register'],[2.6,'Empty values are marked for you']]],
 elementviews:[views,4.2,[[0,'Select a door, window or any element'],[.7,'Plan, elevation, section and 3D are made'],[2.6,'Placed on sheets for you']]],
 sectionbox:[t=>boxed(Math.min(t,1.5),0),2.2,[[0,'Select elements'],[.4,'One click: a section box around them']]],
 exploded:[t=>boxed(t+1.55,-1),5,[[0,'Your model in one piece'],[.7,'Pull it apart by part, workset or level'],[1.9,'Every level gets a label'],[3.2,'Your other views stay as they are']]],
 params:[params,4,[[0,'Export the parameters you choose'],[1.2,'Edit the values in Excel'],[1.8,'Import: only your edits come back']]],
 batchlink:[t=>link(t-.3),2.4,[[0,'Choose a folder or files'],[.9,'All models are linked in one run']]],
 caddetail:[t=>cad(t-.2),2.8,[[0,'Add a DWG detail'],[1,'Get a native Revit drafting view']]],
 pattern:[t=>pattern(t-.2),2.6,[[0,'Pick a face and a pattern'],[1.2,'It scales and turns across the surface']]],
 sheetchecker:[checker,5,[[0,'The sheet is checked'],[1.5,'1 · A typed-over dimension'],[2.3,'2 · Tags that overlap'],[3.1,'3 · Text too small to print'],[4,'Marked with real revision clouds']]],
 issues:[issues,5.6,[[0,'Issues are pinned in the model'],[1.1,'Open one to see its status'],[2.9,'A teammate edits it at the same time'],[4.2,'Both changes are kept, and it is closed']]],
 align:[align,4,[[0,'Two sheets, two positions'],[.9,'Choose the reference sheet'],[1.7,'The viewport moves into line']]]
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
window.toolDemos={};
Object.keys(D).forEach(k=>{window.toolDemos[k]=box=>{
 const[draw,len,steps]=D[k],HOLD=2.2;const mk=(t,c,p)=>{const e=document.createElement(t);e.className=c;p.appendChild(e);return e};
 const cv=mk('div','wd-cv wd-anim',box),c=document.createElement('canvas');c.width=1100;c.height=740;c.setAttribute('role','img');c.setAttribute('aria-label',steps.map(s=>s[1]).join('. '));cv.appendChild(c);
 const bar=mk('div','wd-play',box),step=mk('p','wd-step',bar),pb=mk('button','',bar),rb=mk('button','',bar);pb.type=rb.type='button';rb.textContent='Replay';
 const line2=mk('p','wd-hint',box);line2.textContent='A sketch of the idea, not Revit itself.';
 const ctx=c.getContext('2d');let t=reduce?len:0,last=0,run=!reduce,vis=false,raf=0,shown='';
 const paint=()=>{x=ctx;x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=BG;x.fillRect(0,0,1100,740);x.save();x.translate(-760,-120);draw(Math.min(t,len),len);x.restore();let s='';for(const q of steps)if(t>=q[0])s=q[1];if(s!==shown){shown=s;step.textContent=s}bar.style.setProperty('--p',Math.min(1,t/len))};
 const tickf=now=>{raf=0;if(!run||!vis)return;t+=Math.min(.05,(now-last)/1000);last=now;if(t>len+HOLD)t=0;paint();raf=requestAnimationFrame(tickf)};
 const go=()=>{if(run&&vis&&!raf){last=performance.now();raf=requestAnimationFrame(tickf)}};
 const lab=()=>{pb.textContent=run?'Pause':'Play'};
 pb.onclick=()=>{run=!run;if(run&&t>=len)t=0;lab();go()};rb.onclick=()=>{t=0;run=true;lab();paint();go()};lab();paint();
 new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;go()},{threshold:.25}).observe(c);
}});
})();
