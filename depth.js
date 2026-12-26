const motion=matchMedia('(prefers-reduced-motion: reduce)');
const plane=document.querySelector('.plane');
const objects=[...document.querySelectorAll('.layer > *')];
const phase=[0,.52,.73,.23,.42,.88,.14,.64];
let x=0,y=0,z=0,px=0,py=0,zoom=0,raf=0,last=0;
function renderDepth(time){
 const k=1-Math.exp(-Math.min(time-last,50)/130);
 last=time;
 px+=(x-px)*k;py+=(y-py)*k;zoom+=(z-zoom)*k;
 objects.forEach((el,i)=>{
  const depth=(1-Math.cos(2*Math.PI*(zoom/1.85+phase[i])))/2;
  const scale=.7+depth*(i<4?.55:.73);
  const side=Math.sign(parseFloat(el.style.getPropertyValue('--x'))-50);
  el.style.translate=(px*scale+side*(depth-.5)*17)+'px '+(py*scale+(i%2?1:-1)*depth*24)+'px';
  el.style.scale=scale;
  el.style.opacity=(el.tagName==='IMG'?.18:.26)*(.48+.52*depth)*(.4+.6*Math.exp(-zoom*2));
 });
 plane.style.transform='translateY('+(-Math.min(1,zoom)*4)+'%) rotateX(66deg) scale('+(1+.125*Math.sin(zoom*2))+')';
 raf=Math.abs(x-px)+Math.abs(y-py)+Math.abs(z-zoom)*100>.05?requestAnimationFrame(renderDepth):0;
}
function updateDepth(){
 if(motion.matches){
  cancelAnimationFrame(raf);raf=0;
  objects.forEach(el=>{el.style.translate=el.style.scale=el.style.opacity=''});
  plane.style.removeProperty('transform');
  return;
 }
 z=Math.max(0,scrollY)/Math.max(500,document.documentElement.clientHeight);
 if(!raf)raf=requestAnimationFrame(renderDepth);
}
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 x=(.5-e.clientX/innerWidth)*24;y=(.5-e.clientY/innerHeight)*20;
 updateDepth();
},{passive:true});
addEventListener('scroll',updateDepth,{passive:true});
addEventListener('resize',updateDepth);
motion.addEventListener('change',updateDepth);
updateDepth();

