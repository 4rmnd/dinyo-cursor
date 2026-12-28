const D=__DATA__;
const IM={};let loaded=0,total=0;
for(const k in D){IM[k]=D[k].f.map(b=>{total++;const i=new Image();i.onload=()=>loaded++;i.src='data:image/'+D[k].m+';base64,'+b;return i})}
const c=document.getElementById('c'),x=c.getContext('2d');
function rs(){c.width=innerWidth;c.height=innerHeight}rs();onresize=rs;
// daftar animasi: tiap item berdiri sendiri. from = frame awal (lewati intro), gap = jeda antar putaran (dtk)
const ANIM={
 idle:{label:'Diam bernapas',src:'idle',from:0,fps:24,gap:0},
 walk:{label:'Jalan di tempat',src:'walk',from:0,fps:24,gap:0},
 sleep:{label:'Tidur',src:'sleep',from:'intro',fps:24,gap:0,z:1},
 roll:{label:'Menggelinding',src:'scroll',from:0,fps:30,gap:0.5},
 shake:{label:'Panik goyang',src:'shake',from:'intro',fps:30,gap:0},
 click:{label:'Gepeng (saat diklik)',src:'click',from:0,fps:30,gap:0,trigger:1},
 volume:{label:'Senang + "DINYO!" (saat diklik)',src:'volume',from:0,fps:30,gap:0,trigger:1,bubble:1}};
let cur='idle';try{cur=localStorage.getItem('dinoAnim')||'idle'}catch(e){}if(!ANIM[cur])cur='idle';
let t0=performance.now();
const chips=document.getElementById('chips');
for(const k in ANIM){const b=document.createElement('button');b.textContent=ANIM[k].label;b.dataset.k=k;b.onclick=()=>{cur=k;t0=performance.now();try{localStorage.setItem('dinoAnim',k)}catch(e){}mark()};chips.appendChild(b)}
function mark(){chips.querySelectorAll('button[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===cur));chips.querySelectorAll('button[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===ptr))}
const PT={dot:'Titik hitam',arrow:'Panah stiker',fin:'Sirip dino',crest:'Jambul kuning',heart:'Hati',star:'Bintang'};
let ptr='dot';try{ptr=localStorage.getItem('dinoPtr')||'dot'}catch(e){}if(!PT[ptr])ptr='dot';
const hh=document.createElement('b');hh.textContent='Pointer';hh.style.marginTop='12px';chips.appendChild(hh);
for(const k in PT){const b=document.createElement('button');b.textContent=PT[k];b.dataset.p=k;b.onclick=()=>{ptr=k;try{localStorage.setItem('dinoPtr',k)}catch(e){}mark()};chips.appendChild(b)}
mark();
let trigT=-1e9;onmousedown=e=>{if(e.target&&e.target.closest&&e.target.closest('#chips'))return;trigT=performance.now()};
let mx=innerWidth/2,my=innerHeight/2,px=mx,py=my;onmousemove=e=>{mx=e.clientX;my=e.clientY};
const SC=0.62;

function drawPtr(x,k,X,Y){x.save();x.translate(X,Y);x.lineJoin='round';x.lineCap='round';
 const BR='#5b4030',W='#fff';
 const outline=(fill,lw)=>{x.strokeStyle=W;x.lineWidth=(lw||2)+5;x.stroke();x.fillStyle=fill;x.fill();x.strokeStyle=BR;x.lineWidth=lw||2;x.stroke()};
 if(k==='dot'){x.beginPath();x.arc(0,0,4,0,7);x.fillStyle='#111';x.fill();x.lineWidth=2;x.strokeStyle=W;x.stroke()}
 else if(k==='arrow'){x.beginPath();x.moveTo(0,0);x.lineTo(0,21);x.lineTo(5.5,16);x.lineTo(9.5,25);x.lineTo(13,23.5);x.lineTo(9,14.5);x.lineTo(16,14.5);x.closePath();outline('#f4c542',2)}
 else if(k==='fin'){x.rotate(-0.55);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(7,6,10,16,6,24);x.bezierCurveTo(3,28,-5,28,-7,23);x.bezierCurveTo(-10,15,-6,6,0,0);x.closePath();outline('#a9ab94',2);
  x.beginPath();x.moveTo(-1,9);x.bezierCurveTo(2,13,2,18,0,22);x.strokeStyle='rgba(91,64,48,.35)';x.lineWidth=1.5;x.stroke()}
 else if(k==='crest'){x.beginPath();x.moveTo(0,0);x.lineTo(7,11);x.lineTo(13,5);x.lineTo(14,18);x.lineTo(7,24);x.lineTo(-7,24);x.lineTo(-14,18);x.lineTo(-13,5);x.lineTo(-7,11);x.closePath();outline('#f4c542',2)}
 else if(k==='heart'){x.translate(0,-2);x.beginPath();x.moveTo(0,9);x.bezierCurveTo(-14,-1,-8,-12,0,-5);x.bezierCurveTo(8,-12,14,-1,0,9);x.closePath();outline('#f58fa8',2)}
 else if(k==='star'){x.beginPath();for(let i=0;i<10;i++){const r=i%2?5.2:12,a=-Math.PI/2+i*Math.PI/5;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();outline('#f4c542',2)}
 if(k==='heart'||k==='star'){x.beginPath();x.arc(0,0,1.6,0,7);x.fillStyle=BR;x.fill()}
 x.restore()}
function frame(now){requestAnimationFrame(frame);
 px+=(mx-px)*0.35;py+=(my-py)*0.35;x.clearRect(0,0,c.width,c.height);
 if(loaded<total){x.fillStyle='#889';x.font='14px system-ui';x.fillText('memuat '+loaded+'/'+total+'...',20,200);return}
 const A=ANIM[cur],d=D[A.src],n=d.f.length,s0=A.from==='intro'?d.intro:A.from,len=n-s0;
 let k;if(A.trigger){const tt=(now-trigT)/1000;k=tt<len/A.fps?Math.floor(tt*A.fps):-1}else{const dur=len/A.fps+A.gap,t=((now-t0)/1000)%dur;k=Math.floor(t*A.fps);if(k>=len)k=len-1}
 const playing=k>=0;if(!playing)k=0;const idx=s0+k;
 const img=IM[A.src][idx],sc=SC*d.sc,bx=px+76,by=py+142;
 x.save();x.fillStyle='rgba(30,40,30,.15)';x.beginPath();x.ellipse(bx,by+2,52,9,0,0,7);x.fill();
 x.shadowColor='rgba(0,0,0,.16)';x.shadowBlur=6;x.shadowOffsetY=3;
 x.drawImage(img,bx-d.pivx*sc,by-d.pivy*sc,img.naturalWidth*sc,img.naturalHeight*sc);x.restore();
 if(A.z){x.fillStyle='#6b5a44';const q=(now-t0)/1000;for(let i=0;i<3;i++){const p=(q*0.45+i*0.33)%1;x.globalAlpha=Math.min(1,p*5)*(1-p);x.font='bold '+(11+i*3)+'px system-ui';x.fillText('Z',bx+34+i*9+p*8,by-62-p*30)}x.globalAlpha=1}
 if(A.bubble&&playing&&k>=3){let g=1;if(k<8){const u=(k-3)/5;g=u<.7?u/.7*1.12:1.12-.12*((u-.7)/.3)}else if(k>=23)g=Math.max(0,1-(k-22)/5);
  if(g>0){x.font='700 14px system-ui';const tx='DINYO!',tw=x.measureText(tx).width,w=Math.round(tw+22),h=26,r=9;
   const tipx=bx+28,tipy=by-140,x0=tipx-5,y0=tipy-10-h;
   x.save();x.translate(tipx,tipy);x.scale(g,g);x.translate(-tipx,-tipy);
   x.lineJoin='round';x.lineCap='round';x.lineWidth=2;x.strokeStyle='#5b4030';x.fillStyle='#fffdf6';
   x.beginPath();x.moveTo(x0+r,y0);x.lineTo(x0+w-r,y0);x.arcTo(x0+w,y0,x0+w,y0+r,r);x.lineTo(x0+w,y0+h-r);x.arcTo(x0+w,y0+h,x0+w-r,y0+h,r);
   x.lineTo(x0+22,y0+h);x.lineTo(tipx,tipy);x.lineTo(x0+10,y0+h);x.lineTo(x0+r,y0+h);x.arcTo(x0,y0+h,x0,y0+h-r,r);x.lineTo(x0,y0+r);x.arcTo(x0,y0,x0+r,y0,r);x.closePath();
   x.fill();x.stroke();
   x.fillStyle='#5b4030';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,x0+w/2,y0+h/2+1);x.restore()}}
 drawPtr(x,ptr,mx,my);
}
requestAnimationFrame(frame);
