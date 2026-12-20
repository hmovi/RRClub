/* Bowen Island bike day route map (Leaflet + OpenStreetMap). Lines are approximate. */
(function(){
  function init(){
    var el=document.getElementById('bowen-map'); if(!el||!window.L)return;
    var map=L.map(el,{scrollWheelZoom:false,tap:false});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    var sand='#bc9a7e';
    var mainland=[[49.2905,-123.1365],[49.2960,-123.1370],[49.3030,-123.1400],[49.3100,-123.1390],[49.3150,-123.1385],[49.3220,-123.1335],[49.3260,-123.1400],[49.3275,-123.1550],[49.3310,-123.1700],[49.3340,-123.1830],[49.3400,-123.2050],[49.3460,-123.2300],[49.3520,-123.2520],[49.3600,-123.2650],[49.3680,-123.2700],[49.3740,-123.2720]];
    var ferry=[[49.3740,-123.2720],[49.3770,-123.2900],[49.3790,-123.3100],[49.3790,-123.3300]];
    var island=[[49.3790,-123.3300],[49.3810,-123.3350],[49.3830,-123.3420],[49.3850,-123.3500],[49.3860,-123.3560],[49.3900,-123.3600],[49.3930,-123.3570],[49.3910,-123.3520],[49.3870,-123.3530],[49.3860,-123.3560]];
    L.polyline(mainland,{color:sand,weight:6,opacity:.95}).addTo(map);
    L.polyline(island,{color:sand,weight:6,opacity:.95}).addTo(map);
    L.polyline(ferry,{color:'#3a86c8',weight:4,dashArray:'2 9',lineCap:'round'}).addTo(map);
    var stops=[[[49.2905,-123.1365],'Start and finish: Denman &amp; Robson, West End'],[[49.3150,-123.1385],'Lions Gate Bridge'],[[49.3340,-123.1830],'Dundarave, Marine Drive'],[[49.3740,-123.2720],'Horseshoe Bay ferry terminal'],[[49.3790,-123.3300],'Snug Cove, Bowen Island: lunch stop'],[[49.3880,-123.3570],'Killarney Lake, Crippen Regional Park']];
    var b=[];
    stops.forEach(function(s,i){L.circleMarker(s[0],{radius:i===0?9:7,color:'#1f1f1f',weight:2,fillColor:i===0?'#1f1f1f':'#d6f4f5',fillOpacity:1}).addTo(map).bindPopup(s[1]);b.push(s[0]);});
    map.fitBounds(L.latLngBounds(b),{padding:[28,28]});
    el.addEventListener('click',function(){map.scrollWheelZoom.enable();},{once:true});
  }
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
