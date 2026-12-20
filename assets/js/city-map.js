/* Weekly city rides map (Leaflet + OpenStreetMap). Lines are approximate. */
(function(){
  function init(){
    var el=document.getElementById('city-map'); if(!el||!window.L)return;
    var map=L.map(el,{scrollWheelZoom:false,tap:false});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    var start=[49.2905,-123.1365];
    var evening=[start,[49.2928,-123.1305],[49.2960,-123.1225],[49.3005,-123.1170],[49.3080,-123.1240],[49.3150,-123.1400],[49.3110,-123.1555],[49.3045,-123.1545],[49.2930,-123.1500],[49.2865,-123.1430],[49.2800,-123.1335],[49.2755,-123.1370],[49.2720,-123.1400],[49.2735,-123.1530],[49.2715,-123.1700],[49.2720,-123.1960],[49.2735,-123.2130],[49.2770,-123.2390]];
    var iona=[start,[49.2840,-123.1340],[49.2755,-123.1370],[49.2690,-123.1440],[49.2620,-123.1530],[49.2450,-123.1540],[49.2280,-123.1530],[49.2120,-123.1430],[49.2030,-123.1350],[49.1990,-123.1440],[49.1990,-123.1700],[49.2080,-123.1900],[49.2160,-123.2050],[49.2185,-123.2110],[49.2120,-123.2280],[49.2050,-123.2430],[49.1985,-123.2560]];
    var stev=[start,[49.2840,-123.1340],[49.2755,-123.1370],[49.2690,-123.1440],[49.2620,-123.1530],[49.2450,-123.1540],[49.2280,-123.1530],[49.2110,-123.1300],[49.2030,-123.1220],[49.1950,-123.1260],[49.1830,-123.1500],[49.1700,-123.1700],[49.1550,-123.1730],[49.1400,-123.1745],[49.1265,-123.1810],[49.1238,-123.1860]];
    L.polyline(iona,{color:'#3a86c8',weight:5,dashArray:'2 9',lineCap:'round'}).addTo(map);
    L.polyline(stev,{color:'#7d7d7d',weight:4,dashArray:'8 8'}).addTo(map);
    L.polyline(evening,{color:'#bc9a7e',weight:6}).addTo(map);
    var stops=[[start,'Start and finish: Denman &amp; Robson, West End'],[[49.2770,-123.2390],'Evening ride: Spanish Banks off-leash area, snack or drink stop'],[[49.2185,-123.2110],'Sunday A: Iona Beach, snack and drink stop'],[[49.1985,-123.2560],'Sunday A: end of the Iona Jetty'],[[49.1238,-123.1860],"Sunday B: Pajo's, Steveston Wharf"]];
    var b=[];
    stops.forEach(function(s,i){L.circleMarker(s[0],{radius:i===0?9:7,color:'#1f1f1f',weight:2,fillColor:i===0?'#1f1f1f':'#d6f4f5',fillOpacity:1}).addTo(map).bindPopup(s[1]);b.push(s[0]);});
    map.fitBounds(L.latLngBounds(b),{padding:[28,28]});
    el.addEventListener('click',function(){map.scrollWheelZoom.enable();},{once:true});
  }
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
