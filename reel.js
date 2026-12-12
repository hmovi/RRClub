/* Snippets deck ("rolodex"): fanned cards, front card plays, autoplay, filters, swipe and arrow keys. */
(function(){
  var root=document.querySelector('.reel-sec');if(!root)return;
  var $=function(s,e){return (e||root).querySelector(s)},$$=function(s,e){return [].slice.call((e||root).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage=$('.reel-stage'),reel=$('.snip-deck'),all=$$('.rc'),btnP=$('[data-a=pause]'),cnt=$('.reel-count');
  var list=all.slice(),cur=0,ms=5200,t=null,paused=reduce,seen=false,hover=false;
  root.style.setProperty('--reel-ms',ms+'ms');
  function load(c){var v=$('video',c);if(v&&!v.src&&v.dataset.reel)v.src=v.dataset.reel;return v}
  function geo(){var W=stage.clientWidth,mob=W<700,cw=mob?Math.min(250,W*.66):300;root.style.setProperty('--rc-w',cw+'px');return {base:mob?Math.max(16,(W-cw)*.18):Math.max(24,W*.34-cw/2),step:mob?cw*.34:cw*.6,mob:mob}}
  function layout(){
    var g=geo(),n=list.length;
    all.forEach(function(c){if(list.indexOf(c)<0){c.classList.add('off');c.style.opacity=0;c.style.pointerEvents='none'}});
    list.forEach(function(c,i){
      var k=(i-cur+n)%n,out=n>2&&k===n-1,x,y,r,sc,o;
      c.classList.remove('off');c.classList.toggle('on',k===0);
      if(out){x=g.base-(g.mob?160:260);y=30;r=-9;sc=.94;o=0}
      else{x=g.base+k*g.step;y=k*k*(g.mob?5:7)+k*(g.mob?8:14);r=k*(g.mob?5:7);sc=1-k*.035;o=k>4?0:1}
      c.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0) rotate('+r+'deg) scale('+sc.toFixed(3)+')';
      c.style.zIndex=50-k;c.style.opacity=o;c.style.pointerEvents=o?'auto':'none';
      c.setAttribute('aria-hidden',k===0?'false':'true');
      if(k<3)load(c);
    });
    all.forEach(function(c){var v=$('video',c);if(!v)return;if(c===list[cur]&&seen&&!reduce){v.muted=true;var p=v.play();if(p&&p.catch)p.catch(function(){})}else if(!v.paused)v.pause()});
    if(cnt)cnt.textContent=(n?String(cur+1).padStart(2,'0'):'00')+' / '+String(n).padStart(2,'0');
    var on=list[cur];if(on){var b=$('.rc-prog i',on);if(b){b.style.animation='none';void b.offsetWidth;b.style.animation=''}}
    schedule();
  }
  function show(i){var n=list.length;if(!n)return;cur=((i%n)+n)%n;layout()}
  function schedule(){clearTimeout(t);root.classList.toggle('reel-run',!paused&&seen&&!hover);if(paused||!seen||hover||list.length<2)return;t=setTimeout(function(){show(cur+1)},ms)}
  function setPaused(p){paused=p;btnP.setAttribute('aria-pressed',p?'true':'false');$('.reel-lbl',btnP).textContent=p?'Play':'Pause';$('.reel-ic',btnP).textContent=p?'▶':'❚❚';schedule()}
  all.forEach(function(c){c.addEventListener('click',function(){var i=list.indexOf(c);if(i<0)return;show(i===cur?cur+1:i)})});
  $$('.reel-f').forEach(function(b){b.addEventListener('click',function(){
    $$('.reel-f').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});
    var f=b.dataset.f;list=all.filter(function(c){return f==='all'||(' '+c.dataset.tags+' ').indexOf(' '+f+' ')>-1});cur=0;layout();
  })});
  $('[data-a=next]').addEventListener('click',function(){show(cur+1)});
  $('[data-a=prev]').addEventListener('click',function(){show(cur-1)});
  btnP.addEventListener('click',function(){setPaused(!paused)});
  reel.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();show(cur+1)}else if(e.key==='ArrowLeft'){e.preventDefault();show(cur-1)}});
  stage.addEventListener('mouseenter',function(){hover=true;schedule()});
  stage.addEventListener('mouseleave',function(){hover=false;schedule()});
  var sx=null;
  stage.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)show(cur+(dx<0?1:-1));sx=null},{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;layout()},{threshold:.25}).observe(stage);else seen=true;
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(layout,120)});
  if(reduce)setPaused(true);
  layout();
})();
