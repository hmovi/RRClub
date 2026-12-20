/* Seymour Valley bike day route map (Leaflet + OpenStreetMap). Lines are approximate. */
(function(){
  function init(){
    var el=document.getElementById('seymour-map'); if(!el||!window.L)return;
    var map=L.map(el,{scrollWheelZoom:false,tap:false});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    var route=[[49.2905,-123.1365],[49.2960,-123.1370],[49.3030,-123.1400],[49.3100,-123.1390],[49.3150,-123.1385],[49.3220,-123.1335],[49.3200,-123.1150],[49.3150,-123.0950],[49.3105,-123.0800],[49.3110,-123.0650],[49.3140,-123.0450],[49.3200,-123.0250],[49.3300,-123.0160],[49.3400,-123.0130],[49.3480,-123.0100],[49.3600,-123.0050],[49.3750,-122.9980],[49.3900,-122.9900],[49.4050,-122.9820],[49.4200,-122.9760],[49.4380,-122.9700]];
    L.polyline(route,{color:'#bc9a7e',weight:6,opacity:.95}).addTo(map);
    var stops=[[[49.2905,-123.1365],'Start and finish: Denman &amp; Robson, West End'],[[49.3150,-123.1385],'Lions Gate Bridge'],[[49.3105,-123.0800],'Lower Lonsdale break'],[[49.3400,-123.0130],'Lower Seymour Conservation Reserve gate'],[[49.4380,-122.9700],'Seymour Falls Dam: picnic lunch']];
    var b=[];
    stops.forEach(function(s,i){L.circleMarker(s[0],{radius:i===0?9:7,color:'#1f1f1f',weight:2,fillColor:i===0?'#1f1f1f':'#d6f4f5',fillOpacity:1}).addTo(map).bindPopup(s[1]);b.push(s[0]);});
    map.fitBounds(L.latLngBounds(b),{padding:[28,28]});
    el.addEventListener('click',function(){map.scrollWheelZoom.enable();},{once:true});
  }
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
