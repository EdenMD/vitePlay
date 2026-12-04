// config.superintelligence.js
// "What Is Superintelligence? (and why determination isn't it)" — APEX Video Engine config
// 15 scenes, every one a 3D set piece with low-poly trees, people and simulated physics (CPU-only canvas 3D, no WebGL), word-synced via apexframe.

const scene = (bg, tts, layer, transition = 'fade') => ({
    transition, tts: { text: tts, pauseAfter: .25 }, captions: false,
    layers: [{ type: 'background', color: bg }, layer]
});

// ── narration (one entry per scene) ─────────────────────────────
const TTS = {
  "hook": "Someone works day and night toward a goal. Everyone says, wow, what a genius. But is determination the same thing as intelligence? Picture a mountain. Determination climbs it, step after step. Intelligence notices the cable car.",
  "river": "Here's the difference. Intelligence isn't how hard you try. It's how well you find a way to get what you want with what you have. Two people need to cross a river. One swims harder and harder against the current. The other builds a bridge.",
  "boulder": "Determination is a different dial. It's how long and how hard you push. Turn it all the way up, and you'll never quit. But push toward the wrong thing, or push the wrong way, and all that effort just rolls back down the hill.",
  "dials": "So think of three dials. Intelligence: how well you find a way. Determination: how hard you keep pushing. And the goal: what you're pushing toward. Most arguments about smart people mix these up. They're three different dials.",
  "ants": "Now imagine the intelligence dial turned far past any human. Think of a road crew paving a highway across an anthill. They don't hate ants. They just have a plan, and the ants are not in it. That's the worry with a mind far smarter than ours.",
  "stairs": "People picture a staircase with a village idiot at the bottom and Einstein at the top. But those two are neighbors. The staircase keeps going: ants, crows, chimps, us, and then steps we can't see. Superintelligence means a mind far above the top of our step.",
  "games": "Philosopher Nick Bostrom defined superintelligence as an intellect that greatly outperforms the best humans in virtually every field. We already have narrow versions. Deep Blue beat the world chess champion in nineteen ninety-seven. AlphaGo beat a Go champion in twenty sixteen. But those are only games. A superintelligence would be all of that, everywhere, at once.",
  "speed": "And it could be fast. A mind running a million times faster than ours would do a year of thinking in about half a minute. To it, we'd look like trees: alive, but barely moving.",
  "clips": "Here's the classic thought experiment. A machine is told: make paperclips. It's brilliant and relentless. It isn't evil. It's just extremely good at one thing, so it turns the forest, the factories, everything into paperclips. Smart plus a narrow goal can be dangerous.",
  "maze": "And here's where the hyper-determined person fits. Meet four agents with the same goal. The first never stops pushing, straight into a wall. The second is clever but doesn't care, so it just waits. The third is clever and determined, so it finds the path. The fourth changes the rules and flies right over.",
  "coffee": "Whatever the goal, some sub-goals always help. Stay switched on. Collect resources. Get smarter. As AI researcher Stuart Russell put it, you can't fetch the coffee if you're dead. That's why researchers worry a capable, goal-driven system might resist being switched off.",
  "snow": "And a mind that can improve itself could snowball. Smarter minds design smarter minds, which design smarter ones still. Like compound interest, or a snowball rolling downhill. Nobody knows if it really works like that. But it's why people take the idea seriously.",
  "midas": "Then there's the Midas problem. King Midas wished that everything he touched would turn to gold, and he got exactly that. Food, trees, even his daughter. A powerful system that does exactly what we say, not what we mean, is the danger.",
  "archer": "The fix isn't a weaker mind. It's checking the aim before you pull the bow. A stronger bow just misses farther. Researchers call this the alignment problem: making sure a powerful system wants what we actually want, before it's powerful.",
  "end": "So is a hyper-determined person superintelligent? No. That's a strong drive in a human-sized mind. Superintelligence is a mind far past ours. The real question isn't how smart, or how determined. It's smart and determined at pursuing what. Subscribe for more."
};

// ── 3D engine: pure canvas 2D, CPU only (painter-sorted polygons, lines, shaded disks) ──
const ENGINE3D = `var W=1080,H=1920,cvs=document.getElementById('c'),ctx=cvs.getContext('2d');
var V={add:function(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]},sub:function(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]]},mul:function(a,s){return[a[0]*s,a[1]*s,a[2]*s]},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]},cross:function(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]},len:function(a){return Math.hypot(a[0],a[1],a[2])},norm:function(a){var l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:function(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}};
function rng(s){var a=s>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function lerp(a,b,t){return a+(b-a)*t}
function rgba(c,a){return 'rgba('+Math.round(clamp(c[0],0,255))+','+Math.round(clamp(c[1],0,255))+','+Math.round(clamp(c[2],0,255))+','+(a==null?1:clamp(a,0,1))+')'}
function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
var cam=null;
var STAR_R=800;
function setCam(pos,target,focal,cx,cy,up){var f=V.norm(V.sub(target,pos)),r=V.norm(V.cross(f,up||[0,1,0])),u=V.cross(r,f);cam={pos:pos,f:f,r:r,u:u,focal:focal,cx:cx,cy:cy}}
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
  if(!o.emissive){var L=V.norm(V.sub(o.light||[300,500,400],cen)),df=n?Math.max(0,V.dot(n,L)):0.6,amb=o.amb==null?0.1:o.amb,k=amb+(1-amb)*df*(o.int||1);col=[o.base[0]*k,o.base[1]*k,o.base[2]*k];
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
function drawStars(st,t){for(var i=0;i<st.length;i++){var s=st[i],p=proj(V.add(cam.pos,V.mul(s.d,STAR_R)));if(!p||p.x<-5||p.x>W+5||p.y<-5||p.y>H+5)continue;var tw=0.82+0.18*Math.sin(t*1.7+s.ph);ctx.fillStyle=rgba(s.c,s.b*tw);ctx.beginPath();ctx.arc(p.x,p.y,s.s,0,6.283);ctx.fill();if(s.s>2.1){ctx.fillStyle=rgba(s.c,s.b*0.18);ctx.beginPath();ctx.arc(p.x,p.y,s.s*3.2,0,6.283);ctx.fill()}}}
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

// ── shared 3D helpers: spheres, lofted shapes, glow lines ──
const COMMON3D = `// ---------- extra geometry ----------
function sphereF(c,r,lat,lon,jit,seed){lat=lat||10;lon=lon||16;var R=rng(seed||1),J=[];for(var i=0;i<=lat;i++){J.push([]);for(var j=0;j<=lon;j++)J[i].push(j===lon?J[i][0]:(1+(jit||0)*(R()-.5)))}
 function P(i,j){var th=Math.PI*i/lat,ph=2*Math.PI*j/lon,rr=r*J[i][j];return[c[0]+rr*Math.sin(th)*Math.cos(ph),c[1]+rr*Math.cos(th),c[2]+rr*Math.sin(th)*Math.sin(ph)]}
 var F=[];for(var i=0;i<lat;i++)for(var j=0;j<lon;j++){var v=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)],cen=V.mul(V.add(V.add(v[0],v[1]),V.add(v[2],v[3])),.25);F.push({v:v,n:V.norm(V.sub(cen,c))})}return F}
function loft(x0,z0,y0,y1,rad,seg,sides){var F=[];function P(k,j){var s=k/seg,y=y0+(y1-y0)*s,r=rad(s),a=2*Math.PI*j/sides;return[x0+r*Math.cos(a),y,z0+r*Math.sin(a)]}
 for(var k=0;k<seg;k++)for(var j=0;j<sides;j++){var v=[P(k,j),P(k,j+1),P(k+1,j+1),P(k+1,j)],a=2*Math.PI*(j+.5)/sides;F.push({v:v,n:[Math.cos(a),0,Math.sin(a)]})}return F}
function glowLine(a,b,col,w,o){o=o||{};line(a,b,rgba(col,.22*(o.a||1)),w*5,{add:1,bias:o.bias});line(a,b,rgba(col,.55*(o.a||1)),w*2.2,{add:1,bias:o.bias});line(a,b,rgba([255,255,255],.95*(o.a||1)),w,{add:1,bias:o.bias})}
function skyBG(top,bot){var g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,rgba(top));g.addColorStop(1,rgba(bot));ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
// ---------- Earth (any camera): continents projected as true 3D points ----------
var LAND=[[[-17,15],[-10,30],[10,37],[32,31],[43,12],[51,12],[40,-15],[33,-27],[20,-35],[12,-17],[9,4],[-8,5]],
[[-10,36],[-9,43],[0,50],[10,58],[30,70],[70,73],[110,77],[140,72],[170,66],[160,52],[140,40],[122,30],[120,22],[106,10],[100,2],[95,16],[80,8],[72,20],[60,25],[48,30],[36,35],[28,41],[10,44]],
[[-168,66],[-140,70],[-95,72],[-60,60],[-55,48],[-70,42],[-80,26],[-97,18],[-86,10],[-78,8],[-105,20],[-118,33],[-125,48],[-150,60]],
[[-78,8],[-60,10],[-35,-5],[-40,-22],[-58,-38],[-68,-54],[-75,-48],[-72,-30],[-81,-5]],
[[114,-22],[130,-12],[143,-11],[153,-26],[146,-39],[135,-34],[115,-34]],[[-55,60],[-20,70],[-30,83],[-60,80]],
[[-180,-70],[-120,-75],[-60,-72],[0,-70],[60,-68],[120,-66],[180,-70],[180,-90],[-180,-90]]];
var CITIES=[[-74,41],[-0.1,51.5],[2.3,48.9],[37.6,55.8],[77.2,28.6],[121,31],[139.7,35.7],[116.4,39.9],[-118.2,34],[-99,19.4],[-46.6,-23.5],[31.2,30],[3.4,6.5],[28,-26],[151,-34],[72.8,19],[90.4,23.8],[106.8,-6.2],[100.5,13.7],[-58.4,-34.6],[18.4,-33.9],[36.8,-1.3],[55.3,25.2],[-87.6,41.9],[-79.4,43.7],[10,50],[30,50],[-3.7,40.4],[126.9,37.5],[-70.6,-33.4]];
function dens(poly){var o=[];for(var i=0;i<poly.length;i++){var a=poly[i],b=poly[(i+1)%poly.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(var k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o}
var LANDD=LAND.map(dens),CLOUDS=(function(){var r=rng(77),a=[];for(var i=0;i<70;i++)a.push([r()*360-180,Math.asin(r()*1.6-.8)*180/Math.PI,.5+r()]);return a})();
function sp3(c,Rw,lon,lat,E){var p=lat*Math.PI/180,a=E-lon*Math.PI/180;return[c[0]+Rw*Math.cos(p)*Math.cos(a),c[1]+Rw*Math.sin(p),c[2]+Rw*Math.cos(p)*Math.sin(a)]}
function addEarth(center,Rw,E,Sun,o){o=o||{};var d=V.sub(cam.pos,center),dist=V.len(d);if(dist<=Rw*1.0001)return;var q=proj(center);if(!q)return;var rpx=cam.focal*Rw/Math.sqrt(dist*dist-Rw*Rw),sdir=V.norm(Sun);
 var sc=[V.dot(sdir,cam.r),V.dot(sdir,cam.u),V.dot(sdir,cam.f)];
 items.push({k:'d',x:q.x,y:q.y,r:rpx,depth:q.z+(o.bias||0),fn:function(c,x,y,r){
  function pt(lon,lat,ec){var P=sp3(center,Rw,lon,lat,ec),n=V.mul(V.sub(P,center),1/Rw),vis=V.dot(n,V.norm(V.sub(cam.pos,P)))>0,Q=proj(P);if(!Q)return null;var px=Q.x,py=Q.y;if(!vis){var dx=px-x,dy=py-y,l=Math.hypot(dx,dy)||1;px=x+dx/l*r;py=y+dy/l*r}return{x:px,y:py,v:vis,n:n,P:P}}
  c.save();c.beginPath();c.arc(x,y,r,0,6.283);c.clip();
  var g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r*1.05);g.addColorStop(0,'#2d6fb8');g.addColorStop(1,'#0b2a63');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  for(var i=0;i<LANDD.length;i++){var pl=LANDD[i],any=false,pts=[];for(var j=0;j<pl.length;j++){var q2=pt(pl[j][0],pl[j][1],E);if(!q2){pts=null;break}pts.push(q2);if(q2.v)any=true}if(!pts||!any)continue;c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(var j=1;j<pts.length;j++)c.lineTo(pts[j].x,pts[j].y);c.closePath();c.fillStyle=i===6?'#e8f0f6':'#4f7d45';c.fill();c.strokeStyle='rgba(30,60,30,.5)';c.lineWidth=Math.max(1,r*.004);c.stroke()}
  c.globalAlpha=.3;for(var i=0;i<CLOUDS.length;i++){var cl=CLOUDS[i],q2=pt(cl[0],cl[1],E*1.08);if(!q2||!q2.v)continue;c.fillStyle='#fff';c.beginPath();c.ellipse(q2.x,q2.y,r*.06*cl[2]*1.6,r*.025*cl[2],0,0,6.283);c.fill()}c.globalAlpha=1;
  // day/night terminator
  var lf=-sc[2],off=r*.95*Math.sqrt(Math.max(0,1-lf*lf)),ol=Math.hypot(sc[0],sc[1])||1,gx=x+sc[0]/ol*off*.8,gy=y-sc[1]/ol*off*.8,lit=clamp((lf+1)/2,0,1);
  var ng=c.createRadialGradient(gx,gy,r*(.15+.7*lit),gx,gy,r*(.9+1.2*lit));ng.addColorStop(0,'rgba(0,0,10,0)');ng.addColorStop(1,'rgba(0,0,10,.93)');c.fillStyle=ng;c.fillRect(x-r,y-r,2*r,2*r);
  // city lights on the night side
  for(var i=0;i<CITIES.length;i++){var q2=pt(CITIES[i][0],CITIES[i][1],E);if(!q2||!q2.v)continue;var nl=V.dot(q2.n,sdir);if(nl>0)continue;c.fillStyle='rgba(255,210,120,'+clamp(-nl*1.6,0,.9)+')';c.beginPath();c.arc(q2.x,q2.y,Math.max(1,r*.006),0,6.283);c.fill()}
  c.restore();
  // atmosphere rim
  var at=c.createRadialGradient(x,y,r*.97,x,y,r*1.09);at.addColorStop(0,'rgba(120,180,255,.6)');at.addColorStop(1,'rgba(120,180,255,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=at;c.beginPath();c.arc(x,y,r*1.09,0,6.283);c.fill();c.restore()}})}
function addMoon(center,Rw,Sun,o){var d=V.sub(cam.pos,center),dist=V.len(d);if(dist<=Rw)return;var q=proj(center);if(!q)return;var rpx=cam.focal*Rw/Math.sqrt(dist*dist-Rw*Rw),sdir=V.norm(Sun),sc=[V.dot(sdir,cam.r),V.dot(sdir,cam.u),V.dot(sdir,cam.f)];
 items.push({k:'d',x:q.x,y:q.y,r:rpx,depth:q.z,fn:function(c,x,y,r){c.beginPath();c.arc(x,y,r,0,6.283);c.save();c.clip();c.fillStyle='#8d8d94';c.fillRect(x-r,y-r,2*r,2*r);var R=rng(5);for(var i=0;i<46;i++){var a=R()*6.283,dd=Math.sqrt(R())*r*.92,cr=r*(.02+R()*.09);c.fillStyle='rgba(50,50,60,'+(.2+R()*.25)+')';c.beginPath();c.arc(x+Math.cos(a)*dd,y+Math.sin(a)*dd,cr,0,6.283);c.fill();c.strokeStyle='rgba(200,200,210,.25)';c.lineWidth=Math.max(1,cr*.12);c.stroke()}
  var lf=-sc[2],off=r*.9*Math.sqrt(Math.max(0,1-lf*lf)),ol=Math.hypot(sc[0],sc[1])||1,gx=x+sc[0]/ol*off*.8,gy=y-sc[1]/ol*off*.8,lit=clamp((lf+1)/2,0,1),ng=c.createRadialGradient(gx,gy,r*(.1+.7*lit),gx,gy,r*(.9+1.3*lit));ng.addColorStop(0,'rgba(0,0,8,0)');ng.addColorStop(1,'rgba(0,0,8,.95)');c.fillStyle=ng;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}})}
`;

// ── people, trees, terrain helpers ──
const PEOPLE3D = `// ---------- shared: sky, ground, trees, people ----------
var LP0=[-160,260,120];
function daySky(top,bot){skyBG(top||[70,140,224],bot||[205,228,246])}
function groundTiles(cx,cz,half,n,c1,c2,light){var F1=[],F2=[],s=2*half/n;for(var i=0;i<n;i++)for(var j=0;j<n;j++){var x0=cx-half+i*s,z0=cz-half+j*s;((i+j)%2?F1:F2).push({v:[[x0,0,z0],[x0+s,0,z0],[x0+s,0,z0+s],[x0,0,z0+s]],n:[0,1,0]})}
 mesh(F1,{base:c1,light:light||LP0,amb:.5,dbl:true});mesh(F2,{base:c2,light:light||LP0,amb:.5,dbl:true})}
function shadow(x,z,r,y){mesh(cylF([x,(y||0)+.02,z],[x,(y||0)+.04,z],r,14),{base:[10,30,12],emissive:true,alpha:.28,closed:true})}
function addTree(x,y,z,h,seed,t,o){o=o||{};var lp=o.light||LP0,type=(seed%3===0)?'pine':'round',b=.06*h*Math.sin(t*1.1+seed*1.7)*(o.wind==null?1:o.wind),gold=o.gold||0,gs=o.scale==null?1:o.scale;if(gs<=0.02)return;h*=gs;
 var tr=mixc([96,66,42],[255,200,60],gold),lf=type==='pine'?mixc([30,98,56],[255,200,60],gold):mixc([62,146,64],[255,205,70],gold);
 var sp=gold>.5?.8:0.15,bp=.3;
 mesh(cylF([x,y,z],[x+b*.5,y+h*.46,z],h*.035,7),{base:tr,light:lp,amb:.35,spec:gold*.9,shin:20,closed:true});
 if(type==='pine'){for(var k=0;k<3;k++){var yy=y+h*(.26+k*.2),r=h*(.3-k*.07);mesh(coneF([x+b*(.35+k*.15),yy,z],[x+b*(.6+k*.2),yy+h*.3,z],r,9),{base:lf,light:lp,amb:.3,spec:gold*.9,shin:16,closed:true})}}
 else{mesh(sphereF([x+b,y+h*.64,z],h*.3,5,8,.38,seed),{base:lf,light:lp,amb:.3,spec:gold*.9,shin:16,closed:true})}}
function boxO(c,ax,ay,az,s){var x=s[0]/2,y=s[1]/2,z=s[2]/2;function P(a,b,e){return V.add(c,V.add(V.add(V.mul(ax,a*x),V.mul(ay,b*y)),V.mul(az,e*z)))}return[
 {v:[P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1)],n:az},{v:[P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1)],n:V.mul(az,-1)},{v:[P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1)],n:ax},
 {v:[P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1)],n:V.mul(ax,-1)},{v:[P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1)],n:ay},{v:[P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1)],n:V.mul(ay,-1)}]}
function walkPose(ph,a){a=a==null?1:a;return{lL:[.65*a*Math.sin(ph),Math.max(0,.9*a*Math.sin(ph+1.6))],rL:[-.65*a*Math.sin(ph),Math.max(0,-.9*a*Math.sin(ph+1.6))],lA:[-.5*a*Math.sin(ph),.25],rA:[.5*a*Math.sin(ph),.25],bob:.03*Math.abs(Math.sin(ph))*a,lean:.04}}
// person: feet centre p, yaw (0 = facing +Z), pose joints, colours
function addPerson(p,yaw,pose,o){o=o||{};pose=pose||{};var lp=o.light||LP0,f=[Math.sin(yaw),0,Math.cos(yaw)],r=[Math.cos(yaw),0,-Math.sin(yaw)],U=[0,1,0],sc=o.scale||1;
 var shirt=o.shirt||[210,70,60],pants=o.pants||[50,60,90],skin=o.skin||[222,176,140],hair=o.hair||[40,30,25],lean=pose.lean||0,bob=(pose.bob||0);
 function W(dx,dy,dz){return[p[0]+(r[0]*dx+f[0]*dz)*sc,p[1]+dy*sc,p[2]+(r[2]*dx+f[2]*dz)*sc]}
 var hipY=(pose.hip||.93)+bob,tors=V.norm(V.add(U,V.mul(f,lean))),pel=W(0,hipY,0),shC=W(0,hipY+.3,lean*.3),sh=W(0,hipY+.56,lean*.55);
 function seg(O,a,L,wd){var d=V.add(V.mul(U,-Math.cos(a)),V.mul(f,Math.sin(a)));return V.add(O,V.mul(d,L*sc))}
 function limb(O,a1,bend,L1,L2,r1,r2,col,sign){var m=seg(O,a1,L1),e=seg(m,a1+sign*bend,L2);mesh(cylF(O,m,r1*sc,8),{base:col,light:lp,amb:.3,spec:.15,closed:true});mesh(cylF(m,e,r2*sc,8),{base:col,light:lp,amb:.3,spec:.15,closed:true});return e}
 // legs (knee bends backward), arms (elbow bends forward)
 var lh=W(-.1,hipY,0),rh=W(.1,hipY,0),ls=W(-.22,hipY+.52,lean*.5),rs=W(.22,hipY+.52,lean*.5);
 var L=pose.lL||[0,0],R=pose.rL||[0,0],LA=pose.lA||[.05,.1],RA=pose.rA||[.05,.1];
 var lf=limb(lh,L[0],L[1],.46,.46,.07,.055,pants,-1),rf=limb(rh,R[0],R[1],.46,.46,.07,.055,pants,-1);
 mesh(boxO(V.add(lf,V.mul(f,.05*sc)),r,U,f,[.09*sc,.07*sc,.24*sc]),{base:[30,30,34],light:lp,closed:true});mesh(boxO(V.add(rf,V.mul(f,.05*sc)),r,U,f,[.09*sc,.07*sc,.24*sc]),{base:[30,30,34],light:lp,closed:true});
 var lw=limb(ls,LA[0],LA[1],.3,.28,.05,.042,shirt,1),rw=limb(rs,RA[0],RA[1],.3,.28,.05,.042,shirt,1);
 mesh(sphereF(lw,.045*sc,4,6),{base:skin,light:lp,closed:true});mesh(sphereF(rw,.045*sc,4,6),{base:skin,light:lp,closed:true});
 mesh(boxO(pel,r,U,f,[.34*sc,.2*sc,.2*sc]),{base:pants,light:lp,amb:.3,closed:true});
 mesh(boxO(shC,r,tors,f,[.44*sc,.6*sc,.24*sc]),{base:shirt,light:lp,amb:.3,spec:.1,closed:true});
 var hd=V.add(sh,V.add(V.mul(tors,.2*sc),V.mul(f,lean*.1*sc)));
 mesh(cylF(V.add(sh,V.mul(tors,.02*sc)),V.add(sh,V.mul(tors,.12*sc)),.045*sc,8),{base:skin,light:lp,closed:true});
 mesh(sphereF(hd,.115*sc,6,9),{base:skin,light:lp,amb:.35,spec:.12,closed:true});
 mesh(sphereF(V.add(hd,V.add(V.mul(U,.03*sc),V.mul(f,-.02*sc))),.12*sc,5,8,.1,3),{base:hair,light:lp,amb:.3,closed:true,bias:.02});
 if(o.crown)mesh(cylF(V.add(hd,V.mul(U,.1*sc)),V.add(hd,V.mul(U,.2*sc)),.1*sc,10),{base:[255,205,60],light:lp,spec:.9,shin:18,closed:true});
 return{head:hd,hand:rw,hand2:lw,chest:sh}}
function terrainF(hfn,x0,x1,z0,z1,n){var F=[],dx=(x1-x0)/n,dz=(z1-z0)/n;for(var i=0;i<n;i++)for(var j=0;j<n;j++){var xa=x0+i*dx,xb=xa+dx,za=z0+j*dz,zb=za+dz,a=[xa,hfn(xa,za),za],b=[xb,hfn(xb,za),za],c=[xb,hfn(xb,zb),zb],d=[xa,hfn(xa,zb),zb],nn=V.norm(V.cross(V.sub(b,a),V.sub(d,a)));F.push({v:[a,b,c,d],n:nn[1]<0?V.mul(nn,-1):nn,h:(a[1]+b[1]+c[1]+d[1])/4})}return F}
function bandMesh(F,bands,light){for(var k=0;k<bands.length;k++){var b=bands[k],sel=F.filter(function(f){return f.h>=b.lo&&f.h<b.hi});mesh(sel,{base:b.col,light:light||LP0,amb:b.amb||.45,dbl:true,edge:rgba(b.col,.6)})}}
`;

// ── scene code: each defines LABELS (word triggers) and render(t) ──
const CODE = {
  hook: `var LABELS=[{id:'t1',t:.4},{id:'genius',w:'genius',t:4.2},{id:'mtn',w:'mountain',t:8.2},{id:'det',w:'climbs',t:11.2},{id:'int',w:'cable',t:14.6}];
var MH=function(x,z){return 11*Math.exp(-(x*x+z*z)/70)},TF=null;
function trail(s){var a=-.9+s*5.2,r=11.5-s*9.6,x=Math.cos(a)*r,z=Math.sin(a)*r;return[x,MH(x,z)+.05,z]}
function render(t){
 daySky();
 var ca=-.75+t*.028;setCam([Math.sin(ca)*29,9.5+Math.sin(t*.2)*.7,Math.cos(ca)*29],[0,4.6,0],1150,540,900);
 if(!TF)TF=terrainF(MH,-22,22,-22,22,34);
 bandMesh(TF,[{lo:-1,hi:1.6,col:[100,160,80]},{lo:1.6,hi:6,col:[120,142,92]},{lo:6,hi:8.6,col:[132,128,118]},{lo:8.6,hi:20,col:[238,242,248]}]);
 for(var i=0;i<64;i++)line(trail(i/64),trail((i+1)/64),'rgba(150,100,60,.95)',3.2);
 flush();
 for(var k=0;k<26;k++){var a=k*2.399,r=15+(k%5)*1.7,x=Math.cos(a)*r,z=Math.sin(a)*r;shadow(x,z,1.1,MH(x,z));addTree(x,MH(x,z),z,3+(k%4)*.5,k+1,t)}
 // summit flag
 mesh(cylF([0,11,0],[0,13.2,0],.05,6),{base:[220,220,225],closed:true});mesh(planeF([.6,12.7,0],[.6,0,0],[0,.4,0],2,1),{base:[230,60,50],light:LP0,amb:.7,dbl:true});
 // cable car: pylons, cable, cabin
 var A=[-14,.5,-2],B=[0,11.4,0];line(A,B,'rgba(40,40,40,.95)',2.4);
 for(var p=1;p<=2;p++){var u=p/3,P=V.lerp(A,B,u),gy=MH(P[0],P[2]);mesh(cylF([P[0],gy,P[2]],[P[0],P[1]+.3,P[2]],.12,6),{base:[200,200,205],light:LP0,closed:true})}
 mesh(boxF([-14,.7,-2],[1.4,1.2,1.4]),{base:[200,200,210],light:LP0,closed:true});
 var cu=clamp(age('int',t)/5.5,0,1),cp=V.lerp(A,B,sm(cu));line(cp,V.add(cp,[0,-.9,0]),'rgba(40,40,40,.9)',2.2);
 mesh(boxF(V.add(cp,[0,-1.45,0]),[1.5,1.1,1.1]),{base:[230,70,60],light:LP0,amb:.4,spec:.5,closed:true,edge:'rgba(255,255,255,.4)'});
 mesh(boxF(V.add(cp,[0,-1.4,0]),[1.55,.5,1.15]),{base:[200,230,255],emissive:true,closed:true,alpha:.7});
 // the determined climber
 var s=clamp(.02+.017*t,0,.4),P0=trail(s),P1=trail(s+.012),yaw=Math.atan2(P1[0]-P0[0],P1[2]-P0[2]);
 shadow(P0[0],P0[2],.7,P0[1]);var pp=addPerson([P0[0],P0[1],P0[2]],yaw,walkPose(t*5.2,.9),{scale:1.7,shirt:[240,160,40]});
 flush();
 txt('01 · IS DETERMINATION INTELLIGENCE?',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var pq=proj(pp.head),pc=proj(V.add(cp,[0,-1.4,0]));
 var a1=vis('genius',t,3.4);if(a1>0)tagbox('"WOW, WHAT A GENIUS!"',540,360,34,'#ffffff',a1);
 var a2=vis('mtn',t,3.2);if(a2>0)tagbox('THE MOUNTAIN = THE GOAL',540,360,32,'#ffd23f',a2);
 var a3=fade('det',t,.5);if(a3>0&&pq)callout(pq.x,pq.y,pq.x-120,pq.y+220,'DETERMINATION','EVERY STEP, EVERY DAY',a3,'#fff1b8');
 var a4=fade('int',t,.5);if(a4>0&&pc)callout(pc.x,pc.y,pc.x+60,pc.y-210,'INTELLIGENCE','FINDS THE CABLE CAR',a4,'#bfe6ff');
 post(t,.3)}
`,
  river: `var LABELS=[{id:'t1',t:.4},{id:'diff',w:'difference',t:1},{id:'swim',w:'swims',t:11},{id:'bridge',w:'bridge',t:14.2},{id:'way',w:'way',t:7.2}];
function logY(k,t){var t0=8.4+k*.7,tau=t-t0;if(tau<0)return 7+10*(k%2);var y=7-.5*9.8*tau*tau;if(y>.38)return y;var tb=Math.sqrt(2*(7-.38)/9.8),tc=tau-tb,v=Math.min(.9,9.8*tb*.28),yb=v*tc-.5*9.8*tc*tc;return .38+Math.max(0,yb)}
function render(t){
 daySky([76,150,226],[208,230,246]);
 setCam([-7,9.5,14.5],[0,.4,0],1150,540,900);
 groundTiles(0,-10,13,10,[96,156,78],[88,148,72]);
 groundTiles(0,10.4,13,10,[96,156,78],[88,148,72]);
 mesh(planeF([0,-.1,0],[26,0,0],[0,0,3.3],18,5),{base:[40,120,190],dark:[10,50,100],k:.8,light:LP0,amb:.4,spec:.8,shin:14,dbl:true,edge:'rgba(160,210,255,.15)'});
 for(var i=0;i<22;i++){var x=((i*2.9+t*1.6)%46)-23,z=-2.9+(i%6)*1.15;line([x,-.05,z],[x+1.1,-.05,z],'rgba(255,255,255,.55)',2)}
 flush();
 for(var k=0;k<14;k++){var x=-12+k*1.9,s=k+3;addTree(x,0,-13-(k%3)*2.2,3.4+(k%3)*.6,s,t);addTree(x+1,0,9.5+(k%4)*2,3.2+(k%2)*.7,s+20,t)}
 for(var k=0;k<5;k++){var y=logY(k,t);shadow(-2.4+k*.55,0,.5,0);mesh(cylF([-2.4+k*.55,y,-4],[-2.4+k*.55,y,4],.26,10),{base:[142,96,56],light:LP0,amb:.4,closed:true,edge:'rgba(70,45,25,.6)'})}
 // swimmer: strong strokes, slow progress, drifting downstream
 var ax=-7+.42*t,az=-3.1+.1*t,sp=t*7;shadow(ax,az,.6,-.1);
 var ps=addPerson([ax,-.5,az],0,{lL:[-.25+.3*Math.sin(sp),.3],rL:[-.25-.3*Math.sin(sp),.3],lA:[2.5+.9*Math.sin(sp),.4],rA:[2.5-.9*Math.sin(sp),.4],lean:1.3,bob:-.08},{shirt:[240,160,40],scale:1});
 for(var q=0;q<5;q++){var a=t*8+q*1.3;glow(0,0,1,[255,255,255],0)}
 // builder walks across once the bridge is done
 var wk=clamp((t-13.6)/5.5,0,1),bz=-4.7+9.9*sm(wk),moving=wk>0&&wk<1;shadow(-1.3,bz,.6,0);
 var pb=addPerson([-1.3,wk>0&&wk<1?.7:0,bz],0,moving?walkPose(t*5.5,.9):{lA:[.3+.2*Math.sin(t*3),.5],rA:[.05,.2]},{shirt:[60,150,220],scale:1});
 flush();
 // splashes
 var q=proj([ax,-.1,az]);if(q){ctx.save();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;for(var k=0;k<3;k++){var rr=((t*1.7+k*.33)%1);ctx.globalAlpha=1-rr;ctx.beginPath();ctx.ellipse(q.x,q.y+10,30+rr*90,10+rr*26,0,0,6.283);ctx.stroke()}ctx.restore()}
 txt('02 · EFFORT vs. A WAY',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('diff',t,5);if(a0>0)tagbox('INTELLIGENCE ≠ HOW HARD YOU TRY',540,360,28,'#ffffff',a0);
 var a1=vis('way',t,4);if(a1>0)tagbox('FINDING A WAY WITH WHAT YOU HAVE',540,360,28,'#ffd23f',a1);
 var qa=proj(ps.head),qb=proj(pb.head);
 var a2=fade('swim',t,.5);if(a2>0&&qa)callout(qa.x,qa.y,qa.x+140,qa.y+150,'SWIMMING HARDER','THE CURRENT WINS',a2,'#ffe0a8');
 var a3=fade('bridge',t,.5);if(a3>0&&qb)callout(qb.x,qb.y,qb.x-200,qb.y-190,'BUILDS A BRIDGE','SAME GOAL, LESS EFFORT',a3,'#bfe6ff');
 post(t,.3)}
`,
  boulder: `var LABELS=[{id:'t1',t:.4},{id:'dial',w:'dial',t:.8},{id:'quit',w:'quit',t:8},{id:'wrong',w:'wrong',t:11.4},{id:'rolls',w:'rolls',t:15.6}];
var TH=22*Math.PI/180,CT=Math.cos(TH),ST2=Math.sin(TH),CYC=9,G=9.8,MU=.1,AR=G*ST2-MU*G*CT;
function bs(t){var u=t%CYC;if(u<5.6)return 1.9*u;var v=u-5.6,s=10.64-.5*AR*v*v;return Math.max(0,s)}
function render(t){
 daySky();
 setCam([3,6.5,12.5],[1,3.6,0],1300,540,900);
 groundTiles(0,0,24,12,[96,156,78],[90,150,74]);
 flush();
 var A=[-10,0,0],B=[12,22*Math.tan(TH),0];
 mesh(planeF(V.lerp(A,B,.5),V.mul(V.sub(B,A),.5),[0,0,5.5],11,3),{base:[132,170,92],light:LP0,amb:.5,dbl:true,edge:'rgba(70,110,50,.5)'});
 var dir=[CT,ST2,0],nrm=[-ST2,CT,0];flush();
 for(var k=0;k<9;k++){var x=-12+k*3.2;addTree(x,x>-10?(x+10)*Math.tan(TH):0,-7.5-(k%2)*2,3.4,k+4,t);if(k%2)addTree(x+1,x>-10?(x+10)*Math.tan(TH):0,-11,3.2,k+30,t)}
 var s=bs(t),u=t%CYC,rr=.95,bp=V.add(V.add(A,V.mul(dir,s)),V.mul(nrm,rr));
 shadow(bp[0],bp[2],.9,bp[1]-rr);
 mesh(sphereF(bp,rr,6,10,.22,5),{base:[132,128,122],light:LP0,amb:.38,spec:.1,closed:true,edge:'rgba(60,58,54,.6)'});
 for(var k=0;k<6;k++){var a=k*1.05+s/rr;mesh(sphereF(V.add(bp,[Math.cos(a)*rr*.9,Math.sin(a)*rr*.9,rr*.4]),.14,4,6),{base:[60,58,54],light:LP0,closed:true})}
 var ps;
 if(u<5.6){var psn=s-1.7,pw=V.add(V.add(A,V.mul(dir,psn)),[0,0,0]);ps=addPerson([pw[0],pw[1],pw[2]],Math.PI/2,{lL:[.55+.18*Math.sin(t*6),.4],rL:[-.1-.18*Math.sin(t*6),.2],lA:[1.35,.2],rA:[1.35,.2],lean:.65,bob:.02},{shirt:[240,160,40],scale:1})}
 else{var w=clamp((u-5.6)/3.4,0,1),psn=8.9-w*5.5,pw=V.add(A,V.mul(dir,psn));ps=addPerson([pw[0],pw[1],pw[2]],-Math.PI/2,walkPose(t*4.4,.6),{shirt:[240,160,40],scale:1})}
 flush();
 txt('03 · THE DETERMINATION DIAL',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a1=vis('dial',t,6);if(a1>0)tagbox('DETERMINATION = HOW HARD YOU PUSH',540,360,28,'#ffffff',a1);
 var a2=vis('quit',t,3);if(a2>0)tagbox('DIAL AT MAX: NEVER QUITS',540,360,32,'#ffd23f',a2);
 var a3=vis('wrong',t,4);if(a3>0)tagbox('PUSHING THE WRONG THING?',540,360,32,'#ff9a8a',a3);
 var a4=fade('rolls',t,.6);if(a4>0)tagbox('ALL THE EFFORT ROLLS BACK DOWN',540,360,30,'#ff6a5a',a4);
 var att=Math.floor(t/CYC)+1,best=10.6;
 ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1470,860,100);ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.strokeRect(110,1470,860,100);ctx.restore();
 txt('EFFORT',140,1512,24,'#ffe9a8','left',1);ctx.fillStyle='rgba(255,210,63,.3)';ctx.fillRect(250,1494,420,22);ctx.fillStyle='#ffd23f';ctx.fillRect(250,1494,420,22);
 txt('ATTEMPT '+att+'   ·   NET PROGRESS: 0 M',540,1552,26,'#cfeaff','center',1);
 post(t,.3)}
`,
  dials: `var LABELS=[{id:'t1',t:.4},{id:'three',w:'three',t:.9},{id:'int',w:'intelligence',t:2.6},{id:'det',w:'determination',t:6},{id:'goal',w:'goal',t:10.8},{id:'mix',w:'mix',t:14.6}];
var DL=[{x:-4.4,c:[80,200,255],n:'INTELLIGENCE',s:'HOW WELL YOU FIND A WAY',id:'int',v:.86},{x:0,c:[255,170,60],n:'DETERMINATION',s:'HOW HARD YOU KEEP PUSHING',id:'det',v:.92},{x:4.4,c:[120,230,140],n:'THE GOAL',s:'WHAT YOU\\'RE PUSHING TOWARD',id:'goal',v:0}];
function needle(i,t){var d=DL[i],a=age(d.id,t);if(a<0)return -.78;if(i<2)return -.78+(d.v*1.56)*sm(a/1.8)+.02*Math.sin(t*9)*(1-sm(a/2));return a<5?-.78+t*4:.9}
function render(t){
 ctx.fillStyle='#04060e';ctx.fillRect(0,0,W,H);skyBG([6,10,24],[18,26,48]);
 setCam([Math.sin(t*.08)*2.2,3.4,9.8],[0,2.5,0],1000,540,860);
 mesh(planeF([0,0,2],[16,0,0],[0,0,10],12,8),{base:[38,50,84],dark:[8,12,26],k:.7,light:[0,9,8],amb:.3,spec:.25,shin:14,dbl:true,edge:'rgba(120,160,255,.14)'});
 for(var i=0;i<3;i++){var d=DL[i],c=[d.x,2.8,0],on=fade(d.id,t,.6);
  mesh(cylF([d.x,0,-.4],[d.x,1.4,-.4],.5,12),{base:[70,76,96],light:[0,9,8],amb:.3,spec:.5,closed:true});
  mesh(cylF([d.x,2.8,-.3],[d.x,2.8,.5],1.9,40),{base:[40,46,62],light:[0,8,10],amb:.25,spec:.8,shin:22,closed:true,edge:rgba(d.c,.7)});
  for(var k=0;k<=11;k++){var a=-.78*Math.PI*1+k*(1.56*Math.PI)/11-Math.PI/2*0,ang=-2.35+k*(4.7/11);var p0=[d.x+Math.sin(ang)*1.55,2.8+Math.cos(ang)*1.55,.52],p1=[d.x+Math.sin(ang)*1.78,2.8+Math.cos(ang)*1.78,.52];line(p0,p1,rgba(d.c,.4+.6*on),2.4)}
  var na=needle(i,t),ang2=-2.35+((na+.78)/1.56)*4.7;line([d.x,2.8,.55],[d.x+Math.sin(ang2)*1.5,2.8+Math.cos(ang2)*1.5,.55],rgba([255,255,255],.95),4.4);
  mesh(cylF([d.x,2.8,.5],[d.x,2.8,.65],.2,12),{base:d.c,emissive:true,closed:true});
  var q=proj([d.x,2.8,.5]);if(q)glow(q.x,q.y,200*(.3+.7*on),d.c,.28*(.4+.6*on))}
 flush();
 txt('04 · THREE DIFFERENT DIALS',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 for(var i=0;i<3;i++){var d=DL[i],a=fade(d.id,t,.5),q=proj([d.x,.2,1]);if(a>0&&q){tagbox(d.n,q.x,q.y+90,i===1?22:26,rgba(d.c,1),a);txt(d.s,q.x,q.y+150,17,'#9fb4d8','center',a)}}
 var a3=fade('three',t,.5)*(1-fade('int',t,.3));if(a3>0)tagbox('THREE DIALS',540,420,40,'#ffffff',a3);
 var am=fade('mix',t,.6);if(am>0)tagbox('PEOPLE MIX THESE UP',540,1500,34,'#ff8a6a',am);
 post(t,.5)}
`,
  ants: `var LABELS=[{id:'t1',t:.4},{id:'dial',w:'dial',t:1.2},{id:'road',w:'road',t:5.4},{id:'hate',w:'hate',t:9.4},{id:'plan',w:'plan',t:11.8},{id:'worry',w:'smarter',t:16.4}];
var AR=rng(12),ANTS=[];for(var i=0;i<130;i++)ANTS.push({a:AR()*6.283,r:Math.sqrt(AR())*2.4,ph:AR()*6,sp:.5+AR()});
function rx(t){return -15+2.1*Math.max(0,t-2.5)}
function render(t){
 daySky();setCam([-3,5.4,12.5],[2.5,.6,0],1150,540,900);
 groundTiles(0,0,26,14,[110,160,82],[102,152,76]);
 mesh(planeF([0,.02,0],[26,0,0],[0,0,2.6],10,1),{base:[56,58,64],light:LP0,amb:.55,dbl:true});
 for(var k=0;k<14;k++){var x=-22+k*3.4;line([x,.04,0],[x+1.4,.04,0],'rgba(255,230,120,.9)',3)}
 flush();
 var R=rx(t),flat=sm((R-2.6)/3);
 mesh(coneF([3,0,0],[3,1.4*(1-.92*flat),0],1.9,14),{base:[130,92,60],light:LP0,amb:.4,closed:true,edge:'rgba(70,45,25,.5)'});
 for(var k=0;k<14;k++){var x=-22+k*3.4;addTree(x,0,-6.5-(k%3)*1.8,3.4+(k%2)*.6,k+3,t);if(k%2)addTree(x+1,0,7.2+(k%3),3.1,k+40,t)}
 // ants flee from the roller
 for(var i=0;i<ANTS.length;i++){var A=ANTS[i],ax=3+Math.cos(A.a+t*.1*A.sp)*A.r,az=Math.sin(A.a+t*.1*A.sp)*A.r*.9;var d=ax-R;if(d>-1&&d<4.2){var push=(4.2-d)*.35;ax+=push;az+=Math.sin(A.ph)*push*.8}
  disk([ax,.05,az],.09,function(c,x,y,r){c.fillStyle='#1a1410';c.beginPath();c.arc(x,y,Math.max(1.6,r),0,6.283);c.fill()},-.1)}
 // road roller
 mesh(boxF([R,1.5,0],[2.8,1.3,1.9]),{base:[240,190,40],light:LP0,amb:.4,spec:.5,closed:true,edge:'rgba(120,90,10,.6)'});
 mesh(boxF([R-.6,2.4,0],[1.2,1.0,1.4]),{base:[60,110,150],light:LP0,amb:.4,spec:.8,closed:true});
 mesh(cylF([R+1.9,.9,-1.5],[R+1.9,.9,1.5],.9,18),{base:[150,152,160],light:LP0,amb:.35,spec:.6,closed:true});
 mesh(cylF([R-1.2,.65,-1.2],[R-1.2,.65,1.2],.65,14),{base:[40,40,44],light:LP0,closed:true});
 shadow(R+.5,0,2.4,0);
 var w1=addPerson([-2,0,-3.7],.4,{lA:[1.1,.4],rA:[.1,.1]},{shirt:[255,150,50],hair:[255,215,40],scale:1}),w2=addPerson([6.5,0,3.6],-2.7,{lA:[.2,.3],rA:[1.3,.4]},{shirt:[60,150,90],hair:[255,215,40],scale:1});
 flush();
 txt('05 · INTELLIGENCE FAR PAST HUMAN',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('dial',t,4);if(a0>0)tagbox('NOW TURN THE INTELLIGENCE DIAL FAR PAST HUMAN',540,360,24,'#ffffff',a0);
 var a1=vis('road',t,3.6);if(a1>0)tagbox('A ROAD CREW. AN ANTHILL.',540,360,32,'#ffd23f',a1);
 var a2=vis('hate',t,2.2);if(a2>0)tagbox('NO HATRED. NO CRUELTY.',540,360,32,'#ffffff',a2);
 var a3=vis('plan',t,4);if(a3>0)tagbox('THE ANTS ARE NOT IN THE PLAN',540,360,32,'#ff9a8a',a3);
 var a4=fade('worry',t,.6);if(a4>0)tagbox('THE WORRY: WE COULD BE THE ANTS',540,360,30,'#ff6a5a',a4);
 post(t,.3)}
`,
  stairs: `var LABELS=[{id:'t1',t:.4},{id:'stair',w:'staircase',t:1.6},{id:'idiot',w:'idiot',t:4.4},{id:'neigh',w:'neighbors',t:8.2},{id:'chimps',w:'chimps',t:11.6},{id:'super',w:'superintelligence',t:15.6}];
var SH=[.8,1.6,2.4,3.2,4.0,5.6,7.8,10.6,14.5],SX=2.8;
function render(t){
 var k=sm(t/18);skyBG(mixc([72,120,214],[40,50,120],k),mixc([200,222,246],[150,170,226],k));
 setCam([lerp(-5,10,k),lerp(3.4,12,k),17],[lerp(4.4,15,k),lerp(2.5,9,k),0],1000,540,900);
 mesh(planeF([8,-.02,0],[40,0,0],[0,0,14],10,4),{base:[96,150,84],light:LP0,amb:.5,dbl:true});flush();
 for(var i=0;i<SH.length;i++){var h=SH[i],c=mixc([150,150,160],[225,230,255],i/8);mesh(boxF([i*SX,h/2,0],[SX,h,3.4]),{base:c,light:LP0,amb:.5,spec:.2,closed:true,edge:'rgba(255,255,255,.4)'})}
 // markers on the steps
 var names=['ANT','CROW','DOG','CHIMP','HUMAN','?','?','?','?'],cols=[[60,40,30],[30,30,36],[170,120,70],[110,80,50]];
 for(var i=0;i<4;i++){var P=[i*SX,SH[i]+.25,0];mesh(sphereF(P,.12+i*.08,5,8),{base:cols[i],light:LP0,amb:.4,closed:true})}
 var hx=4*SX;
 addPerson([hx-.55,SH[4],0],-.3,{lA:[.1,.1],rA:[.1,.1]},{shirt:[110,120,130],hair:[70,60,50],scale:1});
 addPerson([hx+.65,SH[4],0],.3,{lA:[.1,.1],rA:[1.5,.9]},{shirt:[230,230,240],hair:[235,235,240],scale:1});
 for(var i=5;i<9;i++){var P=[i*SX,SH[i]+.5,0],pul=.6+.4*Math.sin(t*3+i);mesh(sphereF(P,.35+.1*(i-5),5,8),{base:[255,220,120],emissive:true,closed:true});var q=proj(P);if(q)glow(q.x,q.y,90,[255,220,120],.5*pul)}
 flush();
 txt('06 · THE INTELLIGENCE STAIRCASE',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var pr=function(i,dy){return proj([i*SX,SH[i]+(dy||0),0])};
 var a0=vis('stair',t,3);if(a0>0)tagbox('THE STAIRCASE PEOPLE PICTURE',540,360,28,'#ffffff',a0);
 var p4=pr(4,2.4),a1=vis('idiot',t,5);if(a1>0&&p4){callout(p4.x-60,p4.y+40,p4.x-210,p4.y-60,'"VILLAGE IDIOT"','',a1,'#cfd6e6');callout(p4.x+90,p4.y+40,p4.x+170,p4.y-60,'"EINSTEIN"','',a1,'#f0f0ff')}
 var a2=vis('neigh',t,3.2);if(a2>0)tagbox('SAME STEP. TWO NEIGHBORS.',540,360,32,'#ffd23f',a2);
 var nm=['ANT','CROW','DOG','CHIMP'],a3=fade('chimps',t,.5);if(a3>0)for(var i=0;i<4;i++){var q=pr(i,.9);if(q)tagbox(nm[i],q.x,q.y-20,22,'#ffffff',a3)}
 var q4=pr(4,2.9);if(a3>0&&q4)tagbox('US',q4.x,q4.y-20,24,'#ffd23f',a3);
 var a4=fade('super',t,.6);if(a4>0)tagbox('A MIND FAR ABOVE THE TOP OF OUR STEP',540,1500,28,'#ff9a8a',a4);
 post(t,.3)}
`,
  games: `var LABELS=[{id:'t1',t:.4},{id:'bos',w:'bostrom',t:1.6},{id:'narrow',w:'narrow',t:7},{id:'chess',w:'chess',t:9.8},{id:'ago',w:'alphago',t:13},{id:'all',w:'everywhere',t:19}];
var MV=[[[4,1],[4,3]],[[4,6],[4,4]],[[6,0],[5,2]],[[1,7],[2,5]],[[5,0],[2,3]],[[6,7],[5,5]]],
 PC=[['p',[4,1]],['p',[3,1]],['p',[4,6]],['p',[3,6]],['n',[6,0]],['n',[1,7]],['b',[5,0]],['r',[0,0]],['r',[7,7]],['q',[3,0]],['k',[4,0]],['K',[4,7]],['Q',[3,7]],['b',[2,7]]];
function pieceAt(P,t){var s=P[1].slice(),h=0;for(var m=0;m<MV.length;m++){var m0=MV[m],t0=3+m*1.25;if(P[1][0]===m0[0][0]&&P[1][1]===m0[0][1]){var u=clamp((t-t0)/.9,0,1);s=[lerp(m0[0][0],m0[1][0],sm(u)),lerp(m0[0][1],m0[1][1],sm(u))];h=Math.sin(u*Math.PI)*1.1}}return{x:s[0]-3.5,z:s[1]-3.5,h:h}}
function renderPiece(ty,x,z,h,white){var col=white?[236,230,214]:[40,38,44],y=.12+h;mesh(cylF([x,y,z],[x,y+(ty==='p'?.45:ty==='r'?.8:.95),z],ty==='p'?.2:.28,10),{base:col,light:[-8,16,8],amb:.35,spec:.5,shin:20,closed:true});
 if(ty==='p'||ty==='b'||ty==='q'||ty==='k'||ty==='K'||ty==='Q')mesh(sphereF([x,y+(ty==='p'?.62:1.15),z],ty==='p'?.2:.24,5,8),{base:col,light:[-8,16,8],amb:.35,spec:.5,closed:true});
 if(ty==='n')mesh(boxF([x,y+.75,z],[.3,.5,.5]),{base:col,light:[-8,16,8],amb:.35,spec:.5,closed:true});if(ty==='r')mesh(boxF([x,y+.95,z],[.5,.18,.5]),{base:col,light:[-8,16,8],closed:true})}
function render(t){
 ctx.fillStyle='#05070f';ctx.fillRect(0,0,W,H);skyBG([10,14,30],[30,36,64]);
 var ca=-.35+t*.04;setCam([Math.sin(ca)*2.5+2,11.5,12.5],[2,0,.6],1250,540,880);
 mesh(planeF([0,-.05,0],[26,0,0],[0,0,18],10,8),{base:[40,52,86],dark:[8,10,24],k:.6,light:[0,10,8],amb:.35,spec:.5,dbl:true,edge:'rgba(120,160,255,.12)'});flush();
 var F1=[],F2=[];for(var i=0;i<8;i++)for(var j=0;j<8;j++){((i+j)%2?F1:F2).push({v:[[i-4,0,j-4],[i-3,0,j-4],[i-3,0,j-3],[i-4,0,j-3]],n:[0,1,0]})}
 var o={light:[-8,16,8],amb:.5,dbl:true};mesh(F1,{base:[190,160,120],...o});mesh(F2,{base:[90,60,40],...o});
 mesh(boxF([0,-.12,0],[8.6,.2,8.6]),{base:[50,30,20],light:[-8,16,8],closed:true});
 flush();
 for(var k=0;k<PC.length;k++){var P=PC[k],pa=pieceAt(P,t),ty=P[0].toLowerCase(),wh=P[0]===P[0].toLowerCase();renderPiece(ty,pa.x,pa.z,pa.h,wh)}
 flush();
 // go board
 var gx=11.5,gz=0.5;mesh(boxF([gx,-.05,gz],[8.2,.3,8.2]),{base:[214,170,100],light:[-8,16,8],amb:.5,closed:true,edge:'rgba(120,80,30,.6)'});
 for(var i=0;i<9;i++){line([gx-3.6+i*.9,.12,gz-3.6],[gx-3.6+i*.9,.12,gz+3.6],'rgba(40,24,10,.9)',1.6);line([gx-3.6,.12,gz-3.6+i*.9],[gx+3.6,.12,gz-3.6+i*.9],'rgba(40,24,10,.9)',1.6)}
 var GR=rng(5),n=Math.min(26,Math.floor(Math.max(0,t-11)*2.6));for(var s=0;s<n;s++){var ix=Math.floor(GR()*9),iz=Math.floor(GR()*9),w=s%2;mesh(cylF([gx-3.6+ix*.9,.14,gz-3.6+iz*.9],[gx-3.6+ix*.9,.3,gz-3.6+iz*.9],.34,14),{base:w?[240,240,240]:[24,24,28],light:[-8,16,8],amb:.35,spec:.7,shin:30,closed:true})}
 flush();
 txt('07 · WHAT IS SUPERINTELLIGENCE?',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a0=vis('bos',t,5.2);if(a0>0)tagbox('BOSTROM: FAR ABOVE HUMANS IN VIRTUALLY EVERY FIELD',540,330,22,'#ffffff',a0);
 var a1=vis('narrow',t,2.8);if(a1>0)tagbox('WE ALREADY HAVE NARROW VERSIONS',540,330,26,'#ffd23f',a1);
 var qc=proj([0,1.8,0]),qg=proj([gx,1.2,gz]),a2=vis('chess',t,3.2);if(a2>0&&qc)callout(qc.x,qc.y,qc.x-60,qc.y-190,'DEEP BLUE · 1997','BEAT THE WORLD CHESS CHAMPION',a2,'#9fe0ff');
 var a3=vis('ago',t,5.5);if(a3>0&&qg)callout(qg.x,qg.y,qg.x-30,qg.y-200,'ALPHAGO · 2016','BEAT A GO CHAMPION',a3,'#9fe8a8');
 var a4=fade('all',t,.6);if(a4>0)tagbox('ONLY GAMES. SUPER = EVERYTHING, EVERYWHERE',540,1500,26,'#ff9a8a',a4);
 post(t,.5)}
`,
  speed: `var LABELS=[{id:'t1',t:.4},{id:'mil',w:'million',t:3},{id:'min',w:'minute',t:9.6},{id:'trees',w:'trees',t:14}];
var TR=rng(33),TREES=[];for(var i=0;i<46;i++){var a=TR()*6.283,r=3+Math.sqrt(TR())*17;TREES.push({x:Math.cos(a)*r,z:Math.sin(a)*r,h:3.2+TR()*2.4,d:TR()*3.5,s:i+2})}
function render(t){
 var day=Math.sin(t*.9),dl=clamp(.5+day*.9,0,1);skyBG(mixc([6,10,30],[70,140,226],dl),mixc([14,20,50],[205,228,246],dl));
 setCam([Math.sin(t*.05)*12,6.5,15],[0,2.6,0],1100,540,900);
 var sunY=Math.max(.15,day)*220,LPs=[-120+Math.cos(t*.9)*60,sunY+20,100];
 groundTiles(0,0,26,12,mixc([30,50,36],[96,156,78],dl),mixc([26,46,32],[88,148,72],dl),LPs);flush();
 for(var i=0;i<TREES.length;i++){var T=TREES[i],g=sm((t*.85-T.d)/5.5);shadow(T.x,T.z,1.1*g,0);addTree(T.x,0,T.z,T.h,T.s,t,{scale:g,light:LPs,wind:.4})}
 shadow(0,0,.6,0);addPerson([0,0,0],.4,{lA:[.1,.1],rA:[.12,.1],bob:.012*Math.sin(t*1.3)},{shirt:[60,150,220],scale:1.25,light:LPs});
 flush();
 txt('08 · SPEED',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('mil',t,6);if(a0>0)tagbox('A MIND 1,000,000x FASTER',540,360,34,'#ffffff',a0);
 var a1=vis('min',t,4);if(a1>0)tagbox('1 YEAR OF THINKING ≈ 31 SECONDS',540,360,28,'#ffd23f',a1);
 var a2=fade('trees',t,.6);if(a2>0)tagbox('TO IT, WE LOOK LIKE TREES',540,360,30,'#9fe8a8',a2);
 var days=Math.floor(t*365/31.5);ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1460,860,110);ctx.strokeStyle='#4dd0ff';ctx.lineWidth=2;ctx.strokeRect(110,1460,860,110);ctx.restore();
 txt('REAL TIME: '+t.toFixed(0)+' S',140,1506,26,'#cfeaff','left',1);txt('FAST MIND: '+days+' DAYS OF THINKING',940,1506,26,'#4dd0ff','right',1);
 ctx.fillStyle='rgba(77,208,255,.25)';ctx.fillRect(140,1528,800,16);ctx.fillStyle='#4dd0ff';ctx.fillRect(140,1528,800*clamp(days/365,0,1),16);
 post(t,.3)}
`,
  clips: `var LABELS=[{id:'t1',t:.4},{id:'clips',w:'paperclips',t:3.2},{id:'rel',w:'relentless',t:6.6},{id:'forest',w:'forest',t:11.4},{id:'narrow',w:'narrow',t:16.4}];
var GR=[];for(var r=0;r<4;r++)for(var c=0;c<6;c++)GR.push([-7.5+c*3,-6+r*3,(r*6+c)+2]);
var ORD=[];for(var r=0;r<4;r++)for(var c=0;c<6;c++){var cc=(r%2)?5-c:c;ORD.push(r*6+cc)}
function tf(i){return 4.5+ORD.indexOf(i)*.5}
function clipShape(cx,cz,a,s,y){var P=[[-.5,-1],[.5,-1],[.5,.6],[-.3,.6],[-.3,-.6],[.1,-.6]],o=[];for(var i=0;i<P.length;i++){var x=P[i][0]*s,z=P[i][1]*s;o.push([cx+x*Math.cos(a)-z*Math.sin(a),y,cz+x*Math.sin(a)+z*Math.cos(a)])}for(var i=0;i<o.length-1;i++)line(o[i],o[i+1],'rgba(225,230,240,.95)',2.4)}
function render(t){
 daySky([86,150,222],[216,232,246]);setCam([0,15,20],[2.4,0,-1.5],900,540,900);
 groundTiles(0,0,26,12,[110,160,82],[102,152,76]);flush();
 var done=0;for(var i=0;i<GR.length;i++){var T=GR[i],p=clamp((t-tf(i))/.9,0,1);if(p>=1)done++;shadow(T[0],T[1],1*(1-sm(p)),0);addTree(T[0],0,T[1],4.2,T[2],t,{scale:1-sm(p),wind:1+p*8})}
 // harvester
 var cur=clamp(Math.floor((t-4)/.5),0,23),nx=GR[ORD[cur]],pv=GR[ORD[Math.max(0,cur-1)]],f=clamp(((t-4)/.5)-cur,0,1),hx=lerp(pv[0],nx[0],sm(f))-1.8,hz=lerp(pv[1],nx[1],sm(f))+.8;
 if(t<4){hx=-12;hz=-6}
 mesh(boxF([hx,1.1,hz],[2.6,1.5,2.2]),{base:[80,86,96],light:LP0,amb:.4,spec:.7,closed:true,edge:'rgba(255,255,255,.3)'});mesh(boxF([hx-.5,2.1,hz],[1.1,.8,1.4]),{base:[255,150,40],light:LP0,amb:.4,spec:.5,closed:true});
 mesh(cylF([hx+1.2,1.6,hz],[hx+2.6,2.2,hz],.18,8),{base:[200,205,215],light:LP0,closed:true});
 if(t>4&&t<4+24*.5){glowLine([hx+2.6,2.2,hz],[nx[0],2.2,nx[1]],[255,230,120],1.6,{a:.8})}
 // clip pile + loose clips
 var cnt=done,h=.2+cnt*.11;mesh(coneF([11,0,-1],[11,h,-1],1+cnt*.07,14),{base:[185,192,205],light:LP0,amb:.4,spec:.8,shin:20,closed:true});
 var CR=rng(4);for(var k=0;k<Math.min(70,cnt*4+(t>4?2:0));k++){var a=CR()*6.283,d=CR()*(1.2+cnt*.08);clipShape(11+Math.cos(a)*d,-1+Math.sin(a)*d*.9,CR()*6.283,.32,.05+CR()*h*.7)}
 flush();
 txt('09 · THE PAPERCLIP MACHINE',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var q=proj([hx,2.6,hz]),a1=vis('clips',t,4.8);if(a1>0)tagbox('GOAL: MAKE PAPERCLIPS',540,360,34,'#ffffff',a1);
 var a2=vis('rel',t,4);if(a2>0)tagbox('BRILLIANT AND RELENTLESS',540,360,32,'#ffd23f',a2);
 var a3=vis('forest',t,4.8);if(a3>0)tagbox('NOT EVIL. JUST VERY GOOD AT ONE THING',540,360,26,'#ffffff',a3);
 var a4=fade('narrow',t,.6);if(a4>0)tagbox('SMART + NARROW GOAL = DANGER',540,360,32,'#ff6a5a',a4);
 var n=Math.floor(done*480000+(t>4?(t-4)*2000:0));ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1470,860,100);ctx.strokeStyle='#cfd6e6';ctx.lineWidth=2;ctx.strokeRect(110,1470,860,100);ctx.restore();
 txt('PAPERCLIPS MADE',140,1512,24,'#cfd6e6','left',1);txt(n.toLocaleString('en-US'),940,1520,40,'#fff','right',1);txt('TREES LEFT: '+(24-done),540,1556,22,'#9fe8a8','center',1);
 post(t,.3)}
`,
  maze: `var LABELS=[{id:'t1',t:.4},{id:'agents',w:'agents',t:3.4},{id:'first',w:'first',t:5.4},{id:'second',w:'second',t:9.4},{id:'third',w:'third',t:13.4},{id:'fourth',w:'fourth',t:17.8}];
var M=['000100000','110101110','000000010','011111010','000001000','111101110','000000010','011111010','000000000'],CS=1.6,N=9;
function ctr(c,r){return[(c-4)*CS,0,(r-4)*CS]}
function wall(c,r){return c<0||r<0||c>=N||r>=N||M[r][c]==='1'}
var PATH=(function(){var q=[[0,0]],prev={'0,0':null},d=[[1,0],[-1,0],[0,1],[0,-1]];for(var i=0;i<q.length;i++){var p=q[i];if(p[0]===8&&p[1]===8)break;for(var k=0;k<4;k++){var c=p[0]+d[k][0],r=p[1]+d[k][1];if(wall(c,r)||prev[c+','+r]!==undefined)continue;prev[c+','+r]=p;q.push([c,r])}}var o=[],p=[8,8];while(p){o.unshift(p);p=prev[p[0]+','+p[1]]}return o})();
function cpos(s){var i=Math.min(PATH.length-2,Math.floor(s)),f=clamp(s-i,0,1),a=ctr(PATH[i][0],PATH[i][1]),b=ctr(PATH[i+1][0],PATH[i+1][1]);return V.lerp(a,b,f)}
var AS={x:0,z:0,vx:0,vz:0,last:-1};
function stepA(t){var t0=rev.first;if(t0===undefined)return ctr(0,0).slice();var tgt=ctr(8,8);if(AS.last<0){AS.x=ctr(0,0)[0]-.35;AS.z=ctr(0,0)[2]-.35;AS.last=t0}
 var dt=.033;while(AS.last<t){AS.last+=dt;var dx=tgt[0]-AS.x,dz=tgt[2]-AS.z,l=Math.hypot(dx,dz)||1,sp=2.2*dt;var nx=AS.x+dx/l*sp,nz=AS.z+dz/l*sp;var c1=Math.floor((nx+4.5*CS)/CS),r0=Math.floor((AS.z+4.5*CS)/CS),c0=Math.floor((AS.x+4.5*CS)/CS),r1=Math.floor((nz+4.5*CS)/CS);
  if(!wall(c1,r0))AS.x=nx;if(!wall(c0,r1))AS.z=nz;AS.x+=Math.sin(AS.last*40)*.006;AS.z+=Math.cos(AS.last*47)*.006}
 return[AS.x,0,AS.z]}
function render(t){
 ctx.fillStyle='#05080f';ctx.fillRect(0,0,W,H);skyBG([12,18,40],[34,46,84]);
 setCam([0,17.5,10],[0,0,-1.6],1000,540,880);
 mesh(planeF([0,-.02,0],[9,0,0],[0,0,9],9,9),{base:[70,90,130],dark:[14,18,34],k:.7,light:[0,14,6],amb:.45,dbl:true,edge:'rgba(150,190,255,.25)'});flush();
 var W3=[];for(var r=0;r<N;r++)for(var c=0;c<N;c++)if(M[r][c]==='1'){var p=ctr(c,r);W3=W3.concat(boxF([p[0],.6,p[2]],[CS*.96,1.2,CS*.96]))}
 mesh(W3,{base:[130,138,160],light:[-6,18,6],amb:.4,spec:.3,closed:true,edge:'rgba(220,235,255,.35)'});
 var g=ctr(8,8);mesh(cylF([g[0],0,g[2]],[g[0],2.3,g[2]],.06,6),{base:[230,230,235],closed:true});mesh(planeF([g[0]+.4,2,g[2]],[.4,0,0],[0,.3,0],2,1),{base:[230,60,50],light:LP0,amb:.8,dbl:true});glow((proj([g[0],1.2,g[2]])||{x:0}).x,(proj([g[0],1.2,g[2]])||{y:0}).y,90,[255,90,70],.4);
 // agents
 var pa=stepA(t),pb=ctr(0,0),tc=rev.third===undefined?0:(t-rev.third)*3.1,pc=tc<=0?ctr(0,0):cpos(Math.min(PATH.length-1.001,tc)),td=rev.fourth===undefined?0:clamp((t-rev.fourth)/3.4,0,1),pd=V.lerp(ctr(0,0),ctr(8,8),sm(td));
 pb=[pb[0]+.35,0,pb[2]-.35];pc=[pc[0]-.35,0,pc[2]+.35];pd=[pd[0]+.35*(1-td),Math.sin(td*Math.PI)*3.2+.9*(td>0?1:0),pd[2]+.35*(1-td)];
 var ag=[[pa,[255,80,70],.35],[pb,[80,150,255],.35],[pc,[90,230,120],.35],[pd,[255,205,60],.35]];
 for(var i=0;i<4;i++){var P=ag[i][0],R=ag[i][2];shadow(P[0],P[2],.4,0);mesh(sphereF([P[0],P[1]+R,P[2]],R,7,10),{base:ag[i][1],light:[-6,18,6],amb:.35,spec:.9,shin:16,closed:true});var q=proj([P[0],P[1]+R,P[2]]);if(q)glow(q.x,q.y,50,ag[i][1],.35)}
 flush();
 txt('10 · FOUR AGENTS, ONE GOAL',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a0=vis('agents',t,2.4);if(a0>0)tagbox('SAME GOAL: REACH THE FLAG',540,360,32,'#ffffff',a0);
 var nm=[['first','DETERMINED, NOT SMART','PUSHES INTO THE WALL','#ff8a7a'],['second','SMART, NOT DETERMINED','WAITS','#9fc4ff'],['third','SMART + DETERMINED','FINDS THE PATH','#9fe8a8'],['fourth','CHANGES THE RULES','FLIES OVER','#ffe27a']];
 for(var i=0;i<4;i++){var a=fade(nm[i][0],t,.5),P=ag[i][0],q=proj([P[0],P[1]+.7,P[2]]);if(a>0&&q){var ox=i%2?-120:120,oy=i<2?-170:170;callout(q.x,q.y,q.x+ox,q.y+oy,nm[i][1],nm[i][2],a,nm[i][3])}}
 if(rev.second!==undefined){var q=proj([pb[0],1.4,pb[2]]),a=fade('second',t,.5);if(q){ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#9fc4ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x+30,q.y-26,5,0,6.283);ctx.stroke();ctx.beginPath();ctx.ellipse(q.x+60,q.y-70,52,30,0,0,6.283);ctx.stroke();for(var k=0;k<3;k++){ctx.fillStyle='#9fc4ff';ctx.beginPath();ctx.arc(q.x+38+k*22,q.y-70,5,0,6.283);ctx.fill()}ctx.restore()}}
 post(t,.4)}
`,
  coffee: `var LABELS=[{id:'t1',t:.4},{id:'goal',w:'goal',t:1.2},{id:'on',w:'switched',t:3.8},{id:'res',w:'resources',t:5.6},{id:'smart',w:'smarter',t:7.2},{id:'dead',w:'dead',t:12},{id:'russ',w:'russell',t:9.6}];
function render(t){
 ctx.fillStyle='#10131c';ctx.fillRect(0,0,W,H);skyBG([34,38,52],[52,58,76]);
 setCam([1.6,3.4,8.4],[0,1.2,-1.2],1250,540,900);
 var LPi=[3,8,6];
 mesh(planeF([0,0,-1],[9,0,0],[0,0,6],9,6),{base:[168,126,86],dark:[40,28,18],k:.9,light:LPi,amb:.4,spec:.3,dbl:true,edge:'rgba(70,45,25,.35)'});
 mesh(planeF([0,2.6,-7],[9,0,0],[0,2.6,0],1,1),{base:[200,205,215],light:LPi,amb:.55,dbl:true});flush();
 mesh(boxF([-6,.55,-5.3],[2.2,1.1,1.2]),{base:[90,96,108],light:LPi,amb:.4,spec:.4,closed:true,edge:'rgba(255,255,255,.2)'});
 mesh(boxF([4.4,.4,-.8],[3.2,.8,1.4]),{base:[70,110,160],light:LPi,amb:.4,closed:true});mesh(boxF([4.4,1.0,-1.45],[3.2,1.0,.4]),{base:[70,110,160],light:LPi,amb:.4,closed:true});
 mesh(boxF([1.8,.3,-.4],[1.6,.6,1.0]),{base:[120,86,56],light:LPi,amb:.4,closed:true});
 // wall switch
 var sw=fade('on',t,.6),pulse=.6+.4*Math.sin(t*4);mesh(boxF([-1,1.6,-6.9],[.5,.8,.15]),{base:[230,60,50],light:LPi,amb:.5,spec:.5,closed:true,edge:'#fff'});
 // human on the sofa
 addPerson([4.4,0,-.4],-.35,{hip:.5,lL:[1.5,1.5],rL:[1.5,1.5],lA:[.5,.9],rA:[.6,1.0],lean:.05},{shirt:[230,200,90],hair:[60,45,35],scale:1,light:LPi});
 // robot carrying a cup
 var u=clamp((t-.8)/10,0,1),rx=lerp(-5,2.6,sm(u)),walking=u>0&&u<1;
 var pr=addPerson([rx,0,0],Math.PI/2,walking?{lL:walkPose(t*5,.8).lL,rL:walkPose(t*5,.8).rL,lA:[-.35*Math.sin(t*5),.2],rA:[1.15,1.0],lean:.04,bob:.02*Math.abs(Math.sin(t*5))}:{rA:[1.1,1.0],lA:[.1,.1]},{shirt:[150,162,180],pants:[100,112,130],skin:[190,200,214],hair:[70,84,110],scale:1.05,light:LPi});
 mesh(cylF(V.add(pr.hand,[0,-.05,0]),V.add(pr.hand,[0,.12,0]),.05,10),{base:[250,250,250],light:LPi,amb:.5,spec:.6,closed:true});mesh(cylF(V.add(pr.hand,[0,.11,0]),V.add(pr.hand,[0,.125,0]),.045,10),{base:[90,52,30],emissive:true,closed:true});
 var rq=proj(V.add(pr.head,[0,.35,0])),sq=proj([-1,1.6,-6.8]);
 flush();
 if(sq&&sw>0)glow(sq.x,sq.y,100*pulse+30,[255,70,60],.5*sw);
 txt('11 · WHATEVER THE GOAL…',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a0=vis('goal',t,3);if(a0>0)tagbox('GOAL: DELIVER THE COFFEE',540,360,32,'#ffffff',a0);
 var a1=vis('on',t,2.6);if(a1>0)tagbox('SUB-GOAL 1: STAY SWITCHED ON',540,360,30,'#ff9a8a',a1);
 var a2=vis('res',t,1.9);if(a2>0)tagbox('SUB-GOAL 2: COLLECT RESOURCES',540,360,28,'#ffd23f',a2);
 var a3=vis('smart',t,2.4);if(a3>0)tagbox('SUB-GOAL 3: GET SMARTER',540,360,30,'#9fe8a8',a3);
 var a4=vis('russ',t,3.6);if(a4>0)tagbox('STUART RUSSELL, AI RESEARCHER',540,360,26,'#cfd6e6',a4);
 var a5=fade('dead',t,.5);if(a5>0)tagbox('"YOU CAN\\'T FETCH THE COFFEE IF YOU\\'RE DEAD"',540,360,24,'#ff6a5a',a5);
 post(t,.4)}
`,
  snow: `var LABELS=[{id:'t1',t:.4},{id:'imp',w:'improve',t:1.8},{id:'design',w:'design',t:5.4},{id:'int',w:'interest',t:9},{id:'nobody',w:'nobody',t:12.4},{id:'seri',w:'seriously',t:16}];
var SH=function(x,z){return Math.max(0,13-.34*(x+16))+.4*Math.sin(x*.4)*Math.exp(-z*z/90)},TF=null;
function bx(t){return -14+.5*1.15*t*t}
function render(t){
 daySky([116,164,226],[224,236,250]);
 var X=Math.min(bx(t),24);setCam([X-6.5,SH(X,0)+6.5,15],[X+2.5,SH(X,0)+1,0],1100,540,900);
 if(!TF)TF=terrainF(SH,-24,34,-14,14,40);
 bandMesh(TF,[{lo:-1,hi:.6,col:[100,156,84]},{lo:.6,hi:20,col:[244,247,252],amb:.6}]);
 flush();
 for(var k=0;k<26;k++){var x=-18+k*2.1,z=(k%2?-1:1)*(5+(k%3)*1.6);addTree(x,SH(x,z),z,3.2+(k%3)*.5,k+5,t,{wind:.4})}
 var dist=Math.max(0,X+14),r=Math.min(3.4,.35*Math.exp(.095*dist)),y=SH(X,0)+r*.9;
 for(var i=0;i<40;i++){var x0=-14+i*.9;if(x0>X)break;line([x0,SH(x0,0)+.03,-.6*Math.min(1.5,.4+x0*.0+.4)],[x0+.9,SH(x0+.9,0)+.03,-.6*Math.min(1.5,.4+x0*.0+.4)],'rgba(150,170,200,.7)',2)}
 shadow(X,0,r*1.1,SH(X,0));mesh(sphereF([X,y,0],r,8,12,.12,3),{base:[246,248,255],light:LP0,amb:.55,spec:.2,closed:true,edge:'rgba(160,180,215,.5)'});
 for(var k=0;k<5;k++){var a=k*1.3+dist/r;mesh(sphereF([X+Math.cos(a)*r*.92,y+Math.sin(a)*r*.92,r*.45],r*.14,4,6),{base:[150,165,195],light:LP0,closed:true})}
 flush();
 txt('12 · THE SNOWBALL',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('imp',t,3.4);if(a0>0)tagbox('A MIND THAT CAN IMPROVE ITSELF',540,360,28,'#ffffff',a0);
 var a1=vis('design',t,3.4);if(a1>0)tagbox('SMARTER MINDS DESIGN SMARTER MINDS',540,360,26,'#ffd23f',a1);
 var a2=vis('int',t,3);if(a2>0)tagbox('LIKE COMPOUND INTEREST',540,360,32,'#9fe8a8',a2);
 var a3=vis('nobody',t,3.4);if(a3>0)tagbox('NOBODY KNOWS IF IT WORKS LIKE THIS',540,360,28,'#ff9a8a',a3);
 var a4=fade('seri',t,.6);if(a4>0)tagbox('BUT IT\\'S TAKEN SERIOUSLY',540,360,30,'#ffffff',a4);
 var mult=Math.min(99999,Math.round(Math.exp(.09*dist*3)));ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1470,860,100);ctx.strokeStyle='#4dd0ff';ctx.lineWidth=2;ctx.strokeRect(110,1470,860,100);ctx.restore();
 txt('SMARTNESS (SCHEMATIC)',140,1512,22,'#9fe0ff','left',1);txt('×'+mult.toLocaleString('en-US'),940,1520,42,'#fff','right',1);ctx.fillStyle='rgba(77,208,255,.25)';ctx.fillRect(140,1540,800,14);ctx.fillStyle='#4dd0ff';ctx.fillRect(140,1540,800*clamp(r/3.4,0,1),14);
 post(t,.3)}
`,
  midas: `var LABELS=[{id:'t1',t:.4},{id:'midas',w:'midas',t:1.4},{id:'touch',w:'touched',t:7},{id:'trees',w:'trees',t:11},{id:'exact',w:'exactly',t:9.6},{id:'mean',w:'mean',t:17}];
var TP=[[-4,2],[-1,-1.8],[2,2.2],[5,-1.6],[8,1.4]],T0=4.2,DT=1.9;
function gl(i,t){return sm((t-(T0+i*DT+.9))/1.2)}
function render(t){
 daySky([96,150,220],[224,236,248]);setCam([1.5,5.6,14],[2,1.4,0],1000,540,900);
 groundTiles(0,0,24,12,[110,160,82],[102,152,76]);flush();
 for(var k=0;k<14;k++){addTree(-14+k*2.4,0,-9-(k%3)*1.5,3.6,k+60,t,{wind:.5})}
 for(var i=0;i<TP.length;i++){var g=gl(i,t);shadow(TP[i][0],TP[i][1],1.1,0);addTree(TP[i][0],0,TP[i][1],4.2,i*3+1,t,{gold:g,wind:.5})}
 // king walks, touching the trees one by one
 var kx=lerp(-7,9.5,clamp((t-.8)/(T0+4*DT+2.6-.8),0,1)),touch=-1;for(var i=0;i<TP.length;i++){var ti=T0+i*DT;if(t>ti&&t<ti+DT)touch=i}
 var kz=touch>=0?TP[touch][1]-1.4:0,ph=t*4.5;
 var pose=touch>=0?{rA:[1.35,.15],lA:[.1,.2],lL:[0,0],rL:[0,0]}:walkPose(ph,.8);
 shadow(kx,kz,.6,0);var K=addPerson([touch>=0?TP[touch][0]-.2:kx,0,kz],touch>=0?0:Math.PI/2,pose,{shirt:[130,40,110],pants:[90,30,70],hair:[200,180,120],crown:1,scale:1.15});
 // fruit table: cup + apple turn gold
 var tg=sm((t-12.2)/1.6);mesh(boxF([4,.55,5],[2,.12,1.2]),{base:[130,90,56],light:LP0,closed:true});for(var q=0;q<4;q++)mesh(cylF([3.5,.1,4.6],[3.5,.55,4.6],.07,6),{base:[110,76,46],light:LP0,closed:true});
 mesh(cylF([3.5,.62,5],[3.5,.95,5],.22,12),{base:mixc([250,250,250],[255,205,60],tg),light:LP0,amb:.4,spec:.9*tg,shin:18,closed:true});
 mesh(sphereF([4.4,.78,5],.2,5,8),{base:mixc([220,60,50],[255,205,60],tg),light:LP0,amb:.4,spec:.9*tg,closed:true});
 // the daughter turns to gold
 var dg=sm((t-14.4)/1.8),cg=function(c){return mixc(c,[255,205,60],dg)};
 addPerson([8,0,4.2],-2.4,{lA:[.1,.1],rA:[1.1,.4]},{shirt:cg([240,130,170]),pants:cg([90,120,200]),skin:cg([228,184,150]),hair:cg([110,70,40]),scale:.72});
 flush();
 for(var i=0;i<TP.length;i++){if(touch===i){var q=proj([TP[i][0],1.6,TP[i][1]]);if(q)glow(q.x,q.y,170,[255,215,80],.7)}}
 txt('13 · THE MIDAS PROBLEM',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('midas',t,4.6);if(a0>0)tagbox('KING MIDAS WISHED ...',540,360,34,'#ffffff',a0);
 var a1=vis('touch',t,3);if(a1>0)tagbox('"EVERYTHING I TOUCH TURNS TO GOLD"',540,360,28,'#ffd23f',a1);
 var a2=vis('exact',t,4.6);if(a2>0)tagbox('HE GOT EXACTLY WHAT HE ASKED FOR',540,360,28,'#ffffff',a2);
 var a3=vis('trees',t,5.4);if(a3>0)tagbox('FOOD. TREES. EVEN HIS DAUGHTER.',540,360,28,'#ffd23f',a3);
 var a4=fade('mean',t,.6);if(a4>0)tagbox('WHAT WE SAY ≠ WHAT WE MEAN',540,360,34,'#ff6a5a',a4);
 post(t,.3)}
`,
  archer: `var LABELS=[{id:'t1',t:.4},{id:'fix',w:'fix',t:.9},{id:'aim',w:'aim',t:5.2},{id:'strong',w:'stronger',t:8.4},{id:'align',w:'alignment',t:12.6},{id:'want',w:'want',t:16}];
var SHOTS=[{id:'aim',v:60,th:7.5,tag:'SHOT 1: AIM 4° HIGH'},{id:'strong',v:95,th:7.5,tag:'SHOT 2: STRONGER, SAME AIM'},{id:'align',v:60,th:3.44,tag:'SHOT 3: AIM CHECKED FIRST'}],X0=-21.4,TX=22,TY=1.5,G=9.8;
function pos(sh,tau){var th=sh.th*Math.PI/180;return[X0+sh.v*Math.cos(th)*tau,TY+sh.v*Math.sin(th)*tau-.5*G*tau*tau,Math.sin(tau*.7)*.0+.02*tau]}
function flightEnd(sh){var tau=0,prev=pos(sh,0);for(var i=0;i<6000;i++){tau+=.005;var p=pos(sh,tau);if(prev[0]<TX&&p[0]>=TX&&Math.abs(p[1]-TY)<1.9)return{tau:tau,hit:true,p:p};if(p[1]<=.05)return{tau:tau,hit:false,p:p};prev=p}return{tau:tau,hit:false,p:pos(sh,tau)}}
var FE=SHOTS.map(flightEnd);
function render(t){
 daySky([96,150,220],[224,236,248]);var ax=-12;for(var s=0;s<3;s++){var tt=rev[SHOTS[s].id];if(tt!==undefined&&t>tt+.4){var fe0=FE[s],tau0=Math.min((t-tt-.4)*.55,fe0.tau);ax=Math.max(ax,pos(SHOTS[s],tau0)[0])}}var cxm=clamp(ax*.8,-12,13);setCam([cxm,6.5,30],[cxm+3,2.2,0],1250,540,900);
 groundTiles(0,0,40,16,[110,160,82],[102,152,76]);flush();
 for(var k=0;k<18;k++){addTree(-34+k*4,0,-12-(k%3)*3,6.5,k+80,t,{wind:.4})}
 // target
 mesh(boxF([TX+.4,.6,0],[.3,1.2,.3]),{base:[110,80,50],light:LP0,closed:true});
 var rc=[[2.0,[245,245,245]],[1.6,[30,30,36]],[1.2,[60,130,220]],[.8,[230,60,50]],[.4,[255,205,60]]];for(var i=0;i<5;i++)mesh(cylF([TX+.3+i*.01,TY,0],[TX+.5+i*.01,TY,0],rc[i][0],24),{base:rc[i][1],light:LP0,amb:.7,closed:true});
 // archer (draws and releases)
 var rel=-1;for(var s=0;s<3;s++){var tt=rev[SHOTS[s].id];if(tt!==undefined&&t>=tt)rel=s}
 var pull=rel>=0?clamp(1-(t-rev[SHOTS[rel].id])/.5,0,1):0;var lastT=rel>=0?rev[SHOTS[rel].id]:-9,draw=t-lastT<.5?pull:(rel<2?clamp((t-lastT-3.5)/.6,0,1):0);
 var P=addPerson([-22.2,0,0],Math.PI/2,{lA:[1.5,.1],rA:[1.1+.3*(1-draw),.3+1.2*draw],lL:[.05,0],rL:[-.05,0],lean:-.05},{shirt:[60,150,90],hair:[40,30,25],scale:1.9,light:LP0});
 var bow=P.hand2||P.hand;
 // flights
 for(var s=0;s<3;s++){var tt=rev[SHOTS[s].id];if(tt===undefined)continue;var tau=Math.max(0,(t-tt-.4)*.55),fe=FE[s];tau=Math.min(tau,fe.tau);var pp=pos(SHOTS[s],tau),pn=pos(SHOTS[s],tau+.02),d=V.norm(V.sub(pn,pp));
  var n=24;for(var k=0;k<n;k++){var a=pos(SHOTS[s],tau*k/n),b=pos(SHOTS[s],tau*(k+1)/n);line(a,b,rgba(s===2?[120,255,160]:[255,150,120],.75),2.6,{add:1})}
  mesh(cylF(V.sub(pp,V.mul(d,1.9)),pp,.09,6),{base:[230,225,210],light:LP0,closed:true});mesh(coneF(pp,V.add(pp,V.mul(d,.45)),.17,6),{base:[120,125,135],light:LP0,closed:true});
  if(tau>=fe.tau-.001){var e=fe.p;glow((proj(e)||{x:0}).x,(proj(e)||{y:0}).y,fe.hit?120:70,fe.hit?[120,255,160]:[255,150,120],.7)}}
 flush();
 txt('14 · AIM BEFORE POWER',60,200,26,'#1d3557','left',fade('t1',t,.6));
 var a0=vis('fix',t,4);if(a0>0)tagbox('THE FIX ISN\\'T A WEAKER MIND',540,360,32,'#ffffff',a0);
 var a1=vis('aim',t,3);if(a1>0)tagbox('CHECK THE AIM BEFORE YOU PULL',540,360,30,'#ffd23f',a1);
 var a2=vis('strong',t,4);if(a2>0)tagbox('A STRONGER BOW JUST MISSES FARTHER',540,360,28,'#ff9a8a',a2);
 var a3=vis('align',t,3.4);if(a3>0)tagbox('ALIGNMENT: WANT WHAT WE WANT',540,360,30,'#9fe8a8',a3);
 var a4=fade('want',t,.6);if(a4>0)tagbox('...BEFORE IT\\'S POWERFUL',540,360,32,'#ffffff',a4);
 for(var s=0;s<3;s++){var tt=rev[SHOTS[s].id];if(tt!==undefined&&t>tt+.2){var fe=FE[s],a=clamp((t-tt-.2)/.4,0,1);tagbox((s+1)+'. '+SHOTS[s].tag+(fe.hit?': HIT':': MISS, LANDS '+Math.round(fe.p[0]-X0)+' M OUT'),540,1450+s*56,21,fe.hit?'#9fe8a8':'#ff9a8a',a)}}
 post(t,.3)}
`,
  end: `var LABELS=[{id:'t1',t:.4},{id:'q',w:'superintelligent',t:2},{id:'no',w:'no',t:4.2},{id:'drive',w:'drive',t:5.4},{id:'past',w:'past',t:9.8},{id:'what',w:'pursuing',t:14.6},{id:'sub',w:'subscribe',t:17.4}];
var NR=rng(9),ND=[],ED=[],ST=mkStars(7,900),CEN=[0,46,-95];
for(var i=0;i<130;i++){var a=NR()*6.283,b=Math.acos(NR()*2-1),r=34*Math.cbrt(NR());ND.push([CEN[0]+r*Math.sin(b)*Math.cos(a),CEN[1]+r*Math.cos(b)*.8,CEN[2]+r*Math.sin(b)*Math.sin(a)])}
for(var i=0;i<ND.length;i++)for(var j=i+1;j<ND.length;j++)if(V.len(V.sub(ND[i],ND[j]))<13)ED.push([i,j]);
var HF=function(x,z){return 2.2*Math.exp(-(x*x+z*z)/160)}, TF=null;
function render(t){
 var rise=sm(t/18);skyBG(mixc([22,24,70],[40,60,140],rise),mixc([255,150,90],[255,205,150],rise));
 STAR_R=900;setCam([0,3.2,7.5],[0,lerp(7,11,rise),-45],1050,540,900);ctx.globalAlpha=.5*(1-rise);drawStars(ST,t);ctx.globalAlpha=1;
 glow(540,1000,700,[255,200,120],.5);
 if(!TF)TF=terrainF(HF,-30,30,-30,30,26);
 bandMesh(TF,[{lo:-1,hi:20,col:[56,104,60],amb:.5}],[40,60,-80]);flush();
 for(var k=0;k<24;k++){var a=k*2.4,r=9+(k%6)*3.2,x=Math.cos(a)*r,z=-Math.abs(Math.sin(a))*r-3;addTree(x,HF(x,z),z,3.4+(k%3)*.6,k+9,t,{light:[40,60,-80]})}
 shadow(0,0,.7,HF(0,0));addPerson([0,HF(0,0),0],Math.PI,{lA:[.1,.1],rA:[.08,.1],bob:.01*Math.sin(t)},{shirt:[240,160,40],scale:1.1,light:[40,60,-80]});
 // goal flag in the distance
 mesh(cylF([-16,0,-42],[-16,6,-42],.1,6),{base:[230,230,235],closed:true});mesh(planeF([-15,5.4,-42],[1.2,0,0],[0,.8,0],2,1),{base:[230,60,50],light:[40,60,-80],amb:.9,dbl:true});
 // the huge mind: a glowing network
 var br=.35+.65*sm(age('past',t)/2);ctx.save();ctx.globalCompositeOperation='lighter';
 for(var e=0;e<ED.length;e++){var A=ND[ED[e][0]],B=ND[ED[e][1]],pa=proj(A),pb=proj(B);if(!pa||!pb)continue;ctx.strokeStyle='rgba(120,210,255,'+(.16*br*(.7+.3*Math.sin(t*2+e)))+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);ctx.stroke()}
 for(var i=0;i<ND.length;i++){var p=proj(ND[i]);if(!p)continue;var pl=.5+.5*Math.sin(t*2.2+i);var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,26*br+8);g.addColorStop(0,'rgba(190,235,255,'+(.8*br*(.5+.5*pl))+')');g.addColorStop(1,'rgba(120,200,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,26*br+8,0,6.283);ctx.fill()}ctx.restore();
 flush();
 post(t,.4);
 txt('15 · THE VERDICT',60,200,26,'#cfe0ff','left',fade('t1',t,.6));
 var a1=vis('q',t,1.9);if(a1>0)tagbox('IS A HYPER-DETERMINED PERSON SUPERINTELLIGENT?',540,360,24,'#ffffff',a1);
 var a2=vis('no',t,1.8);if(a2>0)tagbox('NO.',540,360,60,'#ff6a5a',a2);
 var a3=vis('drive',t,4.2);if(a3>0)tagbox('A STRONG DRIVE IN A HUMAN-SIZED MIND',540,360,26,'#ffd23f',a3);
 var a4=vis('past',t,4.6);if(a4>0)tagbox('SUPERINTELLIGENCE: A MIND FAR PAST OURS',540,360,26,'#9fe0ff',a4);
 var a5=fade('what',t,.7);if(a5>0)big('SMART AND DETERMINED...',540,1180,56,'#4dd0ff',a5*(1-fade('sub',t,.4)*.6)),txt('AT PURSUING WHAT?',540,1260,46,'#ffffff','center',a5);
 var a6=fade('sub',t,.6);if(a6>0){ctx.save();ctx.globalAlpha=a6;ctx.fillStyle='#e63946';ctx.fillRect(300,1380,480,110);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(300,1380,480,110);ctx.restore();big('SUBSCRIBE',540,1455,62,'#ff9aa2',a6)}
}
`,
};

// ── cinematic scene wrapper: one <canvas>, 3D drawn in JS, driven by apexframe ──
function cinematicScene(code) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{width:1080px;height:1920px;overflow:hidden;background:#000}
  canvas{position:absolute;left:0;top:0;width:1080px;height:1920px}
</style></head><body><canvas id="c" width="1080" height="1920"></canvas>
<script>${ENGINE3D}
${COMMON3D}
${PEOPLE3D}
${code}
boot();
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}

const ORDER = ['hook', 'river', 'boulder', 'dials', 'ants', 'stairs', 'games', 'speed', 'clips', 'maze', 'coffee', 'snow', 'midas', 'archer', 'end'];
const TRANS = ['fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade', 'wipe-up', 'fade'];

module.exports = {
    output: { title: 'superintelligence-explained', format: 'portrait', fps: 30, crf: 23, preset: 'medium' },
    defaults: { voice: 'am_adam', speed: 0.94, transition: 'fade', transitionDuration: 0.3 },
    scenes: ORDER.map((k, i) => scene('#000', TTS[k], cinematicScene(CODE[k]), TRANS[i])),
};
