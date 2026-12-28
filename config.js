// config.war-mech.js — "Could We Actually Build a War Mech?"
// YouTube long form 1920x1080. Comic + blueprint + field-test screen + 5 real-time 3D shots.
// Cloned voice (Chatterbox), WhisperX timing. Run with APEX Vultra.

const VOICE_URL = 'https://files.catbox.moe/k65tha.aac';
async function prepareVoice() {   // log to STDERR: stdout feeds $GITHUB_ENV
    try {
        const fs = require('fs'), path = require('path');
        const { execFileSync } = require('child_process');
        const dir = path.join(__dirname, 'voices');
        const raw = path.join(dir, 'my-voice.aac'), wav = path.join(dir, 'my-voice.wav');
        if (fs.existsSync(wav) && fs.statSync(wav).size > 50000) return wav;
        fs.mkdirSync(dir, { recursive: true });
        const res = await fetch(VOICE_URL, { signal: AbortSignal.timeout(60000) });
        if (!res.ok) throw new Error('voice download HTTP ' + res.status);
        fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
        execFileSync('ffmpeg', ['-y', '-i', raw, '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70,loudnorm=I=-18:TP=-2', '-t', '20', '-ac', '1', '-ar', '24000', wav], { stdio: 'ignore' });
        console.error('[voice] prepared ' + wav);
        return wav;
    } catch (e) { console.error('[voice] using URL directly: ' + e.message); return VOICE_URL; }
}

const ENGINE3D = `var W=1080,H=1920,cvs=document.getElementById('c'),ctx=cvs.getContext('2d');
var V={add:function(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]},sub:function(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]},mul:function(a,s){return[a[0]*s,a[1]*s,a[2]*s]},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},cross:function(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},len:function(a){return Math.hypot(a[0],a[1],a[2])},norm:function(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:function(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}};
function rng(s){var a=s>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function lerp(a,b,t){return a+(b-a)*t}
function rgba(c,a){return 'rgba('+Math.round(clamp(c[0],0,255))+','+Math.round(clamp(c[1],0,255))+','+Math.round(clamp(c[2],0,255))+','+(a==null?1:clamp(a,0,1))+')'}
function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
var cam=null;
function setCam(pos,target,focal,cx,cy){var f=V.norm(V.sub(target,pos)),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f);cam={pos:pos,f:f,r:r,u:u,focal:focal,cx:cx,cy:cy}}
function proj(p){var d=V.sub(p,cam.pos),z=V.dot(d,cam.f);if(z<0.05)return null;return{x:cam.cx+cam.focal*V.dot(d,cam.r)/z,y:cam.cy-cam.focal*V.dot(d,cam.u)/z,z:z}}
// ---- geometry ----
function basis(a){var t=Math.abs(a[1])<0.9?[0,1,0]:[1,0,0];var e1=V.norm(V.cross(a,t));return[e1,V.cross(a,e1)]}
function boxF(c,s){var x=s[0]/2,y=s[1]/2,z=s[2]/2;function P(a,b,e){return[c[0]+a*x,c[1]+b*y,c[2]+e*z]}return[
 {v:[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],n:[0,0,1]},{v:[P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1)],n:[0,0,-1]},{v:[P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1)],n:[1,0,0]},
 {v:[P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1)],n:[-1,0,0]},{v:[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)],n:[0,1,0]},{v:[P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1)],n:[0,-1,0]}]}
function planeF(c,hu,hv,nu,nv){var F=[],n=V.norm(V.cross(hu,hv));for(var i=0;i<nu;i++)for(var j=0;j<nv;j++){(function(i,j){function P(a,b){return V.add(c,V.add(V.mul(hu,-1+2*(i+a)/nu),V.mul(hv,-1+2*(j+b)/nv)))}F.push({v:[P(0,0),P(1,0),P(1,1),P(0,1)],n:n})})(i,j)}return F}
function cylF(p0,p1,r,seg){seg=seg||16;var a=V.norm(V.sub(p1,p0)),bs=basis(a),e1=bs[0],e2=bs[1];function R(k,p){var t=2*Math.PI*k/seg;return V.add(p,V.add(V.mul(e1,r*Math.cos(t)),V.mul(e2,r*Math.sin(t))))}var F=[];
 for(var k=0;k<seg;k++){var t=2*Math.PI*(k+.5)/seg;F.push({v:[R(k,p0),R(k+1,p0),R(k+1,p1),R(k,p1)],n:V.add(V.mul(e1,Math.cos(t)),V.mul(e2,Math.sin(t)))})}
 var c1=[],c0=[];for(var k=0;k<seg;k++){c1.push(R(k,p1));c0.push(R(seg-k,p0))}F.push({v:c1,n:a});F.push({v:c0,n:V.mul(a,-1)});return F}
function coneF(b,tip,r,seg){seg=seg||16;var a=V.norm(V.sub(tip,b)),bs=basis(a),e1=bs[0],e2=bs[1];function R(k){var t=2*Math.PI*k/seg;return V.add(b,V.add(V.mul(e1,r*Math.cos(t)),V.mul(e2,r*Math.sin(t))))}var F=[];
 for(var k=0;k<seg;k++){var t=2*Math.PI*(k+.5)/seg;F.push({v:[R(k),R(k+1),tip],n:V.norm(V.add(V.add(V.mul(e1,Math.cos(t)),V.mul(e2,Math.sin(t))),V.mul(a,0.4)))})}
 var c0=[];for(var k=0;k<seg;k++)c0.push(R(seg-k));F.push({v:c0,n:V.mul(a,-1)});return F}
// ---- draw list (painter) ----
var items=[];
function mesh(F,o){for(var i=0;i<F.length;i++){var fc=F[i],pts=[],ok=true,cz=0,cen=[0,0,0];
  for(var j=0;j<fc.v.length;j++){var q=proj(fc.v[j]);if(!q){ok=false;break}pts.push(q);cz+=q.z;cen=V.add(cen,fc.v[j])}
  if(!ok)continue;cen=V.mul(cen,1/fc.v.length);var n=fc.n,tc=V.norm(V.sub(cam.pos,cen));
  if(n&&V.dot(n,tc)<=0){if(o.dbl)n=V.mul(n,-1);else if(o.closed)continue}
  var col=o.base;
  if(!o.emissive){var L=V.norm(V.sub(o.light,cen)),df=n?Math.max(0,V.dot(n,L)):0.6,amb=o.amb==null?0.1:o.amb,k=amb+(1-amb)*df*(o.int||1);col=[o.base[0]*k,o.base[1]*k,o.base[2]*k];
   if(o.spec&&n){var Hh=V.norm(V.add(L,tc)),s=Math.pow(Math.max(0,V.dot(n,Hh)),o.shin||50)*o.spec;col=[col[0]+255*s,col[1]+250*s,col[2]+235*s]}}
  var fill=rgba(col,o.alpha==null?1:o.alpha);
  items.push({k:'p',pts:pts,depth:cz/pts.length-(o.bias||0),fill:fill,stroke:o.edge||fill,sw:o.edgeW||0.8})}}
function line(a,b,col,w,o){o=o||{};var A=proj(a),B=proj(b);if(!A||!B)return;items.push({k:'l',A:A,B:B,depth:(A.z+B.z)/2-(o.bias||0),col:col,w:w,add:o.add})}
function disk(c3,r3,fn,bias){var q=proj(c3);if(!q)return;items.push({k:'d',x:q.x,y:q.y,r:cam.focal*r3/q.z,depth:q.z-(bias||0),fn:fn})}
function flush(){items.sort(function(a,b){return b.depth-a.depth});
 for(var i=0;i<items.length;i++){var it=items[i];
  if(it.k==='p'){ctx.beginPath();ctx.moveTo(it.pts[0].x,it.pts[0].y);for(var j=1;j<it.pts.length;j++)ctx.lineTo(it.pts[j].x,it.pts[j].y);ctx.closePath();ctx.fillStyle=it.fill;ctx.fill();ctx.strokeStyle=it.stroke;ctx.lineWidth=it.sw;ctx.lineJoin='round';ctx.stroke()}
  else if(it.k==='l'){ctx.save();if(it.add)ctx.globalCompositeOperation='lighter';ctx.strokeStyle=it.col;ctx.lineWidth=it.w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(it.A.x,it.A.y);ctx.lineTo(it.B.x,it.B.y);ctx.stroke();ctx.restore()}
  else{ctx.save();it.fn(ctx,it.x,it.y,it.r);ctx.restore()}}
 items.length=0}
// ---- stars, nebula, post ----
function mkStars(seed,n){var r=rng(seed),a=[];for(var i=0;i<n;i++){var x=r()*2-1,y=r()*2-1,z=r()*2-1,l=Math.hypot(x,y,z);if(l>1||l<.1){i--;continue}x/=l;y/=l;z/=l;var m=Math.pow(r(),3.2),tp=r(),col=tp<.15?[170,200,255]:tp<.6?[255,255,255]:tp<.85?[255,240,200]:[255,200,150];a.push({d:[x,y,z],b:.25+.75*m,c:col,s:.6+1.9*m,ph:r()*6.28})}return a}
function drawStars(st,t){for(var i=0;i<st.length;i++){var s=st[i],p=proj(V.add(cam.pos,V.mul(s.d,800)));if(!p||p.x<-5||p.x>W+5||p.y<-5||p.y>H+5)continue;var tw=0.82+0.18*Math.sin(t*1.7+s.ph);ctx.fillStyle=rgba(s.c,s.b*tw);ctx.beginPath();ctx.arc(p.x,p.y,s.s,0,6.283);ctx.fill();if(s.s>2.1){ctx.fillStyle=rgba(s.c,s.b*0.18);ctx.beginPath();ctx.arc(p.x,p.y,s.s*3.2,0,6.283);ctx.fill()}}}
function nebula(seed,t,amt){var r=rng(seed);ctx.save();ctx.globalCompositeOperation='lighter';for(var i=0;i<5;i++){var x=r()*W,y=r()*H,rad=300+r()*500,hue=r()<.5?[40,60,140]:[90,40,120],g=ctx.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,rgba(hue,.10*(amt==null?1:amt)));g.addColorStop(1,rgba(hue,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}ctx.restore()}
var grainC=null;
function grainInit(){grainC=document.createElement('canvas');grainC.width=grainC.height=256;var g=grainC.getContext('2d'),im=g.createImageData(256,256),r=rng(99);for(var i=0;i<im.data.length;i+=4){var v=r()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}g.putImageData(im,0,0)}
function post(t,vig){var g=ctx.createRadialGradient(540,960,480,540,960,1150);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(vig==null?.6:vig)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(!grainC)grainInit();ctx.save();ctx.globalAlpha=.06;ctx.globalCompositeOperation='overlay';var ox=Math.floor(t*24*37)%256,oy=Math.floor(t*24*91)%256;for(var x=-256;x<W;x+=256)for(var y=-256;y<H;y+=256)ctx.drawImage(grainC,x+ox,y+oy);ctx.restore()}
// ---- HUD ----
function txt(s,x,y,sz,col,al,a,font){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font=(font||'bold')+' '+sz+'px "Courier New",monospace';ctx.fillStyle=col||'#dff0ff';ctx.textAlign=al||'center';ctx.fillText(s,x,y);ctx.restore()}
function big(s,x,y,sz,col,a){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.font='900 '+sz+'px Impact,"Arial Black",sans-serif';ctx.textAlign='center';ctx.shadowColor=col;ctx.shadowBlur=30;ctx.fillStyle='#fff';ctx.fillText(s,x,y);ctx.shadowBlur=0;ctx.lineWidth=3;ctx.strokeStyle=col;ctx.strokeText(s,x,y);ctx.restore()}
function hl(x0,y0,x1,y1,col,w,a,dash){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.strokeStyle=col;ctx.lineWidth=w||2;if(dash)ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.restore()}
function callout(ax,ay,tx,ty,title,sub,a,col){col=col||'#9fe0ff';a=clamp(a,0,1);if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,7,0,6.283);ctx.stroke();
 ctx.font='bold 34px "Courier New",monospace';var w=Math.max(ctx.measureText(title).width,sub?ctx.measureText(sub).width*0.9:0),dir=tx<ax?-1:1;if(dir>0&&tx+w+16>1030)tx=1030-w-16;if(dir<0&&tx-w-16<50)tx=50+w+16;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(tx,ty);ctx.strokeStyle=col;ctx.stroke();hl(tx,ty,tx+dir*(w+10),ty,col,2,1);
 ctx.fillStyle='#fff';ctx.textAlign=dir<0?'right':'left';ctx.fillText(title,tx+dir*4,ty-10);if(sub){ctx.font='bold 22px "Courier New",monospace';ctx.fillStyle=col;ctx.fillText(sub,tx+dir*4,ty+26)}ctx.restore()}
function tagbox(s,x,y,sz,col,a){ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.font='bold '+sz+'px "Courier New",monospace';var w=ctx.measureText(s).width+36,h=sz+24;ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.strokeRect(x-w/2,y-h/2,w,h);ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(s,x,y+sz*0.34);ctx.restore()}
function glow(x,y,r,col,a){var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(0.35,rgba(col,a*0.35));g.addColorStop(1,rgba(col,0));ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
// ---- timeline / word sync ----
var rev={};
function trig(word,t){for(var i=0;i<LABELS.length;i++){var l=LABELS[i];if(rev[l.id]!==undefined)continue;if((l.w&&l.w===word)||(l.t!==undefined&&t>l.t))rev[l.id]=t}}
function age(id,t){return rev[id]===undefined?-1:t-rev[id]}
function vis(id,t,hold){var a=age(id,t);if(a<0)return 0;return clamp(a/.5,0,1)*(hold?clamp(1-(a-hold)/.8,0,1):1)}
function fade(id,t,d){var a=age(id,t);return a<0?0:clamp(a/(d||0.5),0,1)}
var baseT=0,baseAt=performance.now(),lastEv=-1,dtSum=0,evN=0;
function frame(t){ctx.save();render(t);ctx.restore()}
window.addEventListener('apexframe',function(e){var d=e.detail||{},w=(d.word||'').toLowerCase().replace(/[^a-z0-9]/g,''),t=+d.t||0;if(lastEv>=0){dtSum+=Math.abs(t-lastEv);evN++}lastEv=t;baseT=t;baseAt=performance.now();trig(w,t);frame(t)});
function loop(){var frequent=evN>6&&dtSum/evN<0.12;if(!frequent){var t=baseT+Math.min(0.6,(performance.now()-baseAt)/1000);trig('',t);frame(t)}requestAnimationFrame(loop)}
function boot(){if(typeof init==='function')init();frame(0);document.body.setAttribute('data-ready','1');requestAnimationFrame(loop)}
`;

// ── shared drawing kit (runs inside the page, canvas 1920 x 1080) ──
const KIT = `
var L=[400,700,300],INK='#231b12',PAPER='#efe6d3',RED='#b5402c',TEAL='#2c6b5a',AM='#ffd23f',BP='#dff0ff';
function m(F,c,o){o=o||{};mesh(F,{base:c,light:L,amb:o.amb==null?.32:o.amb,spec:.3,shin:14,closed:o.closed!==false,dbl:o.dbl,edge:o.edge,edgeW:o.edgeW})}
function A(id,t){return sm(fade(id,t,.45))}
function sky(a,b){var g=ctx.createLinearGradient(0,0,0,1080);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,1920,1080)}
function floor(c,e){var F=[];for(var i=-8;i<8;i++)for(var j=-8;j<8;j++){var x=i*4,z=j*4;F.push({v:[[x,0,z],[x,0,z+4],[x+4,0,z+4],[x+4,0,z]]})}m(F,c,{closed:false,dbl:true,edge:e,edgeW:1});flush()}
function mech(x,y,z,s,walk,col){col=col||[108,122,88];var w=Math.sin(walk),P=function(a,b,c){return[x+a*s,y+b*s,z+c*s]};
 [-1,1].forEach(function(d){var f=w*d*.8,up=Math.max(0,Math.cos(walk)*d)*.4;
  m(cylF(P(d*.8,4,0),P(d*.95,2.2,f*.4+.5),.3*s,10),[70,76,80]);m(cylF(P(d*.95,2.2,f*.4+.5),P(d,.35+up,f),.26*s,10),col);m(boxF(P(d,.18+up,f+.2),[1*s,.36*s,1.6*s]),[55,60,62])});
 m(boxF(P(0,4.3,0),[2.2*s,.7*s,1.2*s]),[70,76,80]);m(boxF(P(0,5.7,0),[2.8*s,2*s,1.8*s]),col);m(boxF(P(0,6,.95),[1.2*s,.6*s,.2*s]),[255,190,60]);m(boxF(P(0,7.1,.1),[1*s,.8*s,1*s]),col);
 [-1,1].forEach(function(d){m(cylF(P(d*1.75,6.4,0),P(d*2,4.6,-w*d*.5),.28*s,10),col);m(boxF(P(d*2,4.3,-w*d*.5),[.6*s,.7*s,.7*s]),[55,60,62])})}
function man(x,y,z,s,walk){mech(x,y,z,s*.24,walk,[196,150,116])}
function tank(x,z){m(boxF([x,.55,z],[5.4,1,3]),[96,104,70]);[-1,1].forEach(function(d){m(boxF([x,.35,z+d*1.55],[5.8,.7,.6]),[45,45,45])});m(boxF([x-.3,1.45,z],[2.4,.8,2]),[110,118,80]);m(cylF([x+.8,1.5,z],[x+4.4,1.6,z],.18,10),[60,62,50])}
function cam3(t,r,h,ty,a0,sp){var a=a0+t*sp;setCam([Math.sin(a)*r,h,Math.cos(a)*r],[0,ty,0],1400,960,560)}
function W_(s,x,y,sz,col,al,a,f){ctx.save();ctx.globalAlpha=a==null?1:clamp(a,0,1);ctx.fillStyle=col;ctx.textAlign=al||'center';ctx.font=(f||'900 ')+sz+'px Impact,"Arial Black",sans-serif';ctx.fillText(s,x,y);ctx.restore()}
function box(x,y,w,h,fill,st,lw){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=st;ctx.lineWidth=lw||6;ctx.strokeRect(x,y,w,h)}
function line2(x1,y1,x2,y2,col,w,p){p=p==null?1:p;if(p<=0)return;hl(x1,y1,lerp(x1,x2,p),lerp(y1,y2,p),col,w)}
// comic: paper, halftone, popping panels, speed lines
function paper(){ctx.fillStyle=PAPER;ctx.fillRect(0,0,1920,1080);ctx.fillStyle='rgba(35,27,18,.09)';for(var i=0;i<1920;i+=26)for(var j=0;j<1080;j+=26){ctx.beginPath();ctx.arc(i,j,1+3*(i+j)/3000,0,6.3);ctx.fill()}}
function panel(i,p,title,draw,t){if(p<=0)return;var x=60+i*610,y=190,w=580,h=700,s=.7+.3*p+.06*Math.sin(p*3.14);ctx.save();ctx.globalAlpha=p;ctx.translate(x+290,y+350);ctx.rotate((i-1)*.018);ctx.scale(s,s);ctx.translate(-290,-350);
 box(12,14,w,h,'rgba(20,16,10,.35)','rgba(0,0,0,0)',1);box(0,0,w,h,'#fffaf0',INK,8);box(0,0,w,86,[RED,TEAL,'#2d5fb5'][i],INK,8);W_(title,290,62,title.length>18?36:46,'#fff');draw(t);ctx.restore()}
function fig(x,y,s,c,wave){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle=INK;ctx.lineWidth=7;ctx.lineCap='round';ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,-190,36,0,6.3);ctx.fill();ctx.stroke();box(-34,-150,68,90,c,INK,7);
 line2(-18,-60,-34,0,INK,14);line2(18,-60,34,0,INK,14);line2(-34,-135,-70,-80,INK,12);line2(34,-135,72,wave?-200+wave*14:-80,INK,12);ctx.restore()}
function sfx(s,x,y,sz,a,rot){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(2-a,2-a);ctx.globalAlpha=a;ctx.font='italic 900 '+sz+'px Impact,sans-serif';ctx.textAlign='center';ctx.lineWidth=14;ctx.strokeStyle=INK;ctx.strokeText(s,0,0);ctx.fillStyle=AM;ctx.fillText(s,0,0);ctx.restore()}
// blueprint
function bp(){ctx.fillStyle='#0f3d7a';ctx.fillRect(0,0,1920,1080);for(var x=0;x<=1920;x+=60)hl(x,0,x,1080,'rgba(255,255,255,'+(x%300?.08:.18)+')',1);for(var y=0;y<=1080;y+=60)hl(0,y,1920,y,'rgba(255,255,255,'+(y%300?.08:.18)+')',1)}
function rect2(x,y,w,h,p,col){line2(x,y,x+w,y,col||BP,5,clamp(p*4,0,1));line2(x+w,y,x+w,y+h,col||BP,5,clamp(p*4-1,0,1));line2(x+w,y+h,x,y+h,col||BP,5,clamp(p*4-2,0,1));line2(x,y+h,x,y,col||BP,5,clamp(p*4-3,0,1))}
function bpMech(x,y,k,p){ctx.save();ctx.translate(x,y);ctx.scale(k,k);rect2(-40,-440,80,60,p);rect2(-100,-370,200,150,p);rect2(-70,-210,140,45,p);[-1,1].forEach(function(d){rect2(d*125-22,-365,44,180,p);rect2(d*60-25,-165,50,140,p);rect2(d*60-45,-25,90,28,p)});ctx.restore()}
function note(s,x,y,a,col,sz){W_(s,x,y,sz||44,col||BP,'center',a,'bold ')}
// field-test screen (thermal style)
function therm(t){sky('#12002b','#3a0a4a');for(var y=0;y<1080;y+=6)hl(0,y,1920,y,'rgba(0,0,0,.25)',2);ctx.strokeStyle='rgba(127,255,200,.5)';ctx.lineWidth=3;ctx.strokeRect(60,60,1800,960);hl(960,80,960,130,'#7fffc8',3);hl(80,540,130,540,'#7fffc8',3);hl(1790,540,1840,540,'#7fffc8',3)}
function beats(t){var c=null;for(var i=0;i<LABELS.length;i++){var l=LABELS[i];if(rev[l.id]!==undefined&&(!c||rev[l.id]>rev[c.id]))c=l}if(!c)return;var a=age(c.id,t),p=clamp(a/.22,0,1),s=1+(1-p)*.7;ctx.save();ctx.translate(960,985);ctx.scale(s,s);tagbox(c.s,0,0,52,AM,p);ctx.restore()}
function render(t){ctx.save();SCENE(t);ctx.restore();if(THREED)post(t,.55);box(40,36,ctx.measureText('').width+780,70,'rgba(10,12,20,.88)',AM,3);W_(TITLE,70,84,38,'#fff','left');beats(t)}
`;

const SHOT = {
// ── 3D (5 shots) ──
d_hook:`sky('#141c33','#d0744a');cam3(t,30-Math.min(t,12)*.7,7,4.5,-.5,.07);floor([96,84,70],'rgba(255,255,255,.12)');mech(0,0,0,1.25,t*2.2);man(5,0,2,1,0);tank(-9,-2);flush();var a=fade('b3',t,.5);if(a>0){var q=proj([5,2,2]);if(q)callout(q.x,q.y,1500,330,'YOU','1.8 m',a)}var b=fade('b2',t,.5);if(b>0){var r=proj([0,9.5,0]);if(r)callout(r.x,r.y,420,260,'THE MECH','9 m tall',b)}`,
d_scale:`sky('#06101f','#1b3a55');cam3(t,27,8,4,.5,.06);floor([40,56,72],'rgba(127,233,255,.25)');var k=sm((t-6)/8);man(-7,0,0,1,0);mech(2,0,0,lerp(.24,1.2,k),0,[190,150,115]);flush();var h=(1+4*k);txt('HEIGHT x'+h.toFixed(1),1470,330,56,'#7fe9ff','left',1);txt('STRENGTH x'+(h*h).toFixed(0),1470,420,56,'#ffd23f','left',A('b2',t));txt('WEIGHT x'+(h*h*h).toFixed(0),1470,510,56,'#ff6a5a','left',A('b3',t));`,
d_ground:`sky('#2a1c14','#7a5a3c');var k=sm((t-4)/7);cam3(t,19,5.5,2.5,.9,.03);floor([104,76,48],'rgba(0,0,0,.2)');mech(0,-1.6*k,0,1,1.2);m(boxF([0,.03,0],[6,.05,5]),[84,60,38]);for(var i=0;i<14;i++){var r=rng(i+3),a=(t*1.4+r())%1;if(k>.1&&k<1)m(boxF([-3+r()*6,a*2*(1-a)*4,-2+r()*4],[.25,.25,.25]),[120,88,56])}flush();tagbox('GROUND PRESSURE: '+Math.round(lerp(30,160,k))+' kPa',960,220,48,'#ffd23f',A('b1',t));`,
d_battle:`sky('#1a2230','#6b6f78');cam3(t,32,6,3.5,.15,.05);floor([78,82,62],'rgba(0,0,0,.2)');mech(-6,0,0,1,0,[108,122,88]);tank(8,2);flush();var p=A('b2',t);if(p>0){var a=proj([8,1.6,2]),b=proj([-6,5.5,0]);if(a&&b){line2(a.x,a.y,b.x,b.y,'#ff4a3d',5,p);if((t%2)<.25)glow(b.x,b.y,160,[255,190,90],.9)}}tagbox('TALL = EASY TO SEE, EASY TO HIT',960,220,48,'#ff6a5a',A('b3',t));`,
d_exo:`sky('#0b1a22','#2f6a6a');cam3(t,9,2.6,1.3,0,.45);floor([48,64,70],'rgba(127,233,255,.25)');man(0,0,0,1.15,t*3);var k=A('b1',t);if(k>0){[-1,1].forEach(function(d){m(cylF([d*.42,1.3*k,-.25],[d*.42,0,0],.07,8),[255,180,50])});m(boxF([0,1.6,-.4],[.7,.8*k,.3]),[255,180,50]);m(boxF([1.1,.3*k,.8],[.6,.6,.6]),[150,110,70])}flush();tagbox('A SUIT YOU WEAR, NOT A TOWER YOU DRIVE',960,200,44,'#7fe9ff',A('b2',t));`,
// ── comic ──
c_dream:`paper();panel(0,A('b1',t),'THE MOVIES',function(){ctx.save();ctx.translate(290,640);ctx.scale(1.05,1.05);bpFill();ctx.restore();sfx('STOMP!',290,190,90,A('b1',t),-.12)},t);panel(1,A('b2',t),'THE PILOT',function(){box(130,200,320,360,'#9fd8ff',INK,8);fig(290,520,1.15,'#d98b00',Math.sin(t*6));sfx('I AM UNSTOPPABLE',290,640,48,1,0)},t);panel(2,A('b3',t),'THE REALITY',function(){ctx.save();ctx.translate(290,560);ctx.rotate(Math.min(1.45,Math.max(0,age('b3',t)-.5)*1.2));bpFill();ctx.restore();sfx('CRASH!',330,210,100,A('b3',t),.14)},t);`,
c_fall:`paper();panel(0,A('b1',t),'ONE BAD STEP',function(){ctx.save();ctx.translate(200,620);ctx.rotate(.4+.05*Math.sin(t*4));bpFill();ctx.restore();sfx('WOBBLE',370,190,70,1,.1)},t);panel(1,A('b2',t),'THE DROP',function(){var k=(t%2)/2;fig(290,200+k*k*420,1,'#2d5fb5',1);for(var i=0;i<5;i++)line2(180+i*55,120,180+i*55,180+k*200,INK,5);sfx('58 km/h',290,660,80,1,0)},t);panel(2,A('b3',t),'THE PILOT',function(){fig(290,560,1.5,'#d98b00',0);for(var i=0;i<6;i++){var a=t*2+i*1.05;sfx('*',290+Math.cos(a)*130,260+Math.sin(a)*40,70,1,0)}sfx('OW.',290,660,90,1,-.1)},t);`,
c_power:`paper();panel(0,A('b1',t),'PETROL',function(){box(170,250,240,330,RED,INK,8);W_('FUEL',290,440,80,'#fff');sfx('LOTS',290,660,80,1,0)},t);panel(1,A('b2',t),'BATTERY',function(){box(200,280,180,300,'#fff',INK,8);box(250,250,80,30,INK,INK);var k=.9-((t%5)/5)*.85;box(215,565-270*k,150,270*k,k<.3?RED:TEAL,INK,4);sfx(k<.3?'BEEP BEEP':'CHARGING?',290,660,70,1,0)},t);panel(2,A('b3',t),'THE CABLE',function(){fig(400,560,1.2,'#d98b00',0);ctx.strokeStyle=INK;ctx.lineWidth=16;ctx.beginPath();ctx.moveTo(0,360+30*Math.sin(t*3));ctx.bezierCurveTo(150,700,230,200,370,430);ctx.stroke();sfx('PLUGGED IN',290,660,64,1,0)},t);`,
c_verdict:`paper();panel(0,A('b1',t),'GIANT MECH',function(){ctx.save();ctx.translate(290,620);bpFill();ctx.restore();sfx('NO',290,420,230,A('b1',t),-.2)},t);panel(1,A('b2',t),'WORK SUIT',function(){fig(290,520,1.7,'#d98b00',Math.sin(t*5));sfx('YES!',290,660,110,A('b2',t),.1)},t);panel(2,A('b3',t),'ARMOURED SUIT',function(){fig(290,520,1.7,'#5a6b7a',0);sfx('NOT YET',290,660,100,A('b3',t),-.08)},t);`,
// ── blueprint ──
b_plan:`bp();bpMech(560,900,1.6,clamp(t/5,0,1));bpMech(1100,900,.32,clamp((t-2)/3,0,1));note('YOU',1100,735,1,AM);line2(200,900,200,190,AM,4,A('b1',t));note('9 m',290,520,A('b1',t),AM,60);note('LEGS',1500,300,A('b2',t),BP,70);note('POWER',1500,470,A('b3',t),BP,70);note('A BRAIN THAT BALANCES',1500,640,A('b4',t),BP,46);`,
b_legs:`bp();var p=A('b1',t);rect2(330,420,120,420,p);note('BONE OF A HUMAN',390,900,p);var q=A('b2',t);rect2(800,240,240,600,q);note('5x BIGGER LEG',920,900,q);var r=A('b3',t);if(r>0){box(770,240-150*r,300,120*r,'rgba(255,90,70,.6)','#ff6a5a');note('125x THE WEIGHT',1290,185,r,AM)}note('AREA  x25',1500,420,A('b2',t),BP,70);note('LOAD  x125',1500,540,A('b3',t),AM,70);note('STRESS  x5',1500,700,A('b4',t),'#ff8a7a',90);`,
b_balance:`bp();var s=Math.sin(t*1.6)*.18*(1+A('b2',t));ctx.save();ctx.translate(960,860);ctx.rotate(s);line2(0,0,0,-520,BP,10);ctx.strokeStyle=AM;ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,-580,60,0,6.3);ctx.stroke();ctx.restore();rect2(860,860,200,30,1);note('A BROOM ON YOUR PALM',420,360,A('b1',t),BP,48);note('SENSORS',1500,330,A('b3',t),AM,64);note('COMPUTER',1500,480,A('b3',t),AM,64);note('MUSCLES',1500,630,A('b3',t),AM,64);note('HUNDREDS OF CORRECTIONS',1500,760,A('b4',t),BP,36);`,
// ── field-test screen ──
f_test:`therm(t);var rows=[['b1','SEEN FROM FAR AWAY','FAIL'],['b2','SOFT GROUND','FAIL'],['b3','HIT IN ONE LEG','FAIL'],['b4','CARRYING SUPPLIES','PROMISING']];txt('FIELD TEST // MECH-01',960,200,60,'#7fffc8','center',1);rows.forEach(function(r,i){var a=A(r[0],t),y=340+i*140;if(a<=0)return;txt(r[1],180,y,52,'#fff','left',a);var c=r[2]==='FAIL'?'#ff5a4a':'#7fffc8';ctx.save();ctx.translate(1520,y-18);ctx.scale(2-a,2-a);tagbox(r[2],0,0,52,c,a);ctx.restore();line2(180,y+40,1740,y+40,'rgba(127,255,200,.4)',2,a)});`
};
// small flat mech used inside comic panels
const FLAT = `function bpFill(){var c='#6c7a58';box(-35,-420,70,60,c,INK,6);box(-95,-358,190,150,c,INK,6);box(-22,-315,44,26,AM,INK,4);box(-65,-208,130,42,'#555',INK,6);[-1,1].forEach(function(d){box(d*120-20,-350,40,170,c,INK,6);box(d*55-22,-166,44,145,c,INK,6);box(d*55-42,-22,84,26,'#444',INK,6)})}`;

// narration + cues: [spoken word, on-screen text]
const SCENES = [
['d_hook','CAN WE BUILD A WAR MECH?',"Could you climb inside a giant robot suit and walk into battle? Nine metres of steel, taller than a house, with you as the brain. So let's build it, starting with your own two legs. Fair warning: almost everything out there wants to knock it over, and the first enemy is the ground.",[['giant','CLIMB INSIDE'],['nine','9 METRES'],['your','START WITH YOU'],['ground','ENEMY No.1: THE GROUND']]],
['c_dream','THE DREAM vs REALITY',"In the movies, the mech stomps through smoke, shrugs off missiles and never trips. The pilot moves an arm, and a steel arm the size of a bus moves with it. It looks unstoppable. But movies have one huge advantage over engineers. Their gravity is optional.",[['movies','HOLLYWOOD MECH'],['pilot','YOU ARE THE BRAIN'],['gravity','GRAVITY IS NOT OPTIONAL']]],
['b_plan','BUILD SHEET',"Here is the build sheet. We want a suit about nine metres tall, five times your height. It needs three things. Legs that can carry it. Power that can last. And a brain that can keep it upright. Fail any one of these, and you have built a very expensive statue.",[['nine','HEIGHT: 9 m'],['legs','PROBLEM 1: LEGS'],['power','PROBLEM 2: POWER'],['brain','PROBLEM 3: BALANCE']]],
['d_scale','PROBLEM 1 · THE SIZE TRAP',"So make yourself five times taller. Easy, right? Here is the trap. Your strength depends on the thickness of your muscles and bones, an area. That grows twenty five times. But your weight depends on volume, and that grows a hundred and twenty five times. An eighty kilogram person becomes ten tonnes.",[['taller','FIVE TIMES TALLER'],['strength','STRENGTH x25'],['volume','WEIGHT x125'],['tonnes','80 kg BECOMES 10 t']]],
['b_legs','THE SQUARE-CUBE LAW',"Think of your legs as table legs. Make the table five times bigger in every direction. The legs get twenty five times thicker in area, but the table on top gets a hundred and twenty five times heavier. Every square centimetre now carries five times the load. Engineers call it the square cube law. Giants hate it.",[['table','TABLE LEGS'],['area','AREA x25'],['heavier','LOAD x125'],['law','SQUARE-CUBE LAW']]],
['d_ground','THE GROUND FIGHTS BACK',"Now put ten tonnes on one foot, because walking means standing on one foot. The pressure is around a hundred and sixty kilopascals. That is higher than under the tracks of a heavy battle tank. It is the difference between a snowshoe and a stiletto heel. On soft mud, your war machine does not march. It sinks.",[['pressure','WATCH THE PRESSURE'],['tank','MORE THAN A TANK'],['stiletto','STILETTO vs SNOWSHOE'],['sinks','IT SINKS']]],
['b_balance','PROBLEM 2 · BALANCE',"Say the ground is solid. Now, stay standing. Walking is really falling forward and catching yourself, again and again. Balancing a tall machine is like balancing a broom on your palm. You need sensors, fast computers and powerful joints, all making tiny corrections many times every second.",[['falling','WALKING = FALLING'],['broom','THE BROOM TRICK'],['sensors','SENSE, THINK, MOVE'],['corrections','NEVER STOP CORRECTING']]],
['c_fall','WHEN IT FALLS',"And if you miss one correction? A nine metre machine topples like a tree. The top can hit the ground at nearly sixty kilometres an hour. You are sitting up there. So the cockpit needs harnesses and crumple zones, like a racing car. One banana peel could be your worst enemy.",[['topples','TIMBER!'],['sixty','ABOUT 58 km/h'],['harnesses','PROTECT THE PILOT']]],
['c_power','PROBLEM 3 · POWER',"Next, power. Kilogram for kilogram, petrol stores dozens of times more energy than today's lithium batteries. A battery mech is like a phone on one percent, except the phone weighs ten tonnes. A fuel engine helps, but it is loud, hot and hungry. Or you drag a power cable. In a war. Please do not drag a cable.",[['petrol','FUEL: ENERGY DENSE'],['battery','BATTERY: HEAVY'],['cable','DO NOT DO THIS']]],
['d_battle','INTO BATTLE',"But say you solve all three. You built it. Now the real question. Does it survive a battle? A tank hugs the ground. Your mech stands about four times taller, waving its arms. Armour adds weight, and weight crushes legs. And one good hit to a knee ends the whole show.",[['battle','COMBAT TEST'],['tank','LOW AND FLAT WINS'],['taller','FOUR TIMES TALLER'],['knee','AIM FOR THE KNEE']]],
['f_test','THE FIELD TEST',"Let's run the field test. Hiding? You can be seen from far away. Fail. Mud and swamp? Fail. Losing one leg? A tank with a broken track can still shoot back, but a mech just falls over. Fail. Lifting supplies where wheels cannot go? Now that is promising, if you make it much, much smaller.",[['hiding','STEALTH'],['mud','TERRAIN'],['leg','DAMAGE'],['supplies','LOGISTICS']]],
['d_exo','THE VERSION THAT WORKS',"So shrink it. Not a tower you drive, but a skeleton you wear. Powered exoskeletons that help people lift and carry are real. You keep your own balance, the best computer ever tested, and the frame takes some of the load. Full armoured war suits are harder. An American special forces project tried, and no complete suit reached the field.",[['skeleton','THE EXOSKELETON'],['balance','YOU DO THE BALANCING'],['armoured','ARMOUR IS HARDER']]],
['c_verdict','VERDICT',"So, could you build the good mech suit? A giant one, maybe as a spectacle. As a weapon, a bad idea. A wearable work suit, yes. An armoured battle suit, not yet. The hero of the future probably will not be nine metres tall. It will be a tired soldier whose backpack suddenly feels light. Next time: could a lightsaber ever work? Subscribe.",[['giant','GIANT MECH: NO'],['wearable','WORK SUIT: YES'],['armoured','BATTLE SUIT: NOT YET'],['lightsaber','NEXT: LIGHTSABERS']]]
];
const norm = w => w.toLowerCase().replace(/[^a-z0-9]/g, '');
// patch your portrait engine to 1920 x 1080
const ENGINE_WIDE = ENGINE3D.replace('var W=1080,H=1920', 'var W=1920,H=1080')
    .replace('createRadialGradient(540,960,480,540,960,1150)', 'createRadialGradient(960,540,480,960,540,1150)')
    .replace('tx+w+16>1030)tx=1030-w-16', 'tx+w+16>1870)tx=1870-w-16');

function shot(key, title, text, cues) {
    const words = text.split(/\s+/).map(norm);
    const labels = cues.map(([w, s], i) => {
        const at = words.indexOf(w);
        if (at < 0) console.error('[cue missing] ' + key + ': ' + w);
        return { id: 'b' + (i + 1), w, s, t: Math.max(at, 0) / 1.9 + 4 };
    });
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:1920px;height:1080px;overflow:hidden;background:#000}canvas{display:block;width:1920px;height:1080px}</style></head><body><canvas id="c" width="1920" height="1080"></canvas>
<script>${ENGINE_WIDE}
var TITLE=${JSON.stringify(title)},THREED=${key[0] === 'd'},LABELS=${JSON.stringify(labels)};
${KIT}
${FLAT}
function SCENE(t){${SHOT[key]}}
boot();
</script></body></html>`;
}

module.exports = async () => {
    const voiceSample = await prepareVoice();
    return {
        output: { title: 'could-we-build-a-war-mech', format: 'landscape', width: 1920, height: 1080, fps: 30, crf: 22, preset: 'medium' },
        defaults: {
            ttsEngine: 'chatterbox', voice: 'bm_george', transition: 'fade', transitionDuration: 0.3,
            chatterbox: { voiceSample, exaggeration: 0.55, cfgWeight: 0.35, temperature: 0.8 }
        },
        scenes: SCENES.map(([key, title, text, cues], i) => ({
            transition: ['fade', 'wipe-left', 'fade', 'wipe-up'][i % 4],
            tts: { text, engine: 'chatterbox', voiceSample, exaggeration: i === 0 ? 0.75 : 0.55, cfgWeight: 0.33, pauseAfter: 0.3 },
            captions: false,
            lyricsTiming: 'whisperx',
            layers: [{ type: 'background', color: '#000' }, {
                type: 'html-record', html: shot(key, title, text, cues), audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
                viewport: { width: 1920, height: 1080 }, x: 0, y: 0, width: 1920, height: 1080, fit: 'cover'
            }]
        }))
    };
};
