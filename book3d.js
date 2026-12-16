(function(){
var box=document.getElementById('book3d'); if(!box||!window.THREE) return;
var T3=THREE, renderer;
try{renderer=new T3.WebGLRenderer({antialias:true,alpha:true});}catch(e){return}
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var W=2.3,H=3.32,D=.42,B=.05;
var scene=new T3.Scene(), cam=new T3.PerspectiveCamera(26,1,.1,100);
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.outputColorSpace=T3.SRGBColorSpace;
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T3.PCFShadowMap;
box.appendChild(renderer.domElement); box.classList.add('live');
scene.add(new T3.HemisphereLight(0xffffff,0xd9d4cc,2.25));
var sun=new T3.DirectionalLight(0xffffff,1.35); sun.position.set(-3,5,6); sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024); sun.shadow.radius=9;
['left','bottom'].forEach(function(k){sun.shadow.camera[k]=-5}); ['right','top'].forEach(function(k){sun.shadow.camera[k]=5});
scene.add(sun);

function canvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tex(c){var t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
function grain(g,w,h,a){for(var i=0;i<w*h/90;i++){g.fillStyle='rgba('+(Math.random()<.5?'0,0,0,':'255,255,255,')+a*Math.random()+')';g.fillRect(Math.random()*w,Math.random()*h,2,2)}}
function wrap(g,text,x,y,max,lh){var words=text.split(' '),line='';words.forEach(function(w){var t=line?line+' '+w:w;if(g.measureText(t).width>max&&line){g.fillText(line,x,y);y+=lh;line=w}else line=t});g.fillText(line,x,y);return y+lh}
function page(items,num){
  var c=canvas(720,1040),g=c.getContext('2d');
  g.fillStyle='#fbf8f0';g.fillRect(0,0,720,1040);grain(g,720,1040,.05);
  var y=items.top||250;
  items.list.forEach(function(it){
    g.fillStyle=it.color||'#1d1b18';g.textAlign=it.center?'center':'left';
    g.font=(it.style||'')+' '+Math.round(it.size*1.25)+'px '+(it.sans?'"Source Sans 3",sans-serif':'Fraunces,Georgia,serif');
    y=wrap(g,it.text,it.center?360:70,y,580,it.size*1.7)+(it.gap||0);
  });
  if(num){g.textAlign='center';g.fillStyle='#7a756b';g.font='24px Fraunces,Georgia,serif';g.fillText(num,360,975)}
  return tex(c);
}
function edges(vertical){
  var c=canvas(256,256),g=c.getContext('2d');g.fillStyle='#f1ebdd';g.fillRect(0,0,256,256);
  for(var i=0;i<256;i+=2){g.fillStyle='rgba(120,105,80,'+(.12+Math.random()*.25)+')';vertical?g.fillRect(i,0,1,256):g.fillRect(0,i,256,1)}
  return tex(c);
}
function spine(){
  var c=canvas(128,1024),g=c.getContext('2d');g.fillStyle='#1b1d22';g.fillRect(0,0,128,1024);grain(g,128,1024,.08);
  g.translate(64,512);g.rotate(Math.PI/2);g.fillStyle='#e9ad86';g.textAlign='center';g.textBaseline='middle';g.font='600 46px Fraunces,Georgia,serif';g.fillText('AI  ON  CALL',0,0);
  return tex(c);
}
var loader=new T3.TextureLoader();
function img(src){var t=loader.load(src,function(){dirty=true});t.colorSpace=T3.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
function mat(o){return new T3.MeshStandardMaterial(Object.assign({roughness:.62,metalness:0},o))}
function mesh(geo,m,x,y,z,parent){var o=new T3.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}

var dirty=true, book, leaves=[], cover, pivot=new T3.Group(); scene.add(pivot);
function build(){
  book=new T3.Group(); pivot.add(book);
  var cloth=mat({color:0x1b1d22});
  var back=img('cover-back.webp'), front=img('cover-front.webp');
  mesh(new T3.BoxGeometry(W,H,B),[cloth,cloth,cloth,cloth,cloth,mat({map:back})],W/2,0,-D/2,book);
  var side=mat({map:edges(true),roughness:.9}), cap=mat({map:edges(false),roughness:.9});
  var last=page({top:380,list:[{text:'Read the full book',size:50,center:true,style:'600',gap:20},{text:'AI on Call ebook on Lulu',size:30,center:true,sans:true,color:'#1f6f5c'},{text:'2026',size:28,center:true,sans:true}]},'7');
  mesh(new T3.BoxGeometry(W-.07,H-.1,D-B),[side,side,cap,cap,mat({map:last,roughness:.95}),cloth],(W-.07)/2,0,0,book);
  mesh(new T3.BoxGeometry(B,H,D+B),[cloth,mat({map:spine()}),cloth,cloth,cloth,cloth],-B/2+.005,0,0,book);
  cover=new T3.Group(); cover.position.set(0,0,D/2); book.add(cover);
  var inside=canvas(720,1040),g=inside.getContext('2d');g.fillStyle='#e9e2d2';g.fillRect(0,0,720,1040);grain(g,720,1040,.08);
  g.fillStyle='#6d665a';g.textAlign='center';g.font='600 40px Fraunces,Georgia,serif';g.fillText('AI on Call',360,520);
  var it=tex(inside); it.wrapS=T3.RepeatWrapping;
  mesh(new T3.BoxGeometry(W,H,B),[cloth,cloth,cloth,cloth,mat({map:front,roughness:.5}),mat({map:it})],W/2,0,0,cover);
  var pages=[
    [page({top:330,list:[{text:'AI on Call',size:74,center:true,style:'600',gap:24},{text:'Real Stories from Healthcare’s High-Stakes Bet on Machine Intelligence',size:34,center:true,style:'italic',gap:200},{text:'Sri Sudheera Chitipolu',size:30,center:true}]}),
     page({top:330,list:[{text:'What happens when a hospital actually bets on AI?',size:56,style:'600'}]},'2')],
    [page({list:[{text:'Not the pitch deck. Not the demo.',size:42,style:'600',gap:30},{text:'The real rollout, with real patients, real budgets, and real consequences when it went right, and when it didn’t.',size:36}]},'3'),
     page({list:[{text:'AI on Call follows seven make-or-break decisions through more than two dozen documented healthcare AI deployments, drawn from named organizations, published studies, court filings, and vendors’ own disclosed results.',size:34,gap:30},{text:'Never a hypothetical.',size:36,style:'600'}]},'4')],
    [page({top:360,list:[{text:'A vendor’s best story doesn’t cancel out its worst one.',size:52,center:true,style:'italic'}]},'5'),
     page({top:380,list:[{text:'Seven decisions. More than two dozen deployments.',size:42,center:true,style:'600'}]},'6')]
  ];
  pages.forEach(function(p,i){
    var w=W-.08,h=H-.12,leaf=new T3.Group(); book.add(leaf);
    var geo=new T3.PlaneGeometry(w,h,30,1);
    var bt=p[1]; bt.wrapS=T3.RepeatWrapping; bt.repeat.x=-1; bt.offset.x=1;
    var a=new T3.Mesh(geo,mat({map:p[0],side:T3.FrontSide,roughness:.95})), b=new T3.Mesh(geo,mat({map:bt,side:T3.BackSide,roughness:.95}));
    a.receiveShadow=b.receiveShadow=true; leaf.add(a); leaf.add(b);
    leaves.push({group:leaf,geo:geo,w:w,t:0,i:i,n:pages.length});
  });
  it.repeat.x=1;
}
function bend(L){
  var p=L.geo.attributes.position, seg=30, ds=L.w/seg, x=0, z=0, xs=[0], zs=[0], k;
  var t=ease(L.t), lift=Math.sin(Math.PI*t);
  for(k=1;k<=seg;k++){var u=(k-.5)/seg, a=Math.PI*t+lift*(.75*(1-u)-.55*u); x+=Math.cos(a)*ds; z+=Math.sin(a)*ds; xs.push(x); zs.push(z)}
  for(var v=0;v<p.count;v++){k=v%(seg+1); p.setX(v,xs[k]+.004); p.setZ(v,zs[k])}
  p.needsUpdate=true; L.geo.computeVertexNormals(); L.geo.computeBoundingSphere();
  var flatR=D/2-B/2+.004+(L.n-L.i)*.003, flatL=D/2+B/2+.004+L.i*.003;
  L.group.position.z=flatR+(flatL-flatR)*t;
}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

var step=0, max=4, openT=0, rx=-.06, ry=-.42, vx=0, vy=0, touched=false, down=null, dist=10, clock=0;
var label=document.getElementById('bkState'), nextBtn=document.getElementById('bkNext'), prevBtn=document.getElementById('bkPrev'), closeBtn=document.getElementById('bkClose');
function ui(){
  nextBtn.textContent=step===0?'Open the book':'Next page'; nextBtn.disabled=step===max;
  prevBtn.disabled=step===0; closeBtn.disabled=step===0;
  label.textContent=step===0?'Drag to turn the book. Click it to open.':(step===max?'End of preview. Drag to look around.':'Click a page to turn it. Drag to look around.');
}
function go(n){n=Math.max(0,Math.min(max,n)); if(n!==step){if(step===0){ry=((ry+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; vy=0} step=n; touched=true; ui(); dirty=true}}
nextBtn.onclick=function(){go(step+1)}; prevBtn.onclick=function(){go(step-1)}; closeBtn.onclick=function(){go(0)};
var el=renderer.domElement;
el.tabIndex=0; el.setAttribute('role','img'); el.setAttribute('aria-label','Interactive 3D copy of the book AI on Call. Use left and right arrow keys to turn pages.');
el.addEventListener('pointerdown',function(e){down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,moved:false};el.setPointerCapture(e.pointerId);touched=true});
el.addEventListener('pointermove',function(e){ if(!down)return; var dx=e.clientX-down.lx,dy=e.clientY-down.ly; down.lx=e.clientX; down.ly=e.clientY;
  if(Math.abs(e.clientX-down.x)+Math.abs(e.clientY-down.y)>6)down.moved=true;
  vy=dx*.008; ry+=vy; vx=dy*.006; rx=Math.max(-.8,Math.min(.6,rx+vx)); dirty=true});
el.addEventListener('pointerup',function(e){ if(down&&!down.moved){var r=el.getBoundingClientRect(); vx=vy=0; go(step===0?1:(e.clientX-r.left<r.width/2?step-1:step+1))} down=null});
el.addEventListener('pointercancel',function(){down=null});
el.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='Enter'){go(step+1);e.preventDefault()} if(e.key==='ArrowLeft'){go(step-1);e.preventDefault()} if(e.key==='Escape')go(0)});

var floor=new T3.Mesh(new T3.PlaneGeometry(30,30),new T3.ShadowMaterial({opacity:.07})); floor.rotation.x=-Math.PI/2; floor.position.y=-H/2-.03; floor.receiveShadow=true; scene.add(floor);
var sc=canvas(256,256),sg=sc.getContext('2d'),rg=sg.createRadialGradient(128,128,0,128,128,128);rg.addColorStop(0,'rgba(20,20,20,.42)');rg.addColorStop(1,'rgba(20,20,20,0)');sg.fillStyle=rg;sg.fillRect(0,0,256,256);
var blob=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(sc),transparent:true,depthWrite:false})); blob.rotation.x=-Math.PI/2; blob.position.y=-H/2-.02; scene.add(blob);

function size(){var w=box.clientWidth,h=box.clientHeight; if(!w||!h)return; renderer.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); dirty=true}
function fit(width){var t=Math.tan(cam.fov*Math.PI/360); return Math.max((H*1.09)/(2*t),(width*1.08)/(2*t*cam.aspect))}
var prev=performance.now();
function frame(now){
  var dt=Math.min(.05,(now-prev)/1000); prev=now; clock+=dt;
  var moving=false, target=step>0?1:0, speed=dt*1.4;
  if(openT!==target){openT=target>openT?Math.min(target,openT+speed):Math.max(target,openT-speed);moving=true}
  var o=ease(openT); cover.rotation.y=-Math.PI*o; book.position.x=-(W/2)*(1-o);
  leaves.forEach(function(L){var tg=step>L.i+1?1:0; if(L.t!==tg){L.t=tg>L.t?Math.min(tg,L.t+dt*1.25):Math.max(tg,L.t-dt*1.25);moving=true} bend(L)});
  if(!down){
    if(step>0){ry+=(0-ry)*Math.min(1,dt*2.2)*(Math.abs(vy)<.002?1:0); rx+=(-.04-rx)*Math.min(1,dt*2)*(touched?1:0)}
    ry+=vy; vy*=.9; if(Math.abs(vy)<.0005)vy=0;
    if(step===0&&!touched&&!still){ry=-.42+Math.sin(clock*.55)*.55;moving=true}
  }
  var nd=fit(W+(W)*o); if(Math.abs(nd-dist)>.002){dist+=(nd-dist)*Math.min(1,dt*5);moving=true}
  pivot.rotation.set(rx*.35,ry,0);
  cam.position.set(0,dist*(.11+.15*o),dist); cam.lookAt(0,-.06,0);
  if(o>.01) pivot.rotation.x=rx*.35-.16*o;
  floor.position.y=-H/2-.03-.35*o; blob.position.y=floor.position.y+.01; blob.scale.set(W*(1.35+o),1.25,1);
  if(moving||down||vy||dirty||step>0){renderer.render(scene,cam);dirty=false}
  requestAnimationFrame(frame);
}
function start(){build();size();dist=fit(W);ui();new ResizeObserver(size).observe(box);requestAnimationFrame(frame)}
var fonts=document.fonts?Promise.all(['600 40px Fraunces','400 30px "Source Sans 3"'].map(function(f){return document.fonts.load(f)})).catch(function(){}):Promise.resolve();
Promise.race([fonts,new Promise(function(r){setTimeout(r,2000)})]).then(start);
})();
