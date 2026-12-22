/* Upcoming event cards with filters and sign-up. Markup: <div class="ev" data-events></div>
   Reads /assets/data/events.json. Weekly rides (activities with "series") share one card, with a date picker in the sign-up form.
   Sign-ups post to /api/contact-us (HubSpot). No payment is taken here. */
(function(){
  'use strict';
  var root=document.querySelector('[data-events]');if(!root)return;
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var LONG=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var KIND={weekly:'Weekly ride',day:'Day ride',trip:'Multi-day trip'},KINDS={weekly:'Weekly rides',day:'Day rides',trip:'Multi-day trips'};
  function d(s){var p=s.split('-').map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1);}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function hm(t){var p=t.split(':').map(Number);return(p[0]%12||12)+(p[1]?':'+(p[1]<10?'0':'')+p[1]:'')+(p[0]<12?' am':' pm');}
  function day(s){var x=d(s);return W[x.getDay()]+', '+M[x.getMonth()]+' '+x.getDate()+', '+x.getFullYear();}
  function ym(s){return s.slice(0,7);}
  function tile(s){var x=d(s);return '<span class="ev-date"><small>'+M[x.getMonth()]+'</small><b>'+x.getDate()+'</b><small>'+x.getFullYear()+'</small></span>';}
  function sale(a){if(!a.onSale)return '';var x=d(a.onSale);if(x<=new Date())return 'On sale now';
    return 'On sale '+(a.onSale.length>7?M[x.getMonth()]+' '+x.getDate()+', ':LONG[x.getMonth()]+' ')+x.getFullYear();}

  fetch('/assets/data/events.json?v=3').then(function(r){if(!r.ok)throw 0;return r.json();}).then(start).catch(function(){
    root.innerHTML='<p>Events could not load. Email <a href="mailto:team@restlessreckless.com">team@restlessreckless.com</a> and we will help.</p>';});

  function start(data){
    var now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),cards=[],bySeries={};
    var acts={};data.activities.forEach(function(a){acts[a.id]=a;});
    data.events.filter(function(e){return acts[e.activity]&&acts[e.activity].kind&&d(e.end||e.start)>=today;})
      .sort(function(x,y){return d(x.start)-d(y.start);}).forEach(function(e){
        var a=acts[e.activity];
        if(a.series){if(bySeries[a.id]){bySeries[a.id].dates.push(e);return;}bySeries[a.id]={a:a,dates:[e]};cards.push(bySeries[a.id]);}
        else cards.push({a:a,dates:[e]});});
    var f={kind:'',sport:'',region:'',month:''},shown=[];
    function uniq(list){return list.filter(function(x,i){return list.indexOf(x)===i;});}
    function flat(fn){return uniq([].concat.apply([],cards.map(fn)));}
    function sel(key,label,all,opts){return '<label>'+label+'<select data-f="'+key+'"><option value="">'+all+'</option>'+opts.map(function(o){return '<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>';}).join('')+'</select></label>';}
    function same(x){return [x,x];}
    root.innerHTML='<div class="ev-head"><div><p class="eyebrow">Coming up</p><h2>Pick your next <span class="sand">adventure.</span></h2></div></div>'+
      '<div class="ev-filters" role="group" aria-label="Filter events">'+
        sel('kind','Event type','All types',['weekly','day','trip'].filter(function(k){return cards.some(function(c){return c.a.kind===k;});}).map(function(k){return [k,KINDS[k]];}))+
        sel('sport','Activity','All activities',flat(function(c){return c.a.sports;}).sort().map(same))+
        sel('region','Location','All locations',flat(function(c){return [c.a.region];}).sort().map(same))+
        sel('month','Month','Any month',flat(function(c){return c.dates.map(function(e){return ym(e.start);});}).sort().map(function(m){var x=d(m);return [m,LONG[x.getMonth()]+' '+x.getFullYear()];}))+
        '<button type="button" class="ev-reset">Reset</button></div>'+
      '<div class="ev-bar"><p class="ev-count" role="status" aria-live="polite"></p><div class="ev-arrows"><button type="button" data-dir="-1" aria-label="Previous events">‹</button><button type="button" data-dir="1" aria-label="Next events">›</button></div></div>'+
      '<div class="ev-out"></div>'+
      '<dialog class="ev-dlg" aria-labelledby="ev-dlg-t"></dialog>';
    var out=root.querySelector('.ev-out'),count=root.querySelector('.ev-count'),dlg=root.querySelector('dialog'),btns=root.querySelectorAll('.ev-arrows button');

    function card(c,i){var a=c.a,e=c.dates[0],last=c.dates[c.dates.length-1],end=c.dates.length>1?last.start:e.end,when;
      if(a.series)when=esc(a.series)+' · '+c.dates.length+(c.dates.length===1?' date':' dates');
      else when=e.time?W[d(e.start).getDay()]+' · '+hm(e.time)+(e.endTime?' to '+hm(e.endTime):''):Math.round((d(e.end)-d(e.start))/864e5)+1+' days';
      return '<li class="ev-card"><p class="ev-kind">'+KIND[a.kind]+' · '+esc(a.sports.join(', '))+'</p><h3><a href="'+esc(a.url)+'">'+esc(a.name)+'</a></h3><p class="ev-place">'+esc(a.location)+'</p>'+
        '<div class="ev-dates">'+tile(e.start)+(end&&end!==e.start?'<span aria-label="to">–</span>'+tile(end):'')+'</div><p class="ev-when">'+when+'</p>'+
        (a.level?'<p class="ev-spots">'+esc(a.level)+'</p>':'')+
        '<p class="ev-status">'+esc(sale(a))+'</p>'+(a.spots?'<p class="ev-spots">'+a.spots+' spots per '+(a.kind==='trip'?'trip':'ride')+'</p>':'')+
        '<div class="ev-price"><div><b>'+esc(a.price)+'</b><span>per person</span>'+(a.extra?'<span>'+esc(a.extra)+'</span>':'')+(a.rental?'<span>Bring a bike, or rent from our partners for less.</span>':'')+'</div>'+
        '<button type="button" class="btn btn-dark" data-sign="'+i+'" aria-label="Sign up for '+esc(a.name)+', '+esc(day(e.start))+'">Sign up</button></div><a class="ev-more" href="'+esc(a.url)+'" aria-label="Details for '+esc(a.name)+'">See details</a></li>';}
    function render(){
      shown=cards.map(function(c){if((f.kind&&c.a.kind!==f.kind)||(f.sport&&c.a.sports.indexOf(f.sport)<0)||(f.region&&c.a.region!==f.region))return null;
        var ds=f.month?c.dates.filter(function(e){return ym(e.start)===f.month;}):c.dates;return ds.length?{a:c.a,dates:ds}:null;}).filter(Boolean)
        .sort(function(x,y){return d(x.dates[0].start)-d(y.dates[0].start);});
      out.innerHTML=shown.length?'<ul class="ev-track" tabindex="0" aria-label="Upcoming events">'+shown.map(card).join('')+'</ul>':'<p class="ev-none">No events match those filters. Try another month or activity, or reset the filters.</p>';
      var tr=out.querySelector('.ev-track');if(tr)tr.addEventListener('scroll',function(){requestAnimationFrame(pos);},{passive:true});pos();}
    function pos(){var tr=out.querySelector('.ev-track');if(!tr){count.textContent='0 events';btns[0].disabled=btns[1].disabled=true;return;}
      var step=tr.children[0].offsetWidth+14,per=Math.max(1,Math.floor((tr.clientWidth+14)/step+.05)),first=Math.round(tr.scrollLeft/step),max=tr.scrollWidth-tr.clientWidth;
      if(tr.scrollLeft>=max-4)first=Math.max(0,shown.length-per);
      var from=first+1,to=Math.min(shown.length,first+per),txt='Showing '+(from===to?from:from+' to '+to)+' of '+shown.length+(shown.length===1?' event':' events');
      if(count.textContent!==txt)count.textContent=txt;btns[0].disabled=tr.scrollLeft<4;btns[1].disabled=tr.scrollLeft>=max-4;}
    function open(c){var a=c.a,e=c.dates[0],s=sale(a);
      dlg.innerHTML='<button type="button" class="ev-x" aria-label="Close">×</button><h3 id="ev-dlg-t">'+esc(a.name)+'</h3><p class="ev-sum">'+esc(a.series?a.series:e.end?day(e.start)+' to '+day(e.end):day(e.start)+(e.time?', '+hm(e.time):''))+' · '+esc(a.price)+' per person.'+(a.extra?' '+esc(a.extra):'')+'</p>'+
        '<form class="form"><input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">'+
        (a.series?'<div><label for="ev-date">Which date?</label><select id="ev-date" name="date">'+c.dates.map(function(x){return '<option>'+esc(day(x.start)+(x.time?', '+hm(x.time):''))+'</option>';}).join('')+'</select></div>':'')+
        '<div class="ev-two"><div><label for="ev-name">Name</label><input id="ev-name" name="firstname" required maxlength="80" autocomplete="name"></div><div><label for="ev-n">How many people?</label><input id="ev-n" name="people" type="number" min="1" max="20" value="1" required></div></div>'+
        '<div><label for="ev-mail">Email</label><input id="ev-mail" name="email" type="email" required autocomplete="email"></div>'+
        (a.rental?'<div><label for="ev-bike">Bike</label><select id="ev-bike" name="bike"><option>Bringing my own</option><option>I want to rent from a partner</option></select></div>':'')+
        '<p class="ev-fine">'+(s==='On sale now'?'No payment now. We will email you how to pay and confirm your spot.':'Tickets: '+esc(s.charAt(0).toLowerCase()+s.slice(1))+'. No payment now: we will email you when they open. Your spot is confirmed once you have a ticket.')+' See our <a href="/privacy">privacy policy</a>.</p>'+
        '<button class="btn btn-dark" type="submit">Sign up</button><p class="form-status" role="status" aria-live="polite"></p></form>';
      var form=dlg.querySelector('form'),st=dlg.querySelector('.form-status');
      form.addEventListener('submit',function(ev){ev.preventDefault();var v={};new FormData(form).forEach(function(x,k){v[k]=x;});if(v.company)return;
        var b=form.querySelector('[type=submit]');b.disabled=true;st.className='form-status';st.textContent='Sending…';
        var when=v.date||(e.end?day(e.start)+' to '+day(e.end):day(e.start)+(e.time?', '+hm(e.time):''));
        fetch('/api/contact-us',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({firstname:v.firstname,email:v.email,page:location.pathname,
          message:'EVENT SIGN-UP\nEvent: '+a.name+'\nDate: '+when+'\nPeople: '+v.people+(v.bike?'\nBike: '+v.bike:'')+'\nPrice shown: '+a.price})})
        .then(function(r){if(!r.ok)throw 0;form.innerHTML='<p class="form-status ok" role="status" tabindex="-1">You are on the list for '+esc(a.name)+', '+esc(when)+'. We will email you with the next steps.</p>';form.firstChild.focus();
          if(window.va)window.va('event',{name:'event-signup'});})
        .catch(function(){b.disabled=false;st.classList.add('err');st.innerHTML='Sorry, that did not go through. Email us at <a href="mailto:team@restlessreckless.com">team@restlessreckless.com</a>.';});});
      dlg.showModal();}
    root.addEventListener('change',function(ev){var k=ev.target.getAttribute('data-f');if(k){f[k]=ev.target.value;render();}});
    root.addEventListener('click',function(ev){var t=ev.target,b;
      if(t.closest('.ev-reset')){f={kind:'',sport:'',region:'',month:''};root.querySelectorAll('[data-f]').forEach(function(s){s.value='';});render();}
      else if((b=t.closest('[data-dir]'))){var tr=out.querySelector('.ev-track');if(tr)tr.scrollBy({left:Number(b.getAttribute('data-dir'))*(tr.clientWidth+14),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});}
      else if((b=t.closest('[data-sign]')))open(shown[+b.getAttribute('data-sign')]);
      else if(t.closest('.ev-x')||t===dlg)dlg.close();});
    window.addEventListener('resize',pos);
    render();
  }
})();
