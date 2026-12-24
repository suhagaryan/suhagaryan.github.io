// The name in the hero, drawn as particles that break apart and heal.
// Without WebGL, or with reduced motion, the plain heading stays.
(()=>{
const hero=document.getElementById('hero'),cv=document.getElementById('dust'),lines=[...hero.querySelectorAll('h1 span')];
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const gl=cv.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power'});
if(!gl)return;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec2 r;uniform vec2 size;uniform float dot,s;varying float heat,a;
void main(){vec2 q=p.xy;float k=s*s;q+=vec2(r.x-.5,-r.y)*size*k*1.5;heat=p.z;a=(1.-smoothstep(.45,1.,s))*(.84+.16*r.y);
gl_Position=vec4(q.x/size.x*2.-1.,1.-q.y/size.y*2.,0,1);gl_PointSize=dot;}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying float heat,a;
void main(){vec3 c=mix(vec3(.96),vec3(1.,.2,.13),heat);gl_FragColor=vec4(c*a,a);}`));
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);
const U=n=>gl.getUniformLocation(pr,n),uS=U('size'),uD=U('dot'),uK=U('s'),aP=gl.getAttribLocation(pr,'p'),aR=gl.getAttribLocation(pr,'r'),bP=gl.createBuffer(),bR=gl.createBuffer();
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let n=0,W=0,H=0,dpr=1,T,V,P,K,R=100,first=true,seen=true,raf=0,last=0,acc=0,clock=0,idle=1e9,mx=-9999,my=-9999,px=0,py=0,shock=null;
const build=()=>{
  W=hero.clientWidth;H=hero.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
  cv.width=W*dpr;cv.height=H*dpr;gl.viewport(0,0,cv.width,cv.height);
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d',{willReadFrequently:true}),o=hero.getBoundingClientRect(),st=getComputedStyle(lines[0]);
  x.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;if('letterSpacing' in x)x.letterSpacing=st.letterSpacing;x.fillStyle='#fff';
  for(const l of lines){const b=l.getBoundingClientRect(),m=x.measureText(l.textContent),a=m.fontBoundingBoxAscent,d=m.fontBoundingBoxDescent;x.fillText(l.textContent,b.left-o.left,b.top-o.top+(b.height-a-d)/2+a)}
  const px4=x.getImageData(0,0,W,H).data;let area=0;for(let i=3;i<px4.length;i+=16)if(px4[i]>128)area+=4;
  const step=Math.max(2,Math.round(Math.sqrt(area/22000))),t=[];
  for(let j=step/2;j<H;j+=step)for(let i=step/2;i<W;i+=step)if(px4[((j|0)*W+(i|0))*4+3]>128)t.push(i,j);
  const old=P,on=n;n=t.length/2;T=new Float32Array(t);V=new Float32Array(n*2);P=new Float32Array(n*3);K=new Float32Array(n);
  const r=new Float32Array(n*2);
  for(let i=0;i<n;i++){
    r[i*2]=Math.random();r[i*2+1]=Math.random();K[i]=.012+Math.random()*.03;
    if(first){const a=Math.random()*6.283,q=(.35+Math.random()*.65)*Math.max(W,H)*.75;P[i*3]=W/2+Math.cos(a)*q;P[i*3+1]=H/2+Math.sin(a)*q}
    else{const j=on?i%on:0;P[i*3]=on?old[j*3]:T[i*2];P[i*3+1]=on?old[j*3+1]:T[i*2+1]}
  }
  first=false;R=Math.max(54,Math.min(150,W*.1));
  gl.bindBuffer(gl.ARRAY_BUFFER,bR);gl.bufferData(gl.ARRAY_BUFFER,r,gl.STATIC_DRAW);gl.enableVertexAttribArray(aR);gl.vertexAttribPointer(aR,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,bP);gl.bufferData(gl.ARRAY_BUFFER,P,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(aP);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
  gl.uniform2f(uS,W,H);gl.uniform1f(uD,step*dpr);
};
const tick=()=>{
  clock++;idle++;
  let ax=mx,ay=my;
  // Nobody touching it: something unseen keeps probing the name.
  if(idle>200&&clock>170){const b=lines[0].offsetTop,h=lines[0].offsetHeight*2,u=(clock-170)*.011;ax=W*(.5-.56*Math.cos(u));ay=b+h*(.5+.34*Math.sin(u*2.3))}
  const vx=Math.max(-40,Math.min(40,ax-px)),vy=Math.max(-40,Math.min(40,ay-py));px=ax;py=ay;
  const RR=R*R;let sr=0;if(shock){shock.r+=22;sr=shock.r;if(sr>Math.hypot(W,H))shock=null}
  for(let i=0,a=0,b=0;i<n;i++,a+=2,b+=3){
    let x=P[b],y=P[b+1],u=V[a],v=V[a+1];const k=K[i];
    u+=(T[a]-x)*k;v+=(T[a+1]-y)*k;
    let dx=x-ax,dy=y-ay,d=dx*dx+dy*dy;
    if(d<RR){d=Math.sqrt(d)||1;const f=(1-d/R);u+=dx/d*f*7+vx*f*.16;v+=dy/d*f*7+vy*f*.16}
    if(shock){dx=x-shock.x;dy=y-shock.y;d=Math.sqrt(dx*dx+dy*dy)||1;if(Math.abs(d-sr)<26){const f=26*Math.max(.15,1-sr/(W*.8))*(.4+k*20);u+=dx/d*f;v+=dy/d*f}}
    u*=.86;v*=.86;V[a]=u;V[a+1]=v;P[b]=x+=u;P[b+1]=y+=v;
    const off=(Math.abs(T[a]-x)+Math.abs(T[a+1]-y))/100;P[b+2]=clock<150?0:off>1?1:off;
  }
};
const frame=t=>{
  raf=0;if(!seen||document.hidden)return;
  acc=Math.min(acc+(last?t-last:16.7),34);last=t;
  while(acc>=16){tick();acc-=16.67}
  gl.bufferSubData(gl.ARRAY_BUFFER,0,P);
  gl.uniform1f(uK,Math.min(1,Math.max(0,scrollY/(H*.85))));
  gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,n);
  raf=requestAnimationFrame(frame);
};
const go=()=>{if(!raf&&n){last=0;raf=requestAnimationFrame(frame)}};
const at=e=>{const b=hero.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
hero.addEventListener('pointermove',e=>{const q=at(e);if(idle>200||mx<-999){px=q[0];py=q[1]}[mx,my]=q;idle=0});
hero.addEventListener('pointerleave',()=>{mx=my=-9999});
hero.addEventListener('pointerdown',e=>{const[x,y]=at(e);shock={x,y,r:0};idle=0});
for(const k of ['pointerup','pointercancel'])hero.addEventListener(k,e=>{if(e.pointerType!=='mouse')mx=my=-9999});
new IntersectionObserver(e=>{seen=e[0].isIntersecting;go()}).observe(hero);
document.addEventListener('visibilitychange',go);
cv.addEventListener('webglcontextlost',()=>{n=0;hero.classList.remove('on')});
let wait=0,lw=0,lh=0;
const start=()=>{
  build();hero.classList.add('on');document.getElementById('hint').hidden=false;lw=W;lh=H;go();
  new ResizeObserver(()=>{if(hero.clientWidth===lw&&hero.clientHeight===lh)return;clearTimeout(wait);wait=setTimeout(()=>{lw=hero.clientWidth;lh=hero.clientHeight;build();go()},120)}).observe(hero);
};
const st=getComputedStyle(lines[0]);
Promise.race([document.fonts.load(`${st.fontWeight} 100px Geist`),new Promise(r=>setTimeout(r,2500))]).then(start,start);
})();
