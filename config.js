// config.space-elevator.js
// "Could We Build a Space Elevator?" — APEX Video Engine config
// 16 scenes, every one a cinematic 3D set piece (CPU-only canvas 3D, no WebGL), word-synced via apexframe.

const scene = (bg, tts, layer, transition = 'fade') => ({
    transition, tts: { text: tts, pauseAfter: .25 }, captions: false,
    layers: [{ type: 'background', color: bg }, layer]
});

// ── narration (one entry per scene) ─────────────────────────────
const TTS = {
  "hook": "What if you could take an elevator to space? No rocket, no fire. Just a cable running from the ground to thirty-six thousand kilometers up, and a ride that takes about a week. It sounds like science fiction, but the physics already works. Here's how you'd build it.",
  "rocket": "First, why bother? Rockets are brutal. About ninety percent of a rocket at liftoff is fuel, and you throw most of it away on the way up. Getting one kilogram to orbit costs thousands of dollars. We burn a skyscraper of fuel to lift a few people.",
  "tower": "The idea is older than the airplane. In eighteen ninety-five, Tsiolkovsky looked at the Eiffel Tower and imagined one reaching space. But a tower that tall would crush itself, because it has to push up against gravity. A cable doesn't push. It hangs.",
  "geo": "Here's the trick. About thirty-six thousand kilometers above the equator, a satellite circles the Earth once a day, exactly matching the spin. From the ground, it just hovers. Lower a cable from that satellite, and it dangles all the way down.",
  "cw": "But a cable hanging from orbit would be pulled down. So it keeps going, out to about a hundred thousand kilometers, with a counterweight on the end. Like a ball swung on a string, the spin keeps the whole thing taut.",
  "steel": "Problem one: strength. The cable has to hold its own weight across the whole span, so it must be thickest in the middle. With steel, the middle would need to be ten to the eighty-third power times thicker than the bottom. With Kevlar, hundreds of millions of times. Not happening.",
  "cnt": "Carbon nanotubes might save us. They're sheets of carbon rolled into tubes, one atom thick, and in theory about a hundred times stronger than steel for the same weight. With nanotubes, the cable only needs to be a few times thicker in the middle. The catch: so far we can only make short threads.",
  "climb": "The elevator car is a climber. It grips the cable with rollers and drives itself up on electric motors, powered by lasers or sunlight beamed from the ground. At two hundred kilometers an hour, the trip to geostationary orbit takes about a week.",
  "anchor": "The base would be a floating platform on the equator, in a calm patch of ocean, where hurricanes basically never form and lightning is rare. If a storm or a piece of space junk heads toward the cable, the platform can sail out of the way.",
  "debris": "Problem two: junk. Thousands of satellites and tens of thousands of tracked pieces of debris circle Earth, and the cable crosses every low orbit. The base can dodge the big ones, and the cable would be armored and built to take hits. But it's a risk that never goes away.",
  "sway": "Problem three: the wobble. When a climber rises, Earth's spin tugs it sideways, and that pushes on the cable like plucking a guitar string. Engineers would time the climbers and tune the counterweight to damp the swing. Otherwise, a small shake could grow into a big one.",
  "rad": "Problem four: the environment. Down low, atomic oxygen eats carbon. Higher up, the Van Allen radiation belts would cook electronics and people, and a slow climber spends days inside them. Passengers would need heavy shielding, which makes the climber heavier.",
  "cost": "Now the payoff. Lifting one kilogram to geostationary orbit takes about sixteen kilowatt-hours of electricity. That's a couple of dollars of power. Even if the real system is ten times worse, it's still more than a hundred times cheaper than a rocket. Space becomes freight, not adventure.",
  "sling": "And the top is a slingshot. Let go of a payload above about forty-seven thousand kilometers, and it escapes Earth for good. From the tip of the cable, it leaves fast enough to head toward Mars with no rocket burn at all. The spin of the planet does the work.",
  "moon": "So why don't we have one? No cable material, no budget, and no insurance company on Earth. But the Moon is easier. Low gravity means studies suggest a lunar elevator could be made from fibers we already have. It could be the place to start.",
  "end": "So, can we build a space elevator? Not today. The physics works, the engineering is brutal, and the missing piece is one material. But if we ever make a cable of nanotubes a hundred thousand kilometers long, reaching space stops being a launch and becomes a commute. Subscribe for more."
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

// ── shared 3D helpers: Earth with continents + night lights, Moon, lofted tubes, glow lines ──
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

// ── scene code: each defines LABELS (word triggers) and render(t) ──
const CODE = {
  hook: `STAR_R=1e10;
var LABELS=[{id:'t1',t:.4},{id:'elev',w:'elevator',t:1},{id:'cable',w:'cable',t:5.2},{id:'week',w:'week',t:10.4},{id:'phys',w:'physics',t:15.5}];
var ST=mkStars(5,1800),RE=6.371e6,SUN=[-.55,.25,.8];
var U0=5.2,U1=17.5;
function render(t){
 var E=.4+t*.012,u=sm((t-U0)/(U1-U0)),a=3*Math.pow(5.2e7/3,u),
 base=[Math.cos(E),0,Math.sin(E)],east=[-Math.sin(E),0,Math.cos(E)],north=[0,1,0],C=[0,0,0];
 var skyAmt=Math.pow(clamp(1-a/1.2e5,0,1),1.5);
 skyBG(mixc([0,0,8],[16,48,128],skyAmt),mixc([0,0,8],[150,196,236],skyAmt));
 var P0=V.mul(base,RE+3),el=lerp(20,82,sm(t/5.2))*Math.PI/180;
 var look=V.add(V.mul(base,Math.sin(el)),V.mul(east,-Math.cos(el)));
 var tgtG=V.add(V.add(P0,V.mul(east,80*(1-sm(u*8)))),V.mul(look,4e4)),camDirEnd=V.norm(V.add(V.add(base,V.mul(east,-.9)),[0,.45,0]));
 var dir=u<=0?base:V.norm(V.lerp(base,camDirEnd,sm(u*1.15)));
 var cp=V.add(V.mul(dir,RE+a),V.mul(east,80*(1-sm(u*8))));
 var tgt=V.lerp(tgtG,V.mul(base,RE*.5),sm((u-.04)/.55));
 var upv=V.norm(V.lerp(base,[0,1,0],sm(u*3)));
 setCam(cp,tgt,1150,540,900,upv);
 ctx.globalAlpha=1-skyAmt;drawStars(ST,t);ctx.globalAlpha=1;
 if(a>2e4)addEarth(C,RE,E,SUN);
 if(a<2e4){
  mesh(planeF(V.add(P0,V.mul(base,-.5)),V.mul(east,3000),V.mul(north,3000),24,24),{base:[20,70,130],dark:[4,18,40],k:.8,light:V.add(P0,[-4e4,6e3,2e4]),amb:.25,spec:.9,shin:12,dbl:true,edge:'rgba(120,180,255,.12)',edgeW:1});
  mesh(cylF(V.add(P0,V.mul(base,-5)),V.add(P0,V.mul(base,1)),38,20),{base:[175,180,190],light:V.add(P0,[-100,300,200]),amb:.25,spec:.4,closed:true,edge:'rgba(255,255,255,.25)'});
  for(var k=0;k<4;k++){var an=k*Math.PI/2+.7,off=V.add(V.mul(east,Math.cos(an)*30),V.mul(north,Math.sin(an)*30));mesh(cylF(V.add(P0,V.add(off,V.mul(base,-14))),V.add(P0,V.add(off,V.mul(base,0))),7,12),{base:[200,205,215],light:V.add(P0,[-100,300,200]),amb:.25,spec:.5,closed:true})}}
 glowLine(V.add(P0,V.mul(base,1)),V.mul(base,RE+6.6*RE),[150,210,255],2.4);
 flush();
 post(t,.5);
 txt('01 · A RIDE TO SPACE',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var ae=vis('elev',t,4);if(ae>0)tagbox('NO ROCKET. NO FIRE.',540,380,34,'#ffffff',ae);
 var ac=vis('cable',t,4.8);if(ac>0)tagbox('A CABLE FROM THE GROUND TO 36,000 KM',540,380,28,'#7fe0ff',ac);
 var aw=vis('week',t,4.8);if(aw>0)tagbox('THE RIDE: ABOUT A WEEK',540,380,32,'#ffd23f',aw);
 var ap=fade('phys',t,.6);if(ap>0)tagbox('THE PHYSICS ALREADY WORKS',540,380,32,'#9fe8a8',ap);
 if(u>0){txt('ALTITUDE  '+Math.round(a/1000).toLocaleString('en-US')+' KM',540,1560,34,'#cfeaff','center',clamp(u*6,0,1))}
}
`,
  rocket: `var LABELS=[{id:'t1',t:.4},{id:'brutal',w:'brutal',t:1.2},{id:'lift',w:'liftoff',t:3.2},{id:'ninety',w:'ninety',t:4.6},{id:'away',w:'away',t:8.5},{id:'kg',w:'kilogram',t:10.8},{id:'sky',w:'skyscraper',t:14}];
var ST=mkStars(9,900),LP=[-300,200,400];
function rocketY(t){var l=age('lift',t);return l<0?0:.5*2.2*l*l}
function render(t){
 var ry=rocketY(t),l=Math.max(0,age('lift',t)),cy=34+ry*.55;
 skyBG(mixc([4,8,24],[0,0,6],clamp(ry/400,0,1)),mixc([120,150,190],[10,14,40],clamp(ry/300,0,1)));
 var ca=.6+t*.07;setCam([Math.sin(ca)*88,cy-8+Math.sin(t*.3)*5,Math.cos(ca)*88],[0,cy+4,0],1000,540,900);
 STAR_R=2000;ctx.globalAlpha=clamp(ry/260,0,1);drawStars(ST,t);ctx.globalAlpha=1;
 // ground, pad, tower
 mesh(planeF([0,0,0],[900,0,0],[0,0,900],30,30),{base:[64,88,60],dark:[20,32,20],k:.6,light:LP,amb:.35,edge:'rgba(120,150,110,.25)',edgeW:1});
 mesh(cylF([0,-1,0],[0,.4,0],14,24),{base:[150,150,155],light:LP,amb:.3,closed:true});
 for(var i=0;i<14;i++){var y=i*5;line([12,y,0],[12,y+5,0],'rgba(200,205,215,.8)',2);line([12,y,0],[12,y+5,2],'rgba(200,205,215,.5)',1)}
 var sepT=age('away',t),sepY=sepT<0?0:.5*9*sepT*sepT;
 // lower stage (moves up with rocket, then drops away)
 var bx=0,by=ry;
 var low=function(dy){return[0,by+dy,0]};
 var shell={base:[225,228,235],light:LP,amb:.2,spec:.7,shin:30,alpha:.34,edge:'rgba(220,230,255,.55)',edgeW:1};
 var yl=sepT<0?0:-sepY;
 mesh(cylF(low(yl+0),low(yl+41),1.85,22),shell);
 mesh(cylF(low(yl+3),low(yl+39),1.55,22),{base:[60,140,255],light:LP,amb:.5,alpha:.85,emissive:false,closed:true});
 // upper stage + fairing + payload
 mesh(cylF(low(41),low(56),1.85,22),shell);mesh(cylF(low(43),low(54),1.5,22),{base:[60,140,255],light:LP,amb:.5,alpha:.85,closed:true});
 mesh(coneF(low(56),low(66),1.85,22),{base:[230,232,240],light:LP,amb:.25,spec:.6,closed:true,alpha:.6});
 mesh(cylF(low(58),low(61),.5,14),{base:[255,255,255],light:LP,amb:.7,closed:true,edge:'#fff'});
 // exhaust
 if(l>0){var fl=1+.1*Math.sin(t*40);for(var k=0;k<3;k++)glowLine(low(yl+0),low(yl-14*fl-k*4),[255,160,60],3.5-k,{a:.8});
  if(sepT>0){glowLine(low(41),low(41-9*fl),[255,190,90],2.5,{a:.8})}}
 flush();
 if(l>0&&sepT<0)glow(540,640,260,[255,170,70],.25);
 // HUD
 var P=function(y){return proj([0,by+y,0])};
 txt('02 · WHY NOT JUST USE ROCKETS?',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var ab=vis('ninety',t,6);if(ab>0){var p1=P(20);if(p1)callout(p1.x,p1.y,p1.x-190,p1.y-120,'~90% OF LIFTOFF MASS','IS FUEL',ab,'#7fb8ff')}
 var ap=vis('lift',t,5);if(ap>0){var p2=P(59);if(p2)callout(p2.x,p2.y,p2.x+170,p2.y-120,'PAYLOAD','A FEW PERCENT',ap,'#ffffff')}
 var ay=vis('away',t,5);if(ay>0)tagbox('STAGES THROWN AWAY',540,420,30,'#ff8a6a',ay);
 var ak=vis('kg',t,7);if(ak>0)tagbox('1 KG TO ORBIT: THOUSANDS OF DOLLARS',540,1480,28,'#ffd23f',ak);
 var as=fade('sky',t,.6);if(as>0)tagbox('A SKYSCRAPER OF FUEL FOR A FEW PEOPLE',540,1480,26,'#ffffff',as);
 post(t,.5)}
`,
  tower: `var LABELS=[{id:'t1',t:.4},{id:'old',w:'airplane',t:3},{id:'eiffel',w:'eiffel',t:5.4},{id:'crush',w:'crush',t:10.2},{id:'hang',w:'hangs',t:14.8}];
var ST=mkStars(2,1200);
function Hf(t){return .3+99.7*Math.pow(sm((t-6)/6),1.5)}
function pt(x,y,z,H,t){var s=y/H,bend=sm((t-11)/4)*.9,fall=sm((t-12.5)/3.4)*1.25;var xx=x+bend*s*s*H*.18,yy=y;var c=Math.cos(fall),sn=Math.sin(fall);return[xx*c-yy*sn,xx*sn+yy*c,z]}
function render(t){
 var H=Hf(t),crush=age('crush',t),hang=age('hang',t);
 skyBG([4,6,18],[26,50,96]);
 var camd=lerp(1.1,230,sm((t-5)/7)),cyc=lerp(.2,52,sm((t-5)/7));setCam([camd*.55,cyc+camd*.1,camd],[0,cyc,0],1000,540,880);
 STAR_R=900;ctx.globalAlpha=.8;drawStars(ST,t);ctx.globalAlpha=1;
 mesh(planeF([0,0,0],[1200,0,0],[0,0,1200],20,20),{base:[60,70,60],dark:[16,20,18],k:.5,light:[-100,200,100],amb:.4,edge:'rgba(120,150,120,.2)'});
 var N=Math.max(8,Math.min(90,Math.floor(H*2+8))),red=crush>0?clamp(crush/3,0,1):0,col=rgba(mixc([255,210,150],[255,70,60],red),.95);
 var B=function(y){var s=y/H;return(.17*H+.04)*Math.pow(1-s,2.2)+.012*H+.002};
 var prev=null;
 for(var i=0;i<=N;i++){var y=H*i/N,b=B(y),Cs=[[b,y,b],[-b,y,b],[-b,y,-b],[b,y,-b]].map(function(p){return pt(p[0],p[1],p[2],H,t)});
  for(var k=0;k<4;k++)line(Cs[k],Cs[(k+1)%4],col,1.6);
  if(prev){for(var k=0;k<4;k++){line(prev[k],Cs[k],col,1.8);line(prev[k],Cs[(k+1)%4],col,1)}}prev=Cs}
 var topP=pt(0,H,0,H,t);
 if(hang>=0){var h2=clamp(hang/2.2,0,1),sat=[0,170,0];glowLine(sat,V.lerp(sat,[0,3,0],h2),[120,210,255],2.4);
  mesh(boxF(sat,[6,3,3]),{base:[220,225,235],light:[200,300,200],spec:.6,closed:true});
  mesh(planeF(V.add(sat,[-5,0,0]),[3.5,0,0],[0,0,1.6],4,2),{base:[30,60,140],light:[200,300,200],spec:.8,dbl:true});mesh(planeF(V.add(sat,[5,0,0]),[3.5,0,0],[0,0,1.6],4,2),{base:[30,60,140],light:[200,300,200],spec:.8,dbl:true})}
 flush();
 txt('03 · THE OLD IDEA',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var ao=vis('old',t,4);if(ao>0)tagbox('OLDER THAN THE AIRPLANE',540,400,30,'#ffffff',ao);
 var ae=vis('eiffel',t,6);if(ae>0)tagbox('1895: TSIOLKOVSKY IMAGINES A TOWER TO SPACE',540,400,24,'#ffd23f',ae);
 var ac=fade('crush',t,.4);if(ac>0&&hang<0){tagbox('TOWER = COMPRESSION → IT BUCKLES',540,1500,30,'#ff6a5a',ac)}
 var ah=fade('hang',t,.5);if(ah>0)tagbox('CABLE = TENSION → IT HANGS',540,1500,30,'#7fe0ff',ah);
 var p=proj([0,H,0]);if(p&&t>6&&hang<0&&crush<0)txt('H = '+(H<1?(H*1000).toFixed(0)+' M':H.toFixed(0)+' KM'),Math.min(900,p.x+90),Math.max(260,p.y),28,'#fff','left',1);
 post(t,.55)}
`,
  geo: `var LABELS=[{id:'t1',t:.4},{id:'trick',w:'trick',t:1.6},{id:'eq',w:'equator',t:4},{id:'hov',w:'hovers',t:9},{id:'dang',w:'dangles',t:13}];
var ST=mkStars(4,1400),SUN=[1,.15,.2],GR=6.618;
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 setCam([0,14.5,.0001],[0,0,0],1000,540,880,[0,0,-1]);STAR_R=800;nebula(3,t,.6);drawStars(ST,t);
 var E=t*.14,ang=function(a,r){return[Math.cos(a)*r,0,Math.sin(a)*r]};
 addEarth([0,0,0],1,E,SUN);
 var ring=[];for(var i=0;i<=160;i++)ring.push(ang(2*Math.PI*i/160,GR));for(var i=0;i<160;i+=2)line(ring[i],ring[i+1],'rgba(127,224,255,.55)',2);
 var sat=ang(E,GR),mark=ang(E,1.0),sp=proj(sat),mp=proj(mark);
 // geostationary satellite + LEO comparison
 mesh(boxF(sat,[.22,.22,.22]),{base:[230,230,240],light:[30,10,5],spec:.5,closed:true});
 mesh(planeF(sat,[.36,0,0],[0,0,.1],3,1),{base:[40,80,170],light:[30,10,5],spec:.8,dbl:true});
 var lg=E*16,leo=ang(lg,1.09);for(var k=1;k<14;k++)line(ang(lg-k*.04,1.09),ang(lg-(k+1)*.04,1.09),'rgba(255,255,255,'+(.5*(1-k/14))+')',2);mesh(sphereF(leo,.045,6,8),{base:[255,255,255],emissive:true});
 var dh=age('dang',t),f=dh<0?0:clamp(dh/3,0,1);
 if(f>0)glowLine(sat,V.lerp(sat,mark,f),[255,230,150],2.6);
 flush();
 if(mp){ctx.fillStyle='#ff4a3a';ctx.beginPath();ctx.arc(mp.x,mp.y,9,0,6.283);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
 txt('04 · THE TRICK',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('trick',t,6);if(a1>0)tagbox('ONE LAP = 24 HOURS = EARTH\\'S SPIN',540,330,28,'#ffffff',a1);
 var a2=vis('eq',t,6);if(a2>0&&sp)callout(sp.x,sp.y,sp.x-210,sp.y-170,'35,786 KM UP','ABOVE THE EQUATOR',a2,'#7fe0ff');
 var a3=fade('hov',t,.5);if(a3>0&&mp)callout(mp.x,mp.y,mp.x+160,mp.y+190,'HOVERS OVER ONE SPOT','(RED DOT = YOU)',a3,'#ff8a7a');
 var a4=fade('dang',t,.5);if(a4>0)tagbox('LOWER A CABLE: IT DANGLES TO THE GROUND',540,1480,28,'#ffd23f',a4);
 txt('SEEN FROM ABOVE THE NORTH POLE · TIME-LAPSE',540,1590,22,'#7fa8d8','center',1);
 post(t,.55)}
`,
  cw: `var LABELS=[{id:'t1',t:.4},{id:'pull',w:'pulled',t:3.2},{id:'cw',w:'counterweight',t:8},{id:'ball',w:'ball',t:11.2},{id:'taut',w:'taut',t:14.4}];
var ST=mkStars(6,1500),SUN=[1,.1,.25],GR=6.618,TIP=17.6;
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var h=lerp(24,40,sm(t/6));setCam([0,h,.0001],[0,0,0],1000,540,880,[0,0,-1]);STAR_R=900;nebula(5,t,.6);drawStars(ST,t);
 var E=t*.1,ang=function(r){return[Math.cos(E)*r,0,Math.sin(E)*r]};
 addEarth([0,0,0],1,E,SUN);
 var ring=[];for(var i=0;i<=200;i++){var a=2*Math.PI*i/200;ring.push([Math.cos(a)*GR,0,Math.sin(a)*GR])}for(var i=0;i<200;i+=2)line(ring[i],ring[i+1],'rgba(127,224,255,.4)',1.6);
 var geo=ang(GR),tip=ang(TIP),mark=ang(1),pl=age('pull',t),cwA=fade('cw',t,.8);
 // cable only to GEO first, then extends outward
 var ext=clamp(age('cw',t)/3.5,0,1),endR=GR+(TIP-GR)*sm(ext);
 glowLine(mark,ang(endR),[255,230,150],2.4);
 mesh(boxF(geo,[.5,.5,.5]),{base:[230,230,240],light:[40,10,10],spec:.5,closed:true});
 if(ext>0){var cw=ang(endR);mesh(sphereF(cw,.55,9,14,.35,3),{base:[140,120,100],light:[40,10,10],amb:.18,closed:true,edge:'rgba(255,230,190,.3)'});glow(proj(cw)?proj(cw).x:0,proj(cw)?proj(cw).y:0,60,[255,220,160],.35)}
 // tension pulses outward along the cable
 for(var k=0;k<6;k++){var s=((t*.35+k/6)%1),r=1+(endR-1)*s;var q=proj(ang(r));if(q){ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(q.x,q.y,3.2,0,6.283);ctx.fill()}}
 flush();
 var mp=proj(mark),gp=proj(geo),tp=proj(ang(endR));
 txt('05 · THE COUNTERWEIGHT',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('pull',t,6);if(a1>0&&gp)tagbox('JUST HANGING FROM GEO? IT WOULD BE PULLED DOWN',540,320,24,'#ff8a6a',a1);
 var a2=vis('cw',t,8);if(a2>0&&tp)callout(tp.x,tp.y,tp.x-170,tp.y+190,'COUNTERWEIGHT','~100,000 KM OUT',a2,'#ffd9a0');
 // ball on a string inset
 var ab=fade('ball',t,.5);if(ab>0){ctx.save();ctx.globalAlpha=ab;ctx.fillStyle='rgba(6,14,30,.75)';ctx.fillRect(60,1240,300,300);ctx.strokeStyle='#7fe0ff';ctx.lineWidth=2;ctx.strokeRect(60,1240,300,300);var ba=t*4.2,bx=210+Math.cos(ba)*100,by=1390+Math.sin(ba)*100;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(210,1390);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(bx,by,16,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(210,1390,8,0,6.283);ctx.fill();ctx.restore();txt('BALL ON A STRING',210,1570,22,'#7fe0ff','center',ab)}
 var at=fade('taut',t,.5);if(at>0)tagbox('SPIN = TENSION: THE CABLE STAYS TAUT',680,1480,24,'#9fe8a8',at);
 post(t,.55)}
`,
  steel: `var LABELS=[{id:'t1',t:.4},{id:'str',w:'strength',t:1.2},{id:'steel',w:'steel',t:7.2},{id:'kev',w:'kevlar',t:12.4},{id:'no',w:'happening',t:16}];
var ST=mkStars(8,900);
function prof(k,cap){return function(s){var f=Math.exp(k*s*s*(3-2*s)*1.0);return Math.min(cap,.18*f)}}
function render(t){
 ctx.fillStyle='#02040c';ctx.fillRect(0,0,W,H);
 var ca=-.5+t*.045,cy=lerp(1.5,5.5,sm(t/16));setCam([Math.sin(ca)*17,cy,Math.cos(ca)*17],[0,5,0],900,540,880);STAR_R=500;drawStars(ST,t);
 var LP=[-8,14,10];
 mesh(planeF([0,0,0],[40,0,0],[0,0,40],20,20),{base:[40,60,110],dark:[8,12,30],k:.6,light:LP,amb:.3,spec:.6,shin:20,edge:'rgba(120,170,255,.2)'});
 var items3=[[-5,[160,165,175],prof(13,2.4),.2],[0,[235,200,70],prof(7,2.1),.2],[5,[30,40,60],prof(1,2.1),.2]];
 for(var i=0;i<3;i++){var it=items3[i];mesh(loft(it[0],0,0,11,it[2],36,16),{base:it[1],light:LP,amb:.2,spec:i===2?1.0:.5,shin:22,closed:true,edge:i===2?'rgba(120,230,255,.7)':'rgba(255,255,255,.18)',edgeW:i===2?1.4:1});
  if(i===2)glowLine([it[0],0,0],[it[0],11,0],[100,220,255],2.2,{a:.6})}
 flush();
 var P=function(x,y){return proj([x,y,0])};
 txt('06 · PROBLEM ONE: STRENGTH',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a0=fade('str',t,.5);if(a0>0){tagbox('CABLE THICKNESS vs. HEIGHT (GROUND → GEO)',540,330,24,'#ffffff',a0);txt('NOT TO SCALE',540,372,20,'#7fa8d8','center',a0)}
 var a1=fade('steel',t,.6),p1=P(-5,9.2);if(a1>0&&p1)callout(p1.x,p1.y,p1.x-70,p1.y+330,'STEEL','10^83 TIMES THICKER',a1,'#c8ccd6');
 var a2=fade('kev',t,.6),p2=P(0,9.5);if(a2>0&&p2)callout(p2.x,p2.y,p2.x-30,p2.y+560,'KEVLAR','~260 MILLION TIMES',a2,'#ffe27a');
 var a3=fade('str',t,.6),p3=P(5,9.2);if(a3>0&&p3&&t>17)callout(p3.x,p3.y,p3.x-30,p3.y+700,'NANOTUBES','~3x (IN THEORY)',fade('no',t,.5),'#7fe0ff');
 var p4=P(-5,.3);var p5=P(-5,10.8);if(a0>0){txt('GROUND',540,1590,22,'#7fa8d8','center',a0);}
 var an=fade('no',t,.5);if(an>0)tagbox('NOT HAPPENING',540,1480,34,'#ff6a5a',an);
 post(t,.5)}
`,
  cnt: `var LABELS=[{id:'t1',t:.4},{id:'cnt',w:'nanotubes',t:1},{id:'atom',w:'atom',t:7},{id:'hund',w:'hundred',t:10.2},{id:'few',w:'few',t:13},{id:'catch',w:'catch',t:15.6}];
var ST=mkStars(12,700),N=12,ROWS=38,RAD=1.0,DY=.40;
function atoms(x0,z0,rows,y0,rot){var A=[];for(var j=0;j<rows;j++)for(var i=0;i<2*N;i++){var a=i*Math.PI/N+(j%2)*Math.PI/(2*N)+rot;A.push([x0+RAD*Math.cos(a),y0+j*DY,z0+RAD*Math.sin(a)])}return A}
function drawTube(x0,z0,rows,y0,rot,al,full){var A=atoms(x0,z0,rows,y0,rot),n=2*N;
 for(var j=0;j<rows;j++)for(var i=0;i<n;i++){var p=A[j*n+i],h=A[j*n+(i+1)%n];if((i+j)%2===0)line(p,h,'rgba(190,220,255,'+.8*al+')',full?2:1.2);else if(j+1<rows)line(p,A[(j+1)*n+i],'rgba(190,220,255,'+.8*al+')',full?2:1.2)}
 for(var k=0;k<A.length;k++){var p=A[k];disk(p,full?.17:.14,function(c,x,y,r){var g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'rgba(190,200,215,'+al+')');g.addColorStop(1,'rgba(40,50,75,'+al+')');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.283);c.fill()},0)}}
function render(t){
 ctx.fillStyle='#02040e';ctx.fillRect(0,0,W,H);
 var z=sm((t-12.5)/3.5),ca=t*.18,dist=lerp(9.5,24,z);
 setCam([Math.sin(ca)*dist,lerp(4,10,z),Math.cos(ca)*dist],[0,lerp(6,10,z),0],900,540,880);STAR_R=500;nebula(4,t,.7);drawStars(ST,t);
 var rot=t*.5;
 if(z<.6)drawTube(0,0,ROWS,0,rot,1,true);
 var al=sm((z-.1)/.4);
 if(z>.05){var pos=[[-4,0],[4,0],[0,-4],[0,4],[-3,3],[3,3],[-3,-3],[3,-3],[7,0],[-7,0]];for(var k=0;k<pos.length;k++)drawTube(pos[k][0],pos[k][1],16,0,rot+k,al*(z>.6?1:.8),false)}
 flush();
 txt('07 · CARBON NANOTUBES',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('cnt',t,6);if(a1>0)tagbox('CARBON NANOTUBE',540,330,34,'#ffffff',a1);
 var a2=vis('atom',t,5);if(a2>0)tagbox('WALL: ONE ATOM THICK',540,330,30,'#7fe0ff',a2);
 var a3=vis('hund',t,5);if(a3>0)tagbox('~100x STRONGER THAN STEEL, BY WEIGHT (THEORY)',540,330,24,'#ffd23f',a3);
 var a4=vis('few',t,5);if(a4>0)tagbox('CABLE ONLY ~3x THICKER IN THE MIDDLE',540,330,26,'#9fe8a8',a4);
 var a5=fade('catch',t,.5);if(a5>0)tagbox('THE CATCH: WE ONLY MAKE SHORT THREADS',540,1480,28,'#ff6a5a',a5);
 post(t,.5)}
`,
  climb: `STAR_R=1e10;
var LABELS=[{id:'t1',t:.4},{id:'climb',w:'climber',t:.8},{id:'roll',w:'rollers',t:4},{id:'laser',w:'lasers',t:8},{id:'week',w:'week',t:15}];
var ST=mkStars(14,1800),RE=6.371e6,GEO=3.5786e7,SUN=[-.6,.3,.7];
function render(t){
 var E=.7+t*.01,base=[Math.cos(E),0,Math.sin(E)],east=[-Math.sin(E),0,Math.cos(E)],north=[0,1,0];
 var u=clamp((t-.8)/17,0,1),us=u<.05?sm(u/.05)*u:u,alt=GEO*us,C=[0,0,0];
 var P=V.mul(base,RE+alt+40);
 var cp=V.add(V.add(P,V.mul(base,26)),V.add(V.mul(east,95),V.mul(north,10))),tg=V.add(P,V.mul(base,-48));
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var sk=Math.pow(clamp(1-alt/1.2e5,0,1),1.5);skyBG(mixc([0,0,8],[16,48,128],sk),mixc([0,0,8],[150,196,236],sk));
 setCam(cp,tg,1150,540,900,V.norm(V.add(base,V.mul(north,.0))));
 ctx.globalAlpha=1-sk;drawStars(ST,t);ctx.globalAlpha=1;
 addEarth(C,RE,E,SUN);
 // cable up and down
 glowLine(V.mul(base,RE+1),V.mul(base,RE+1e8),[150,210,255],2.6);
 // climber car
 var LP=V.add(P,[-200,300,500]),pc=V.add(P,[0,0,0]);
 var R0=function(dx,dy,dz){return V.add(P,V.add(V.add(V.mul(east,dx),V.mul(base,dy)),V.mul(north,dz)))};
 mesh(boxF(R0(0,0,0),[14,24,12]),{base:[205,208,218],light:LP,amb:.25,spec:.7,shin:25,closed:true,edge:'rgba(255,255,255,.35)'});
 mesh(boxF(R0(-7.2,4,0),[.6,8,7]),{base:[255,210,120],emissive:true,closed:true});mesh(boxF(R0(7.2,4,0),[.6,8,7]),{base:[255,210,120],emissive:true,closed:true});
 mesh(planeF(R0(0,12.4,0),V.mul(east,22),V.mul(north,5),5,2),{base:[30,60,150],light:LP,amb:.2,spec:.9,dbl:true,edge:'rgba(160,200,255,.4)'});
 mesh(planeF(R0(0,-12.4,0),V.mul(east,22),V.mul(north,5),5,2),{base:[30,60,150],light:LP,amb:.2,spec:.9,dbl:true,edge:'rgba(160,200,255,.4)'});
 for(var k=0;k<2;k++){mesh(cylF(R0(-3,-9+k*18,-3.2),R0(-3,-9+k*18,3.2),1.6,12),{base:[90,95,105],light:LP,closed:true});mesh(cylF(R0(3,-9+k*18,-3.2),R0(3,-9+k*18,3.2),1.6,12),{base:[90,95,105],light:LP,closed:true})}
 flush();
 var lasr=fade('laser',t,.6);if(lasr>0){var q=proj(V.add(P,V.mul(base,-300)));if(q){ctx.save();ctx.globalCompositeOperation='lighter';var g=ctx.createLinearGradient(q.x,H,q.x,q.y);g.addColorStop(0,'rgba(120,255,160,0)');g.addColorStop(1,'rgba(120,255,160,'+.35*lasr+')');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(q.x-40,H);ctx.lineTo(q.x+40,H);ctx.lineTo(q.x+3,q.y);ctx.lineTo(q.x-3,q.y);ctx.fill();ctx.restore()}}
 post(t,.5);
 txt('08 · THE CLIMBER',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var pq=proj(P);
 var a1=vis('climb',t,5);if(a1>0)tagbox('ELEVATOR CAR = A CLIMBER ON THE CABLE',540,330,26,'#ffffff',a1);
 var a2=vis('roll',t,5);if(a2>0&&pq)callout(pq.x+20,pq.y+60,pq.x+210,pq.y+230,'GRIPPING ROLLERS','ELECTRIC MOTORS',a2,'#ffd9a0');
 var a3=vis('laser',t,6);if(a3>0)tagbox('POWER: LASERS OR SUNLIGHT FROM THE GROUND',540,330,24,'#9fe8a8',a3);
 if(t>1){var d=7.45*u;ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1440,860,130);ctx.strokeStyle='#7fe0ff';ctx.lineWidth=2;ctx.strokeRect(110,1440,860,130);ctx.restore();
  txt('ALTITUDE',140,1488,24,'#7fa8d8','left',1);txt(Math.round(alt/1000).toLocaleString('en-US')+' KM',940,1488,40,'#fff','right',1);
  txt('DAY '+d.toFixed(1)+' OF 7.5   ·   200 KM/H   ·   TIME-LAPSE',540,1546,22,'#9fe0ff','center',1);
  ctx.fillStyle='rgba(127,224,255,.25)';ctx.fillRect(140,1508,800,14);ctx.fillStyle='#7fe0ff';ctx.fillRect(140,1508,800*u,14)}
 var aw=fade('week',t,.6);if(aw>0)tagbox('ABOUT ONE WEEK TO GEO',540,380,30,'#ffd23f',aw);
}
`,
  anchor: `var LABELS=[{id:'t1',t:.4},{id:'plat',w:'platform',t:1.2},{id:'hur',w:'hurricanes',t:5.4},{id:'light',w:'lightning',t:9},{id:'sail',w:'sail',t:12.6}];
var ST=mkStars(21,900);
function wave(x,z,t){return 1.3*Math.sin(x*.045+t*1.1)+.9*Math.sin(z*.06-t*.8)+.5*Math.sin((x+z)*.11+t*1.7)}
function render(t){
 var skyT=[8,14,40],skyB=[255,150,80];skyBG(skyT,skyB);
 var ca=.4+t*.075,ch=lerp(30,95,sm(t/16));setCam([Math.sin(ca)*300,ch,Math.cos(ca)*300],[0,60+t*2,0],1000,540,880);STAR_R=1e4;ctx.globalAlpha=.7;drawStars(ST,t);ctx.globalAlpha=1;
 var SUN=[-1500,70,-800];glow(...(function(){var q=proj([-3000,90,-1600]);return q?[q.x,q.y]:[0,0]})(),520,[255,170,80],.55);
 // ocean mesh near the platform
 var n=44,half=520,F=[];
 for(var i=0;i<n;i++)for(var j=0;j<n;j++){(function(i,j){var x0=-half+2*half*i/n,x1=-half+2*half*(i+1)/n,z0=-half+2*half*j/n,z1=-half+2*half*(j+1)/n;
  var a=[x0,wave(x0,z0,t),z0],b=[x1,wave(x1,z0,t),z0],c=[x1,wave(x1,z1,t),z1],d=[x0,wave(x0,z1,t),z1];
  var nn=V.norm(V.cross(V.sub(b,a),V.sub(d,a)));F.push({v:[a,b,c,d],n:nn[1]<0?V.mul(nn,-1):nn})})(i,j)}
 mesh(F,{base:[30,100,160],dark:[3,14,34],k:.9,light:SUN,amb:.34,spec:.3,shin:22,edge:'rgba(255,190,120,.05)',edgeW:1});
 mesh(planeF([0,-1,0],[6000,0,0],[0,0,6000],1,1),{base:[10,34,70],dark:[2,8,20],k:.6,light:SUN,amb:.3,dbl:true});
 // platform: hex deck, pontoons, mast
 var deck=cylF([0,5,0],[0,10,0],62,6);mesh(deck,{base:[190,195,205],light:SUN,amb:.28,spec:.5,closed:true,edge:'rgba(255,255,255,.3)'});
 for(var k=0;k<6;k++){var a=k*Math.PI/3+Math.PI/6,px=Math.cos(a)*58,pz=Math.sin(a)*58;mesh(cylF([px,-12,pz],[px,6,pz],9,12),{base:[215,120,40],light:SUN,amb:.25,spec:.4,closed:true})}
 mesh(cylF([0,10,0],[0,48,0],6,10),{base:[200,205,215],light:SUN,amb:.3,spec:.5,closed:true});
 mesh(boxF([-30,14,20],[16,8,12]),{base:[235,235,240],light:SUN,closed:true});mesh(boxF([28,14,-16],[12,7,10]),{base:[235,235,240],light:SUN,closed:true});
 glowLine([0,48,0],[0,2.6e5,0],[170,215,255],2.4);
 // ships circling
 for(var s=0;s<3;s++){var a=t*.12+s*2.1,rx=Math.cos(a)*(210+s*60),rz=Math.sin(a)*(210+s*60);mesh(boxF([rx,3+wave(rx,rz,t)*.5,rz],[26,7,9]),{base:[60,70,90],light:SUN,closed:true})}
 flush();
 post(t,.5);
 txt('09 · THE BASE',60,200,26,'#ffd9b0','left',fade('t1',t,.6));
 var p=proj([0,30,0]);
 var a1=vis('plat',t,3.8);if(a1>0&&p)callout(p.x,p.y+60,p.x+150,p.y+330,'FLOATING PLATFORM','ON THE EQUATOR',a1,'#ffe2b0');
 var a2=vis('hur',t,3.5);if(a2>0)tagbox('HURRICANES DON\\'T FORM ON THE EQUATOR',540,360,26,'#ffffff',a2);
 var a3=vis('light',t,3.3);if(a3>0)tagbox('LIGHTNING: RARE',540,360,30,'#ffd23f',a3);
 var a4=fade('sail',t,.6);if(a4>0)tagbox('STORM OR JUNK COMING? SAIL AWAY',540,360,28,'#9fe8a8',a4);
}
`,
  debris: `var LABELS=[{id:'t1',t:.4},{id:'junk',w:'junk',t:1},{id:'cross',w:'crosses',t:7.2},{id:'dodge',w:'dodge',t:10.2},{id:'arm',w:'armored',t:13.4},{id:'risk',w:'risk',t:16.6}];
var ST=mkStars(31,1200),SUN=[1,.2,.1],R0=rng(8),DB=[];
for(var i=0;i<520;i++){var r=1.07+Math.pow(R0(),1.6)*.7;DB.push({r:r,ph:R0()*6.283,rate:(R0()<.5?1:.93)*.34*Math.pow(r,-1.5),b:.4+R0()*.6})}
var HOT={r:1.16,rate:.34*Math.pow(1.16,-1.5)};HOT.ph=(-HOT.rate*10.8)+0.08*10.8*0+0.0+(.045*10.8)+3.1415*0;
function E(t){return t*.045}
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 setCam([0,5.6,.0001],[0,0,0],1000,540,900,[0,0,-1]);STAR_R=500;drawStars(ST,t);
 var e=E(t),sh=sm((t-10)/1.4)*.16,ca=e+sh;
 addEarth([0,0,0],1,e,SUN);
 // debris cloud (short trails)
 ctx.save();for(var i=0;i<DB.length;i++){var d=DB[i],a=d.ph+d.rate*t*6,A=[Math.cos(a)*d.r,0,Math.sin(a)*d.r],B=[Math.cos(a-.14)*d.r,0,Math.sin(a-.14)*d.r];line(A,B,'rgba(230,235,255,'+(.55*d.b)+')',1.4)}ctx.restore();
 // the cable (radial) from the surface out past the view
 var c0=[Math.cos(ca)*1,0,Math.sin(ca)*1],c1=[Math.cos(ca)*7,0,Math.sin(ca)*7];
 var arm=fade('arm',t,.8);glowLine(c0,c1,arm>0?[255,215,120]:[255,230,150],2.8+arm*2.2);
 // the fragment on a collision course (red)
 var ha=-1.2+.0+((E(10.8)+.16)+1.2)*sm(clamp(t/10.8,0,1.4))*0;
 var h=t*.55-1.05+ (E(10.8)-0);var hx=Math.cos(h*1.0),hz=Math.sin(h*1.0);
 var hr=1.18,hang=(E(10.9)+0.001)-(10.9-t)*.52;var hp=[Math.cos(hang)*hr,0,Math.sin(hang)*hr];
 for(var k=1;k<9;k++){var ta=hang-k*.05;line([Math.cos(ta)*hr,0,Math.sin(ta)*hr],[Math.cos(ta-.05)*hr,0,Math.sin(ta-.05)*hr],'rgba(255,90,70,'+(.9*(1-k/9))+')',2.6)}
 mesh(sphereF(hp,.022,6,8),{base:[255,90,70],emissive:true});
 flush();
 var hq=proj(hp);if(hq){var ap=vis('cross',t,6)+vis('dodge',t,4);if(ap>0){ctx.save();ctx.strokeStyle='#ff5a4a';ctx.lineWidth=3;ctx.globalAlpha=clamp(ap,0,1)*(.6+.4*Math.sin(t*10));ctx.beginPath();ctx.arc(hq.x,hq.y,26,0,6.283);ctx.stroke();ctx.restore()}}
 txt('10 · PROBLEM TWO: JUNK',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('junk',t,5.8);if(a1>0)tagbox('THOUSANDS OF SATELLITES · TENS OF THOUSANDS OF DEBRIS PIECES',540,330,22,'#ffffff',a1);
 var a2=vis('cross',t,2.8);if(a2>0)tagbox('THE CABLE CROSSES EVERY LOW ORBIT',540,330,28,'#ffd23f',a2);
 var a3=vis('dodge',t,3);if(a3>0)tagbox('THE BASE MOVES: IT DODGES',540,330,30,'#9fe8a8',a3);
 var a4=vis('arm',t,3);if(a4>0)tagbox('THE CABLE IS ARMORED',540,330,30,'#ffe27a',a4);
 var a5=fade('risk',t,.6);if(a5>0)tagbox('A RISK THAT NEVER GOES AWAY',540,330,28,'#ff6a5a',a5);
 txt('SEEN FROM ABOVE THE NORTH POLE · TIME-LAPSE',540,1590,22,'#7fa8d8','center',1);
 post(t,.5)}
`,
  sway: `var LABELS=[{id:'t1',t:.4},{id:'wob',w:'wobble',t:1.2},{id:'pluck',w:'plucking',t:8},{id:'damp',w:'damp',t:13},{id:'big',w:'big',t:16.5}];
var ST=mkStars(41,1000),SUN=[.2,.1,1];
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 setCam([3.8,.5,15],[3.8,0,0],2300,540,860);STAR_R=500;drawStars(ST,t);
 var E=0,N=140,pts=[],s0=clamp((t-2)/14,0,1),damp=sm((t-13)/3),growth=sm((t-16)/2)*(1-damp);
 addEarth([0,0,0],1,t*.03,[0,.2,1]);
 var L=5.62;
 for(var i=0;i<=N;i++){var s=i/N,x=1+s*L,amp=(.1+.02*Math.sin(t))*(1-damp*.85)*(1+growth*1.6);
  var y=amp*Math.sin(Math.PI*s)*Math.sin(t*3.1)+amp*.6*Math.sin(2*Math.PI*s)*Math.sin(t*4.6+1)+ (.25*Math.exp(-Math.pow((s-s0)/.07,2))*Math.sin(t*9-s*40))*(1-damp*.8);
  pts.push([x,y,0])}
 for(var i=0;i<N;i++){var m=Math.abs(pts[i][1]),c=mixc([120,210,255],[255,90,70],clamp(m/.22,0,1));line(pts[i],pts[i+1],rgba(c,.28),9,{add:1});line(pts[i],pts[i+1],rgba(c,.9),2.6)}
 var ci=Math.floor(s0*N),cp=pts[Math.min(N,ci)];mesh(boxF(cp,[.12,.16,.12]),{base:[230,232,240],light:[5,4,10],spec:.6,closed:true});glow((proj(cp)||{x:0}).x,(proj(cp)||{y:0}).y,40,[255,230,160],.5);
 mesh(boxF([1+L,0,0],[.2,.2,.2]),{base:[140,120,100],light:[5,4,10],closed:true});
 flush();
 txt('11 · PROBLEM THREE: THE WOBBLE',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('wob',t,6);if(a1>0)tagbox('CLIMBER RISES → EARTH\\'S SPIN TUGS IT SIDEWAYS',540,330,24,'#ffffff',a1);
 var a2=vis('pluck',t,4.5);if(a2>0)tagbox('LIKE PLUCKING A GUITAR STRING',540,330,30,'#ffd23f',a2);
 var a3=vis('damp',t,3.5);if(a3>0)tagbox('TIME THE CLIMBERS · TUNE THE COUNTERWEIGHT',540,330,24,'#9fe8a8',a3);
 var a4=fade('big',t,.6);if(a4>0)tagbox('A SMALL SHAKE CAN GROW INTO A BIG ONE',540,330,26,'#ff6a5a',a4);
 txt('SWAY EXAGGERATED ~1000x',540,1560,22,'#7fa8d8','center',1);
 post(t,.5)}
`,
  rad: `var LABELS=[{id:'t1',t:.4},{id:'env',w:'environment',t:1},{id:'ox',w:'oxygen',t:3.4},{id:'belts',w:'belts',t:7.6},{id:'days',w:'days',t:12},{id:'shield',w:'shielding',t:14.6}];
var ST=mkStars(51,1400),SUN=[-.3,.3,1];
function torus(R0,a,col,al,nm,nn){for(var i=0;i<nm;i++){var th=2*Math.PI*i/nm,pts=[];for(var j=0;j<=24;j++){var ph=2*Math.PI*j/24;pts.push([(R0+a*Math.cos(ph))*Math.cos(th),a*Math.sin(ph),(R0+a*Math.cos(ph))*Math.sin(th)])}for(var j=0;j<24;j++)line(pts[j],pts[j+1],rgba(col,al),1.4,{add:1})}
 for(var j=0;j<nn;j++){var ph=2*Math.PI*j/nn,pts=[];for(var i=0;i<=72;i++){var th=2*Math.PI*i/72;pts.push([(R0+a*Math.cos(ph))*Math.cos(th),a*Math.sin(ph),(R0+a*Math.cos(ph))*Math.sin(th)])}for(var i=0;i<72;i++)line(pts[i],pts[i+1],rgba(col,al*.8),1.2,{add:1})}}
function I(r){return Math.exp(-Math.pow((r-1.55)/.35,2))*1.6+Math.exp(-Math.pow((r-5.2)/1.8,2))}
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var ca=.55+t*.04;setCam([Math.cos(ca)*13+3,5.5,Math.sin(ca)*13],[3.2,0,0],950,540,880);STAR_R=500;drawStars(ST,t);
 var E=t*.05;addEarth([0,0,0],1,E,SUN);
 torus(1.55,.45,[255,160,60],.5,16,6);torus(5.2,2.6,[200,90,255],.28,20,7);
 var u=clamp((t-1)/16,0,1),rr=1+5.62*u,cx=Math.cos(E),cz=Math.sin(E);
 glowLine([cx,0,cz],[cx*6.62,0,cz*6.62],[255,230,150],2.4);
 var cp=[cx*rr,0,cz*rr];mesh(boxF(cp,[.14,.2,.14]),{base:[235,238,245],light:[5,6,10],spec:.7,closed:true});
 // dose
 var dose=0;for(var k=0;k<=Math.floor(u*60);k++){dose+=I(1+5.62*k/60)}
 var pO=proj(cp);
 flush();
 if(pO)glow(pO.x,pO.y,50+I(rr)*40,[255,120,90],.35+.2*I(rr));
 var ox=fade('ox',t,.5);if(ox>0){var q=proj([cx*1.04,0,cz*1.04]);if(q){ctx.save();ctx.globalAlpha=ox;for(var k=0;k<26;k++){var a=k*2.4+t*3,rx=q.x+Math.cos(a)*(30+k*3),ry=q.y+Math.sin(a*1.3)*(22+k*2);ctx.fillStyle='rgba(255,170,90,.9)';ctx.beginPath();ctx.arc(rx,ry,3,0,6.283);ctx.fill()}ctx.restore()}}
 txt('12 · PROBLEM FOUR: THE ENVIRONMENT',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('env',t,3)*1;if(a1>0)tagbox('PROBLEM: THE ENVIRONMENT',540,330,30,'#ffffff',a1);
 var a2=vis('ox',t,4);if(a2>0)tagbox('ATOMIC OXYGEN ERODES CARBON',540,330,28,'#ffb070',a2);
 var a3=vis('belts',t,4.5);if(a3>0)tagbox('VAN ALLEN RADIATION BELTS',540,330,30,'#d89aff',a3);
 var a4=vis('days',t,3.5);if(a4>0)tagbox('A SLOW CLIMBER SPENDS DAYS INSIDE',540,330,28,'#ffd23f',a4);
 var a5=fade('shield',t,.6);if(a5>0)tagbox('HEAVY SHIELDING → HEAVIER CLIMBER',540,330,28,'#9fe8a8',a5);
 if(t>1){ctx.save();ctx.fillStyle='rgba(6,14,30,.72)';ctx.fillRect(110,1440,860,110);ctx.strokeStyle='#d89aff';ctx.lineWidth=2;ctx.strokeRect(110,1440,860,110);ctx.restore();
  txt('RADIATION DOSE (SCHEMATIC)',140,1486,22,'#c9a8e6','left',1);ctx.fillStyle='rgba(216,154,255,.25)';ctx.fillRect(140,1506,800,22);ctx.fillStyle=dose>45?'#ff5a4a':'#d89aff';ctx.fillRect(140,1506,800*clamp(dose/70,0,1),22)}
 post(t,.5)}
`,
  cost: `var LABELS=[{id:'t1',t:.4},{id:'pay',w:'payoff',t:.8},{id:'kwh',w:'sixteen',t:5},{id:'usd',w:'dollars',t:8},{id:'ten',w:'worse',t:11.6},{id:'frt',w:'freight',t:16.2}];
var ST=mkStars(61,800);
function render(t){
 ctx.fillStyle='#02040c';ctx.fillRect(0,0,W,H);
 var z=sm((t-9)/4.5),cp=V.lerp([-1,13,40],[5.5,1.4,9],z),tg=V.lerp([0,12,0],[5.5,.3,0],z);setCam(cp,tg,1000,540,880);STAR_R=600;drawStars(ST,t);
 var LP=[-20,40,30];
 mesh(planeF([0,0,0],[80,0,0],[0,0,60],26,20),{base:[40,60,110],dark:[6,10,26],k:.55,light:LP,amb:.28,spec:.7,shin:16,edge:'rgba(120,170,255,.22)'});
 // rocket cost tower and elevator cost slab
 mesh(boxF([-5,13,0],[3.2,26,3.2]),{base:[230,70,60],light:LP,amb:.28,spec:.6,closed:true,edge:'rgba(255,200,190,.5)'});
 mesh(boxF([5,.01,0],[3.2,.02,3.2]),{base:[70,170,255],emissive:true,closed:true,edge:'#bfe6ff'});
 glow((proj([5,.1,0])||{x:0}).x,(proj([5,.1,0])||{y:0}).y,60+z*60,[90,190,255],.55);
 // cargo pods rising on a cable
 glowLine([16,0,-6],[16,60,-6],[170,215,255],1.8,{a:.7});
 var fr=fade('frt',t,.8);for(var i=0;i<9;i++){var y=((t*5+i*6.6)%58);mesh(boxF([16,y,-6],[1.3,1.3,1.3]),{base:[255,210,120],light:LP,amb:.5,spec:.5,closed:true,alpha:.3+.7*fr})}
 flush();
 var P=function(x,y,zz){return proj([x,y,zz||0])};
 txt('13 · THE PAYOFF',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a0=vis('pay',t,4.5);if(a0>0)tagbox('COST TO LIFT 1 KG',540,330,34,'#ffffff',a0);
 var p1=P(-5,26),ab=fade('usd',t,.6);if(ab>0&&p1&&z<.6)callout(p1.x,p1.y,p1.x+200,p1.y+170,'ROCKET: ~$3,000+ / KG','(ROUGH, TO LOW ORBIT)',ab,'#ff9a8a');
 var a1=vis('kwh',t,5);if(a1>0)tagbox('ELEVATOR: ~16 kWh OF ELECTRICITY PER KG',540,480,26,'#7fe0ff',a1);
 var p2=P(5,.1),a2=fade('usd',t,.6);if(a2>0&&p2&&z>.4)callout(p2.x,p2.y,p2.x-60,p2.y-300,'~$2 OF POWER / KG','AT ~$0.12 PER kWh',a2,'#9fe8ff');
 var a3=vis('ten',t,4);if(a3>0)tagbox('10x WORSE IN PRACTICE? STILL 100x CHEAPER',540,420,26,'#ffd23f',a3);
 var a4=fade('frt',t,.6);if(a4>0)tagbox('SPACE BECOMES FREIGHT, NOT ADVENTURE',540,1500,28,'#9fe8a8',a4);
 post(t,.5)}
`,
  sling: `var LABELS=[{id:'t1',t:.4},{id:'sling',w:'slingshot',t:.9},{id:'relA',w:'fortyseven',t:5.2},{id:'tip',w:'tip',t:9.8},{id:'mars',w:'mars',t:12.6},{id:'spin',w:'spin',t:16.2}];
var ST=mkStars(71,1200),SUN=[1,0,.1],MU=1.5415e-6,OM=7.292e-5,TS=6000,DT=400,TRAJ={};
function traj(key,r,al){var x=r*Math.cos(al),z=r*Math.sin(al),vx=-OM*r*Math.sin(al),vz=OM*r*Math.cos(al),P=[[x,0,z]];
 function acc(x,z){var d=Math.hypot(x,z),a=-MU/(d*d*d);return[a*x,a*z]}
 for(var i=0;i<420;i++){var k1=acc(x,z),x2=x+vx*DT/2,z2=z+vz*DT/2,vx2=vx+k1[0]*DT/2,vz2=vz+k1[1]*DT/2,k2=acc(x2,z2),x3=x+vx2*DT/2,z3=z+vz2*DT/2,vx3=vx+k2[0]*DT/2,vz3=vz+k2[1]*DT/2,k3=acc(x3,z3),x4=x+vx3*DT,z4=z+vz3*DT,vx4=vx+k3[0]*DT,vz4=vz+k3[1]*DT,k4=acc(x4,z4);
  x+=DT*(vx+2*vx2+2*vx3+vx4)/6;z+=DT*(vz+2*vz2+2*vz3+vz4)/6;vx+=DT*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6;vz+=DT*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6;P.push([x,0,z])}TRAJ[key]=P}
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var h=lerp(34,210,sm((t-2)/16));setCam([0,h,.0001],[0,0,0],1000,540,880,[0,0,-1]);STAR_R=900;nebula(7,t,.5);drawStars(ST,t);
 var al=OM*TS*t,k=h/40,R=function(r,a){return[Math.cos(a)*r,0,Math.sin(a)*r]};
 addEarth([0,0,0],1,al,SUN);
 var ring=function(r,col,w){var p=[];for(var i=0;i<=160;i++)p.push(R(r,2*Math.PI*i/160));for(var i=0;i<160;i+=2)line(p[i],p[i+1],col,w)};
 ring(6.618,'rgba(127,224,255,.35)',1.5);ring(8.38,'rgba(255,210,100,.45)',1.5);
 glowLine(R(1,al),R(16.7,al),[255,230,150],2.4*Math.max(1,k*.5));
 var tA=rev.relA,tB=rev.tip,pAx=null,pBx=null,pA=R(8.38,al),pB=R(16.7,al);
 if(tA!==undefined){if(!TRAJ.A)traj('A',8.38,OM*TS*tA);var u=(t-tA)*TS/DT,P=TRAJ.A,i=Math.min(P.length-2,Math.max(0,Math.floor(u)));pA=u<=0?R(8.38,al):V.lerp(P[i],P[i+1],clamp(u-i,0,1));if(u>0)for(var j=Math.max(0,i-60);j<i;j++)line(P[j],P[j+1],'rgba(255,210,100,.7)',2.2*k*.5+1)}
 if(tB!==undefined){if(!TRAJ.B)traj('B',16.7,OM*TS*tB);var u=(t-tB)*TS/DT,P=TRAJ.B,i=Math.min(P.length-2,Math.max(0,Math.floor(u)));pB=u<=0?R(16.7,al):V.lerp(P[i],P[i+1],clamp(u-i,0,1));if(u>0)for(var j=Math.max(0,i-80);j<i;j++)line(P[j],P[j+1],'rgba(255,120,90,.8)',2.2*k*.5+1)}
 flush();
 var qa=proj(pA),qb=proj(pB);
 if(qa){glow(qa.x,qa.y,30+k*6,[255,210,100],.7);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(qa.x,qa.y,4,0,6.283);ctx.fill()}
 if(qb){glow(qb.x,qb.y,34+k*6,[255,120,90],.7);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(qb.x,qb.y,4,0,6.283);ctx.fill()}
 txt('14 · THE SLINGSHOT',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('sling',t,4);if(a1>0)tagbox('THE TOP OF THE CABLE IS A SLINGSHOT',540,330,28,'#ffffff',a1);
 var a2=vis('relA',t,5);if(a2>0&&qa)callout(qa.x,qa.y,qa.x-130,qa.y+170,'RELEASE ~47,000 KM UP','ESCAPES EARTH FOR GOOD',a2,'#ffd9a0');
 var a3=vis('tip',t,5);if(a3>0&&qb)callout(qb.x,qb.y,qb.x+120,qb.y+130,'FROM THE TIP (~100,000 KM)','MUCH FASTER',a3,'#ff9a8a');
 var a4=fade('mars',t,.6);if(a4>0)tagbox('FAST ENOUGH FOR MARS · NO ROCKET BURN',540,1500,28,'#9fe8a8',a4);
 var a5=fade('spin',t,.6);if(a5>0)tagbox('THE PLANET\\'S SPIN DOES THE WORK',540,330,30,'#ffd23f',a5);
 post(t,.5)}
`,
  moon: `var LABELS=[{id:'t1',t:.4},{id:'mat',w:'material',t:2.6},{id:'moon',w:'moon',t:7.2},{id:'lunar',w:'lunar',t:11.8},{id:'start',w:'start',t:15.6}];
var ST=mkStars(81,1500),SUN=[-.7,.5,.5];
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var tgx=lerp(4,30,sm((t-3)/13));setCam([-3.5,1.6,6.5],[tgx,0,0],950,540,880);STAR_R=1e5;nebula(9,t,.6);drawStars(ST,t);
 addMoon([0,0,0],1.737,SUN);
 // Earth far away along the cable direction
 var ep=proj([384.4,0,0]);if(ep){glow(ep.x,ep.y,60,[110,170,255],.45);ctx.fillStyle='#5b95ea';ctx.beginPath();ctx.arc(ep.x,ep.y,14,0,6.283);ctx.fill();ctx.fillStyle='rgba(0,0,10,.45)';ctx.beginPath();ctx.arc(ep.x+4,ep.y,14,-1.57,1.57);ctx.fill()}
 glowLine([1.74,0,0],[62,0,0],[255,230,150],2.4);
 var cwp=[62,0,0];mesh(sphereF(cwp,.9,8,12,.4,5),{base:[150,130,110],light:[0,10,10],amb:.4,closed:true});
 var s=((t*.05)%1),cl=[1.74+s*60,0,0];mesh(boxF(cl,[.5,.5,.5]),{base:[240,240,250],emissive:true,closed:true});
 // L1 marker ring
 var l1=[58,0,0],ring=[];for(var i=0;i<=40;i++){var a=2*Math.PI*i/40;ring.push([58,Math.sin(a)*2.2,Math.cos(a)*2.2])}for(var i=0;i<40;i++)line(ring[i],ring[i+1],'rgba(127,224,255,.7)',2);
 flush();
 var P=function(p){return proj(p)};
 txt('15 · THE MOON FIRST?',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('mat',t,4.5);if(a1>0)tagbox('NO CABLE MATERIAL · NO BUDGET · NO INSURER',540,330,26,'#ff8a6a',a1);
 var a2=vis('moon',t,4.2);if(a2>0)tagbox('THE MOON IS EASIER',540,330,34,'#ffffff',a2);
 var a3=vis('lunar',t,4.5),pm=P([14,0,0]);if(a3>0&&pm)callout(pm.x,pm.y,pm.x-60,pm.y+260,'LUNAR ELEVATOR','LOW GRAVITY · FIBERS WE HAVE',a3,'#ffe27a');
 var a4=fade('start',t,.6),pl=P(l1);if(a4>0){tagbox('THE PLACE TO START',540,330,32,'#9fe8a8',a4);if(pl)callout(pl.x,pl.y,pl.x+40,pl.y-200,'L1 POINT','~58,000 KM FROM THE MOON',a4,'#7fe0ff')}
 if(ep&&fade('t1',t,.8)>.5)txt('EARTH',ep.x,ep.y-34,22,'#9fc4ff','center',.9);
 post(t,.5)}
`,
  end: `var LABELS=[{id:'t1',t:.4},{id:'q',w:'build',t:1.4},{id:'today',w:'today',t:3.6},{id:'miss',w:'missing',t:9},{id:'comm',w:'commute',t:13.6},{id:'sub',w:'subscribe',t:17.4}];
var ST=mkStars(91,1800),SUN=[.35,.2,-1];
function render(t){
 ctx.fillStyle='#01020a';ctx.fillRect(0,0,W,H);
 var rise=sm(t/20),cp=[lerp(2.2,3.4,rise),0,lerp(2.6,3.4,rise)];setCam(cp,[cp[0]+.13,0,cp[2]-5],1100,540,900,[1,0,0]);STAR_R=1e4;nebula(11,t,.6);drawStars(ST,t);
 var sq=proj(V.add(cam.pos,V.mul(V.norm(SUN),1e3)));
 if(sq){glow(sq.x,sq.y,700,[255,170,90],.35);glow(sq.x,sq.y,260,[255,235,190],.8)}
 addEarth([0,0,0],1,t*.02,SUN);
 glowLine([1.002,0,0],[17.7,0,0],[170,215,255],2.6);
 for(var i=0;i<14;i++){var s=((t*.07+i/14)%1),x=1+s*16.7;glow((proj([x,0,0])||{x:0}).x,(proj([x,0,0])||{y:0}).y,24+ (1-s)*26,[255,225,150],.8)}
 mesh(sphereF([17.7,0,0],.22,7,10,.4,5),{base:[150,130,110],light:[0,10,10],amb:.4,closed:true});
 flush();
 post(t,.45);
 txt('16 · THE VERDICT',60,200,26,'#bcd6ff','left',fade('t1',t,.6));
 var a1=vis('q',t,2.6);if(a1>0)tagbox('CAN WE BUILD A SPACE ELEVATOR?',540,360,30,'#ffffff',a1);
 var a2=vis('today',t,5);if(a2>0)tagbox('NOT TODAY',540,360,46,'#ff6a5a',a2);
 var a3=vis('miss',t,4.2);if(a3>0)tagbox('PHYSICS: WORKS · ENGINEERING: BRUTAL · MISSING: ONE MATERIAL',540,360,22,'#ffd23f',a3);
 var a4=fade('comm',t,.7);if(a4>0){big('LAUNCH → COMMUTE',540,1260,86,'#4dd0ff',a4)}
 var a5=fade('sub',t,.6);if(a5>0){ctx.save();ctx.globalAlpha=a5;ctx.fillStyle='#e63946';ctx.fillRect(300,1420,480,110);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(300,1420,480,110);ctx.restore();big('SUBSCRIBE',540,1495,62,'#ff9aa2',a5)}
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
${code}
boot();
</script></body></html>`;
    return {
        type: 'html-record', html, audioSync: true, cursor: false, waitFor: '[data-ready="1"]', fps: 30,
        viewport: { width: 1080, height: 1920 }, x: 0, y: 0, width: 1080, height: 1920, fit: 'cover'
    };
}

const ORDER = ['hook', 'rocket', 'tower', 'geo', 'cw', 'steel', 'cnt', 'climb', 'anchor', 'debris', 'sway', 'rad', 'cost', 'sling', 'moon', 'end'];
const TRANS = ['fade', 'fade', 'wipe-left', 'fade', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade', 'fade', 'wipe-up', 'fade', 'fade', 'wipe-left', 'fade'];

module.exports = {
    output: { title: 'space-elevator', format: 'portrait', fps: 30, crf: 23, preset: 'medium' },
    defaults: { voice: 'bm_george', speed: 0.94, transition: 'fade', transitionDuration: 0.3 },
    scenes: ORDER.map((k, i) => scene('#000', TTS[k], cinematicScene(CODE[k]), TRANS[i])),
};
