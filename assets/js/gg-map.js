/* Galloping Goose island day route map (Leaflet + OpenStreetMap). Lines are approximate. */
(function(){
  function init(){
    var el=document.getElementById('gg-map');
    if(!el||!window.L)return;
    var map=L.map(el,{scrollWheelZoom:false,tap:false});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    var shuttle=[[49.2905,-123.1365],[49.2635,-123.1385],[49.2050,-123.1400],[49.1300,-123.0820],[49.0600,-123.0650],[49.0300,-123.0870],[49.0067,-123.1310]];
    var ferry=[[49.0067,-123.1310],[48.9650,-123.2000],[48.8960,-123.2950],[48.8560,-123.3200],[48.8320,-123.3600],[48.7550,-123.3850],[48.6890,-123.4100]];
    var lochside=[[48.6890,-123.4100],[48.6720,-123.4040],[48.6500,-123.3990],[48.6200,-123.3940],[48.5850,-123.3820],[48.5480,-123.3720],[48.5200,-123.3700],[48.4950,-123.3720],[48.4800,-123.3740],[48.4680,-123.3770],[48.4625,-123.3825]];
    var toVic=[[48.4625,-123.3825],[48.4520,-123.3840],[48.4410,-123.3830],[48.4330,-123.3760],[48.4284,-123.3723]];
    var goose=[[48.4625,-123.3825],[48.4620,-123.3990],[48.4600,-123.4180],[48.4570,-123.4320],[48.4540,-123.4500],[48.4500,-123.4700],[48.4440,-123.4900],[48.4400,-123.5050]];
    var sand='#bc9a7e';
    L.polyline(shuttle,{color:'#7d7d7d',weight:4,dashArray:'8 8'}).addTo(map);
    L.polyline(ferry,{color:'#3a86c8',weight:4,dashArray:'2 9',lineCap:'round'}).addTo(map);
    [lochside,toVic,goose].forEach(function(p){L.polyline(p,{color:sand,weight:6,opacity:.95}).addTo(map);});
    var stops=[
      [[49.2905,-123.1365],'Start and finish: Denman &amp; Robson, West End'],
      [[49.0067,-123.1310],'Tsawwassen ferry terminal'],
      [[48.6890,-123.4100],'Swartz Bay ferry terminal: start of the Lochside Trail'],
      [[48.5200,-123.3700],'Coffee and snack break, Cordova Bay'],
      [[48.4250,-123.3690],'Lunch in downtown Victoria (Inner Harbour)'],
      [[48.4625,-123.3825],'Switch Bridge: Lochside and Galloping Goose junction'],
      [[48.4400,-123.5050],'Turnaround in Langford, Galloping Goose']
    ];
    var b=[];
    stops.forEach(function(s,i){
      var m=L.circleMarker(s[0],{radius:i===0?9:7,color:'#1f1f1f',weight:2,fillColor:i===0?'#1f1f1f':'#d6f4f5',fillOpacity:1}).addTo(map);
      m.bindPopup(s[1]);b.push(s[0]);
    });
    map.fitBounds(L.latLngBounds(b),{padding:[24,24]});
    el.addEventListener('click',function(){map.scrollWheelZoom.enable();},{once:true});
  }
  if(document.readyState==='complete')init();else window.addEventListener('load',init);
})();
