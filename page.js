'use strict';
{
// One clock drives everything: the water level, the surface, the symbol and the words.
const $=s=>document.querySelector(s),root=document.documentElement,main=$('main'),water=$('#water path'),sym=$('#symbol');
const h1=$('h1'),contact=$('#contact'),lang=$('#lang'),rimClip=$('#under');
const T=JSON.parse($('#content').textContent),still=matchMedia('(prefers-reduced-motion:reduce)');
const WL=.54193,UNIT=1760.2,N=300,u=new Float32Array(N+1),v=new Float32Array(N+1);
let W=1,H=1,Y=0,home=0,size=1,shift=0,level=0,awake=false,last=0,lag=0,busy=false,pending=null,py=null,box='',anims=[],tide=null,pull=null,dent=0,dentX=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ease={over:t=>1+1.9*(t-1)**3+.9*(t-1)**2,out:t=>1-(1-t)**4,io:t=>t<.5?4*t**3:1-(-2*t+2)**3/2};

function measure(){
  W=main.clientWidth;H=main.clientHeight;home=sym.offsetLeft;size=sym.offsetWidth;Y=sym.offsetTop+size*WL;
}
function push(x,f,w=26){const c=x/W*N,k=w/W*N;for(let i=0;i<=N;i++)v[i]+=f*Math.exp(-(((i-c)/k)**2));wake()}
// 1 inside the bowl, where the surface is part of the mark and has to lie flat
function hold(x){const l=home+shift,r=l+size,e=size*.12;return clamp((Math.min(x-l,r-x)+e)/e,0,1)*(1-clamp((level-Y)/90,0,1))**2}
function step(){
  const c=.2;
  for(let i=1;i<N;i++)v[i]+=(u[i-1]+u[i+1]-2*u[i])*c;
  v[0]+=(u[1]-u[0])*c;v[N]+=(u[N-1]-u[N])*c;
  let e=0;
  for(let i=0;i<=N;i++){const k=hold(i/N*W);v[i]=(v[i]*.965-u[i]*.0022)*(1-k);u[i]=(u[i]+v[i])*(1-k);e=Math.max(e,Math.abs(u[i]),Math.abs(v[i])*6)}
  return e;
}
function paint(){
  const phone=W<H,cap=phone?24:15,k=phone?.35+.65*clamp((level-Y)/140,0,1):1,dip=i=>dent?dent*Math.exp(-(((i/N*W-dentX)/(W*.2))**2))*(1-hold(i/N*W)):0,top=i=>(level+k*cap*Math.tanh(u[i]/cap)+dip(i)).toFixed(2);
  let d='M0 '+(H+60)+'L0 '+top(0);for(let i=1;i<=N;i++)d+='L'+(i/N*W).toFixed(1)+' '+top(i);
  water.setAttribute('d',d+'L'+W+' '+(H+60)+'Z');
  rimClip.setAttribute('y',(1044+(level-Y)/size*UNIT).toFixed(1));
  sym.style.transform=shift?'translateX('+shift.toFixed(2)+'px)':'';
}
function tween(ms,delay,curve,fn,done){const a={t:-delay,ms,curve,fn,done};anims.push(a);wake();return a}
// the level has one owner at a time: a new move takes over from wherever the water is now
function flow(to,ms,delay,curve,done){anims=anims.filter(a=>a!==tide);let from=null;tide=tween(ms,delay,curve,t=>{from??=level;level=from+(to-from)*t},()=>{tide=null;done&&done()})}
function tilt(ms,delay,f){tween(ms,delay,t=>t,(t,dt)=>{for(let i=0;i<=N;i++)v[i]+=Math.cos(i/N*Math.PI*(W<H?1:2))*f*dt*(1-t)})}   // on a phone the water leans from side to side
function wake(){if(!awake&&!still.matches){awake=true;last=performance.now();requestAnimationFrame(frame)}}
function frame(now){
  const dt=Math.min(40,now-last);last=now;
  for(const a of[...anims]){a.t+=dt;if(a.t<0)continue;const t=Math.min(1,a.t/a.ms);a.fn(a.curve(t),dt);if(t===1){anims.splice(anims.indexOf(a),1);a.done&&a.done()}}
  if(dent){const want=pull&&pull.on?pull.dent:0;dent+=(want-dent)*Math.min(1,dt/(want?60:110));if(!want&&dent<.3)dent=0}
  let e=1;for(lag+=dt;lag>=8;lag-=8)e=step();
  paint();
  if(anims.length||e>.12||dent&&!pull)requestAnimationFrame(frame);else{u.fill(0);v.fill(0);paint();awake=false}
}

const after=(ms,fn)=>tween(1,ms,t=>t,()=>{},fn);      // same clock as the motion, so a hidden tab pauses all of it together
const words=[h1,contact,lang],sink=a=>a.forEach(e=>e.classList.add('down')),rise=(...a)=>a.forEach(e=>e.classList.remove('down'));

// Any interruption (resize, back, reduced motion, leaving the page) lands on the finished page.
function settle(){
  anims=[];tide=pull=null;dent=0;root.classList.remove('pulling');if(pending)write(pending);pending=null;busy=false;
  u.fill(0);v.fill(0);rise(...words);
  measure();shift=0;level=Y;box=W+'x'+H;paint();
}
function intro(){
  // the mark stands complete from the first frame; the water comes up to its line and brings the words with it
  sink(W<H?[h1]:[h1,contact]);   // on a phone the rising water itself uncovers the contact lines
  const slow=W<H?1.5:1;level=H+20;paint();          // a phone shows less water, so it gets more time
  flow(Y,W<H?800:620,0,W<H?ease.over:ease.out);
  tilt(380*slow,0,W<H?.012:.004);   // the surface arrives a little tilted
  after(W<H?120:190,()=>rise(h1));after(270,()=>rise(contact));
}

function write(code){
  const t=T[code],o=T[code==='he'?'en':'he'],oc=code==='he'?'en':'he';
  root.lang=code;root.dir=t.dir;document.title=t.title;$('meta[name=description]').content=t.description;
  h1.replaceChildren(...t.lines.flatMap((s,i)=>{const a=document.createElement('span'),b=document.createElement('span');a.className='ln';b.textContent=s;a.append(b);return i?[' ',a]:[a]}));
  $('#name').textContent=t.name;$('#cta').textContent=t.contact;$('#whale').ariaLabel=t.wink;
  $('#other').textContent=t.other;lang.lang=lang.hreflang=oc;lang.href=o.file;
}
function change(code,record){
  if(busy||code===root.lang)return;
  pull=null;                                    // a finger still on the water lets go of it here
  if(record)try{history.pushState(null,'',T[code].file)}catch{}
  if(still.matches){write(code);settle();return}
  const p0=home,p1=W-home-size,far=Math.abs(p1-p0)>8;
  busy=true;pending=code;sink(far?words:[h1]);
  let prev=p0,at=p0;
  const turn=()=>{write(code);pending=null;measure();shift=far?at-home:0};
  if(far)tween(480,0,ease.io,t=>{               // the bowl sets off at once and pushes one long wave ahead of it
    at=p0+(p1-p0)*t;shift=at-home;const s=at-prev;prev=at;
    push(at+(s>0?size*1.12:-size*.12),-clamp(Math.abs(s)*.03,0,.75),size*.1);
    push(at+(s>0?-size*.12:size*1.12),clamp(Math.abs(s)*.024,0,.6),size*.12);
  },()=>{shift=0});
  else{flow(H+20,210,0,t=>t*t,()=>{turn();rise(h1,lang);flow(Y,720,30,ease.over);tilt(420,30,.014)})}   // no room to sail: the water leaves with the old words and returns with the new
  if(far)after(135,turn);
  if(far){after(155,()=>rise(lang));after(270,()=>rise(h1));after(310,()=>rise(contact))}
  after(far?500:620,()=>{busy=false});
}
const here=()=>/\/en(\.html)?$/.test(location.pathname)?'en':'he';

lang.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();change(lang.hreflang,true)});
addEventListener('popstate',()=>{if(busy)settle();change(here(),false)});
addEventListener('pagehide',settle);
still.addEventListener('change',settle);
main.addEventListener('pointermove',e=>{      // one wave each time the pointer crosses the line, as strong as the crossing
  if(still.matches||busy||pull)return;const y=e.clientY-main.getBoundingClientRect().top;
  if(py!==null&&(py-Y)*(y-Y)<=0&&py!==y)push(e.clientX,clamp((y-py)*.14,-2.4,2.4),W*.022+14);
  py=y;
});
main.addEventListener('pointerleave',()=>py=null);
main.addEventListener('pointerdown',e=>{if(!still.matches&&!busy&&!e.target.closest('a,#whale'))push(e.clientX,1.8,W*.022+14)});
// A long pull down empties the page; letting go fills it again. The water in the bowl is the mark's own and stays.
function grab(x,y){if(!still.matches&&!busy&&scrollY<=0)pull={x,y,on:false}}
function drag(x,y){
  const p=pull;if(!p)return false;const dy=y-p.y;
  if(!p.on){if(dy<8||dy<Math.abs(x-p.x)){if(dy<-8||Math.abs(x-p.x)>12)pull=null;return false}p.on=true;p.y=y;p.from=level;anims=anims.filter(a=>a!==tide);tide=null}
  const to=clamp(p.from+Math.max(0,y-p.y)*1.7,Y,H+20);p.dent=Math.min(W*.08,40)*clamp((to-Y)/60,0,1);dentX=x;dent=dent||.01;level=to;wake();return true;
}
function drop(){
  const p=pull;pull=null;if(!p||!p.on)return;
  const fill=()=>{flow(Y,760,40,ease.over);tilt(460,40,.015)};
  if(level-Y>(H-Y)*.4)flow(H+20,Math.max(1,170*(H+20-level)/(H-Y)),0,t=>t,fill);else flow(Y,420,0,ease.out);
}
main.addEventListener('touchstart',e=>{if(e.touches.length===1&&!(visualViewport?.scale>1.01))grab(e.touches[0].clientX,e.touches[0].clientY);},{passive:true});
document.addEventListener('touchstart',e=>{if(e.touches.length>1)drop()},{passive:true});
main.addEventListener('touchmove',e=>{const t=e.touches[0];if(e.touches.length>1)drop();else if(drag(t.clientX,t.clientY)&&e.cancelable)e.preventDefault()},{passive:false});
for(const k of['touchend','touchcancel'])main.addEventListener(k,drop);
main.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&!e.target.closest('h1,a'))grab(e.clientX,e.clientY)});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&pull){if(!e.buttons)drop();else if(drag(e.clientX,e.clientY))root.classList.add('pulling')}});
const leave=()=>{drop();setTimeout(()=>root.classList.remove('pulling'))};
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerType==='mouse')leave()});
addEventListener('blur',leave);document.addEventListener('visibilitychange',leave);

$('#whale').addEventListener('click',()=>{
  if(root.classList.contains('pulling'))return;
  sym.classList.remove('wink');void sym.offsetWidth;sym.classList.add('wink');
  if(!still.matches&&!busy){push(home-size*.1,-.9,size*.08);push(home+size*1.1,-.9,size*.08)}
});
$('#eye').addEventListener('animationend',()=>sym.classList.remove('wink'));
const ro=new ResizeObserver(()=>{if(main.clientWidth+'x'+main.clientHeight!==box)settle()});
settle();ro.observe(main);
if(!still.matches)intro();
}
