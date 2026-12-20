/* R&R Adventure Club calendar. One data file (/assets/data/events.json) feeds every calendar on the site.
   Markup: <div class="rrc" data-filter="all|ski|surf|daily|custom|trips|<activity-id>[,…]" data-mode="full|compact" data-controls="1" data-limit="6" data-series="expand"></div>
   Events may carry time/endTime (HH:MM, Vancouver time). Activities with a "series" label (weekly rides) show as one line in lists unless data-series="expand". */
(function(){
  'use strict';
  var DATA_URL='/assets/data/events.json?v=2', BASE='https://www.restlessreckless.com';
  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var CAT={ski:'Ski & snowboard',surf:'Surf & bike',daily:'Daily adventures',custom:'Private trips'};
  function d(s){var p=s.split('-').map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1);}
  function key(dt){return dt.getFullYear()*10000+(dt.getMonth()+1)*100+dt.getDate();}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function hm(t){if(!t)return '';var p=t.split(':').map(Number),h=p[0]%12||12;return h+(p[1]?':'+(p[1]<10?'0':'')+p[1]:'')+(p[0]<12?' am':' pm');}
  function fmt(e){
    if(e.precision==='month'){var m=d(e.start);return MONTHS[m.getMonth()]+' '+m.getFullYear()+' · exact date TBC';}
    var s=d(e.start),t=e.end?d(e.end):s,sm=MONTHS[s.getMonth()].slice(0,3),tm=MONTHS[t.getMonth()].slice(0,3);
    if(!e.end||key(s)===key(t))return WD[s.getDay()]+', '+sm+' '+s.getDate()+', '+s.getFullYear()+(e.time?' · '+hm(e.time)+(e.endTime?'–'+hm(e.endTime):''):'');
    if(s.getFullYear()!==t.getFullYear())return sm+' '+s.getDate()+', '+s.getFullYear()+' – '+tm+' '+t.getDate()+', '+t.getFullYear();
    if(sm===tm)return sm+' '+s.getDate()+'–'+t.getDate()+', '+s.getFullYear();
    return sm+' '+s.getDate()+' – '+tm+' '+t.getDate()+', '+s.getFullYear();
  }
  function match(filter,a){
    if(!filter||filter==='all')return true;
    return filter.split(',').some(function(f){f=f.trim();return f===a.id||f===a.category||(f==='trips'&&(a.category==='ski'||a.category==='surf'));});
  }
  var dataP=null;
  function load(){if(!dataP)dataP=fetch(DATA_URL).then(function(r){return r.json();});return dataP;}

  function build(root,data){
    var acts={};data.activities.forEach(function(a){acts[a.id]=a;});
    var limit=parseInt(root.getAttribute('data-limit'),10)||0,expand=root.getAttribute('data-series')==='expand';var filter=root.getAttribute('data-filter')||'all',mode=root.getAttribute('data-mode')||'full',controls=root.getAttribute('data-controls')==='1';
    var single=filter.indexOf(',')<0&&acts[filter]?acts[filter]:null;
    var today=new Date();today=new Date(today.getFullYear(),today.getMonth(),today.getDate());
    var state={cat:'all'};
    function evs(){return data.events.filter(function(e){var a=acts[e.activity];return a&&match(filter,a)&&(state.cat==='all'||a.category===state.cat);})
      .sort(function(x,y){return d(x.start)-d(y.start);});}
    function tbas(){return data.activities.filter(function(a){return a.tba&&match(filter,a)&&(state.cat==='all'||a.category===state.cat)&&!data.events.some(function(e){return e.activity===a.id;});});}
    function upcoming(){return evs().filter(function(e){var end=e.precision==='month'?new Date(d(e.start).getFullYear(),d(e.start).getMonth()+1,0):d(e.end||e.start);return end>=today;});}
    var first=upcoming()[0],cur=first?d(first.start):today;cur=new Date(cur.getFullYear(),cur.getMonth(),1);
    var feed=single?'/assets/ics/'+single.id+'.ics':'/calendar.ics';
    var webcal='webcal://www.restlessreckless.com'+feed;
    var gcal='https://calendar.google.com/calendar/r?cid='+encodeURIComponent(webcal);

    function grouped(list){var out0=[],sale={};
      list.forEach(function(e){if(e.type==='onsale'){var k=e.start;if(sale[k]){sale[k].group.push(e);return;}sale[k]={onsaleGroup:true,start:e.start,group:[e]};out0.push(sale[k]);}else out0.push(e);});
      list=out0.map(function(x){return x.onsaleGroup&&x.group.length===1?x.group[0]:x;});
      if(expand)return list;var seen={},out=[];
      list.forEach(function(e){if(e.onsaleGroup){out.push(e);return;}var a=acts[e.activity];
        if(a.series&&e.type==='trip'){if(seen[a.id])return;var all=list.filter(function(x){return x.activity===a.id&&x.type==='trip';});
          seen[a.id]=1;out.push({series:true,activity:a.id,first:all[0],last:all[all.length-1],count:all.length,start:all[0].start});}
        else out.push(e);});
      return out;}
    function seriesItem(g){var a=acts[g.activity],f=d(g.first.start),l=d(g.last.start);
      var range=MONTHS[f.getMonth()].slice(0,3)+' '+f.getDate()+' – '+MONTHS[l.getMonth()].slice(0,3)+' '+l.getDate()+', '+l.getFullYear();
      return '<li class="rrc-item rrc-'+a.category+' rrc-series"><span class="rrc-dot" aria-hidden="true"></span><div class="rrc-item-body">'+
        '<span class="rrc-when">'+esc(a.series)+' · '+esc(range)+'</span><a class="rrc-title" href="'+esc(a.url)+'">'+esc(a.name)+'</a>'+
        '<span class="rrc-where">'+g.count+' dates · next '+esc(fmt(g.first))+'</span></div>'+
        '<a class="rrc-add" href="/assets/ics/'+esc(a.id)+'.ics" download aria-label="Add all '+esc(a.name)+' dates to your calendar">+ Add all</a></li>';}
    function saleItem(g){var names=g.group.map(function(e){return acts[e.activity].name;}),a=acts[g.group[0].activity];
      var txt=names.length>2?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names.join(' and ');
      return '<li class="rrc-item rrc-'+a.category+' rrc-onsale"><span class="rrc-dot" aria-hidden="true"></span><div class="rrc-item-body">'+
        '<span class="rrc-when">'+esc(fmt(g.group[0]))+'</span><span class="rrc-title">Tickets on sale</span>'+
        '<span class="rrc-where">'+g.group.map(function(e){var x=acts[e.activity];return '<a href="'+esc(x.url)+'">'+esc(x.name)+'</a>';}).join(' · ')+'</span></div></li>';}
    function item(e){if(e.series)return seriesItem(e);if(e.onsaleGroup)return saleItem(e);var a=acts[e.activity];
      return '<li class="rrc-item rrc-'+a.category+(e.type==='onsale'?' rrc-onsale':'')+'"><span class="rrc-dot" aria-hidden="true"></span><div class="rrc-item-body">'+
        '<span class="rrc-when">'+esc(fmt(e))+'</span><a class="rrc-title" href="'+esc(a.url)+'">'+esc(e.title)+'</a>'+
        '<span class="rrc-where">'+esc(e.type==='onsale'?'Tickets on sale':a.location)+' · '+esc(CAT[a.category])+'</span></div>'+
        (e.precision==='month'?'':'<a class="rrc-add" href="/assets/ics/'+esc(a.id)+'.ics" download aria-label="Add '+esc(e.title)+' to your calendar">+ Add</a>')+'</li>';}
    function tbaList(){var t=tbas();if(!t.length)return '';
      return '<div class="rrc-tba"><p class="rrc-h">Dates to be announced</p><ul>'+t.map(function(a){
        return '<li class="rrc-'+a.category+'"><span class="rrc-dot" aria-hidden="true"></span><a href="'+esc(a.url)+'">'+esc(a.name)+'</a><span>'+esc(a.tba)+'</span></li>';}).join('')+'</ul></div>';}
    function grid(){
      var y=cur.getFullYear(),m=cur.getMonth(),startDow=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate();
      var list=evs(),cells='',monthNotes=list.filter(function(e){return e.precision==='month'&&d(e.start).getFullYear()===y&&d(e.start).getMonth()===m;});
      for(var i=0;i<startDow;i++)cells+='<div class="rrc-day rrc-empty" aria-hidden="true"></div>';
      for(var n=1;n<=days;n++){
        var dt=new Date(y,m,n),k=key(dt),dow=(dt.getDay()+6)%7,chips='';
        list.forEach(function(e){if(e.precision==='month')return;var s=d(e.start),t=d(e.end||e.start);if(k<key(s)||k>key(t))return;
          var a=acts[e.activity],isStart=k===key(s),isEnd=k===key(t),label=(isStart||dow===0||n===1);
          chips+='<a class="rrc-chip rrc-'+a.category+(e.type==='onsale'?' rrc-onsale':'')+(isStart?' rrc-s':'')+(isEnd?' rrc-e':'')+'" href="'+esc(a.url)+'" title="'+esc(e.title+' · '+fmt(e))+'">'+(label?'<span>'+(e.time&&e.type==='trip'?'<b class="rrc-t">'+esc(hm(e.time))+'</b> ':'')+esc(e.type==='onsale'?'On sale: '+a.name:e.title)+'</span>':'<span class="rrc-cont">&nbsp;</span>')+'</a>';});
        cells+='<div class="rrc-day'+(k===key(today)?' rrc-today':'')+(chips?' rrc-has':'')+'"><span class="rrc-num">'+n+'</span>'+chips+'</div>';
      }
      return '<div class="rrc-bar"><button type="button" class="rrc-nav" data-go="-1" aria-label="Previous month">‹</button><h3 class="rrc-month" aria-live="polite">'+MONTHS[m]+' '+y+'</h3><button type="button" class="rrc-nav" data-go="1" aria-label="Next month">›</button></div>'+
        (monthNotes.length?'<p class="rrc-note">'+monthNotes.map(function(e){return esc(e.title)+' (exact date TBC)';}).join(' · ')+'</p>':'')+
        '<div class="rrc-grid" role="grid"><div class="rrc-dow" role="row">'+DOW.map(function(x){return '<span role="columnheader">'+x+'</span>';}).join('')+'</div><div class="rrc-days">'+cells+'</div></div>';
    }
    function subscribe(){return '<div class="rrc-sub"><span>Sync '+(single?'this trip':'all our activities')+' to your calendar:</span>'+
      '<a href="'+gcal+'" target="_blank" rel="noopener">Google Calendar</a><a href="'+webcal+'">Apple / Outlook</a><a href="'+feed+'" download>Download .ics</a></div>';}
    function render(){
      var up=grouped(upcoming()),html='';
      if(mode==='compact'){
        html='<ul class="rrc-list">'+(up.slice(0,4).map(item).join('')||'<li class="rrc-none">New dates are announced soon.</li>')+'</ul>';
      }else{
        if(controls)html+='<div class="rrc-filters" role="group" aria-label="Filter calendar">'+['all','ski','surf','daily','custom'].map(function(c){
          return '<button type="button" data-cat="'+c+'" aria-pressed="'+(state.cat===c)+'" class="rrc-f rrc-'+c+'">'+(c==='all'?'Everything':CAT[c])+'</button>';}).join('')+'</div>';
        var hasDated=evs().length>0;
        html+='<div class="rrc-wrap'+(hasDated?'':' rrc-nodates')+'">'+(hasDated?'<div class="rrc-cal">'+grid()+'</div>':'')+
          '<div class="rrc-side">'+(up.length?'<p class="rrc-h">Coming up</p><ul class="rrc-list">'+(limit?up.slice(0,limit):up).map(item).join('')+'</ul>'+(limit&&up.length>limit?'<p class="rrc-more">Showing the next '+limit+' of '+up.length+'. Browse the months or see the <a href="/calendar">full calendar</a>.</p>':''):'')+tbaList()+'</div></div>'+subscribe();
      }
      root.innerHTML=html;
    }
    root.addEventListener('click',function(ev){
      var g=ev.target.closest('[data-go]');if(g){cur=new Date(cur.getFullYear(),cur.getMonth()+Number(g.getAttribute('data-go')),1);render();root.querySelector('.rrc-nav[data-go="'+g.getAttribute('data-go')+'"]').focus();return;}
      var f=ev.target.closest('[data-cat]');if(f){state.cat=f.getAttribute('data-cat');var u=upcoming()[0];if(u){var s=d(u.start);cur=new Date(s.getFullYear(),s.getMonth(),1);}render();var b=root.querySelector('[data-cat="'+state.cat+'"]');if(b)b.focus();}
    });
    render();
  }
  function init(){var roots=document.querySelectorAll('.rrc');if(!roots.length)return;
    load().then(function(data){roots.forEach(function(r){build(r,data);});}).catch(function(){roots.forEach(function(r){r.innerHTML='<p class="rrc-none">The calendar could not load. See <a href="/calendar">our calendar page</a>.</p>';});});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
