/* =====================================================================
   Peta Akses Layanan RS — Kota Semarang
   Refactor dari output qgis2web: layer logic dipertahankan,
   popup & kontrol dirombak agar lebih mudah dibaca.
===================================================================== */

/* ---------- helpers ---------- */
function fmtNum(n){
    if (n === null || n === undefined || n === '') return '–';
    var num = Number(n);
    if (isNaN(num)) return String(n);
    return num.toLocaleString('id-ID', {maximumFractionDigits: 0});
}
function fmtArea(ha){
    if (ha === null || ha === undefined) return '–';
    var num = Number(ha);
    if (isNaN(num)) return String(ha);
    if (num >= 100) return num.toLocaleString('id-ID', {maximumFractionDigits:0}) + ' ha';
    return num.toLocaleString('id-ID', {maximumFractionDigits:2}) + ' ha';
}
function fmtMeter(m){
    if (m === null || m === undefined) return '–';
    var num = Number(m);
    if (isNaN(num)) return String(m);
    if (num >= 1000) return (num/1000).toLocaleString('id-ID', {maximumFractionDigits:2}) + ' km';
    return num.toLocaleString('id-ID', {maximumFractionDigits:0}) + ' m';
}
// extract first number from strings like "Cakupan Jiwa: 11481 jiwa"
function extractNumber(str){
    if (!str) return null;
    var m = String(str).match(/[\d.]+/);
    if (!m) return null;
    return parseFloat(m[0].replace(/\./g,''));
}

/* ---------- map ---------- */
var map = L.map('map', {
    zoomControl: false,
    maxZoom: 28,
    minZoom: 1
}).fitBounds([[-7.132570701195702,110.23678249487253],[-6.910860685335327,110.57124711668341]]);

var hash = new L.Hash(map);
map.attributionControl.setPrefix(
    '<a href="https://github.com/tomchadwin/qgis2web" target="_blank">qgis2web</a> &middot; ' +
    '<a href="https://leafletjs.com">Leaflet</a> &middot; <a href="https://qgis.org">QGIS</a>'
);

var autolinker = new Autolinker({truncate: {length: 30, location: 'smart'}});

L.control.zoom({ position: 'topright' }).addTo(map);

var measureControl = new L.Control.Measure({
    position: 'topright',
    primaryLengthUnit: 'meters',
    secondaryLengthUnit: 'kilometers',
    primaryAreaUnit: 'sqmeters',
    secondaryAreaUnit: 'hectares'
});
measureControl.addTo(map);
document.getElementsByClassName('leaflet-control-measure-toggle')[0].innerHTML = '';
document.getElementsByClassName('leaflet-control-measure-toggle')[0].className += ' fas fa-ruler';

var bounds_group = new L.featureGroup([]);

/* ---------- basemap: Google Satellite ---------- */
map.createPane('pane_GoogleSatellite_0');
map.getPane('pane_GoogleSatellite_0').style.zIndex = 350;
var layer_GoogleSatellite_0 = L.tileLayer('https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
    pane: 'pane_GoogleSatellite_0',
    opacity: 1.0,
    attribution: '',
    minZoom: 1,
    maxZoom: 28,
    minNativeZoom: 0,
    maxNativeZoom: 19
});
// satellite OFF by default — controlled via sidebar checkbox

/* ---------- dark basemap (CARTO) so the page reads as a dashboard ---------- */
map.createPane('pane_DarkBase');
map.getPane('pane_DarkBase').style.zIndex = 340;
var layer_DarkBase = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_matter/{z}/{x}/{y}{r}.png', {
    pane: 'pane_DarkBase',
    attribution: '&copy; OSM &copy; CARTO',
    maxZoom: 20
}).addTo(map);

/* =====================================================================
   LAYER: Batas Kota Semarang (kelurahan/desa, 177 unit)
===================================================================== */
function pop_Kota_Semarang_1(feature, layer) {
    var p = feature.properties;
    var content =
        '<div class="gp">' +
            '<div class="gp-title">' + (p['NAMOBJ'] || '—') + '</div>' +
            '<div class="gp-sub">Kelurahan/Desa &middot; ' + (p['WADMKC'] || '') + ', ' + (p['WADMKK'] || '') + '</div>' +
            '<div class="gp-row"><span class="gp-key">Kecamatan</span><span class="gp-val">' + (p['WADMKC'] || '–') + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Kabupaten/Kota</span><span class="gp-val">' + (p['WADMKK'] || '–') + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Provinsi</span><span class="gp-val">' + (p['WADMPR'] || '–') + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Penduduk (2025)</span><span class="gp-val">' + fmtNum(p['PDDK_2025']) + ' jiwa</span></div>' +
            '<div class="gp-row"><span class="gp-key">Luas Wilayah</span><span class="gp-val">' + fmtArea((p['Shape_Area'] || 0) * 11100 * 11100 / 10000) + '</span></div>' +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}

function style_Kota_Semarang_1_0() {
    return {
        pane: 'pane_Kota_Semarang_1',
        opacity: 0.55,
        color: 'rgba(91,108,255,0.85)',
        dashArray: '6,4',
        lineCap: 'round',
        lineJoin: 'round',
        weight: 1.4,
        fill: true,
        fillOpacity: 0.02,
        fillColor: 'rgba(91,108,255,1.0)',
        interactive: true,
    };
}
map.createPane('pane_Kota_Semarang_1');
map.getPane('pane_Kota_Semarang_1').style.zIndex = 401;
var layer_Kota_Semarang_1 = new L.geoJson(json_Kota_Semarang_1, {
    attribution: '',
    interactive: true,
    onEachFeature: pop_Kota_Semarang_1,
    style: style_Kota_Semarang_1_0,
});
bounds_group.addLayer(layer_Kota_Semarang_1);
map.addLayer(layer_Kota_Semarang_1);

/* =====================================================================
   LAYER: Dasymetric raster overlay (distribusi populasi terhalus)
===================================================================== */
map.createPane('pane_dasymetri_2');
map.getPane('pane_dasymetri_2').style.zIndex = 360;
var img_dasymetri_2 = 'data/dasymetri_2.png';
var img_bounds_dasymetri_2 = [[-7.115593532901822,110.26956345600306],[-6.93347316202738,110.50519876986958]];
var layer_dasymetri_2 = new L.imageOverlay(img_dasymetri_2, img_bounds_dasymetri_2, {
    pane: 'pane_dasymetri_2',
    opacity: 0.85
});
L.ImageOverlay.include({
    getBounds: function () { return this._bounds; }
});
// OFF by default — toggled via sidebar

/* =====================================================================
   LAYER: Lahan Terbangun (267 poligon)
===================================================================== */
function pop_Lahan_terbangun_3(feature, layer) {
    var p = feature.properties;
    var content =
        '<div class="gp">' +
            '<div class="gp-title">Lahan Terbangun</div>' +
            '<div class="gp-sub">Poligon ID ' + (p['Id'] !== undefined ? p['Id'] : '–') + '</div>' +
            '<div class="gp-row"><span class="gp-key">Grid code</span><span class="gp-val">' + (p['gridcode'] !== undefined ? p['gridcode'] : '–') + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Luas</span><span class="gp-val">' + fmtArea((p['Shape_Area'] || 0) / 10000) + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Keliling</span><span class="gp-val">' + fmtMeter(p['Shape_Length']) + '</span></div>' +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}
function style_Lahan_terbangun_3_0() {
    return {
        pane: 'pane_Lahan_terbangun_3',
        opacity: 0.9,
        color: 'rgba(215,25,28,0.9)',
        dashArray: '2,1',
        lineCap: 'butt',
        lineJoin: 'miter',
        weight: 1.0,
        fill: true,
        fillOpacity: 0.12,
        fillColor: 'rgba(215,25,28,1.0)',
        interactive: true,
    };
}
map.createPane('pane_Lahan_terbangun_3');
map.getPane('pane_Lahan_terbangun_3').style.zIndex = 403;
var layer_Lahan_terbangun_3 = new L.geoJson(json_Lahan_terbangun_3, {
    attribution: '',
    interactive: true,
    onEachFeature: pop_Lahan_terbangun_3,
    style: style_Lahan_terbangun_3_0,
});
// OFF by default — toggled via sidebar

/* =====================================================================
   LAYER: Hospital Catchment Area (44 poligon = 16 RS x ~3 ring)
===================================================================== */
var RING_COLORS = {
    '750.0': 'rgba(209,69,1,1.0)',
    '1421.7885222811942': 'rgba(255,245,235,1.0)',
    '1500.0': 'rgba(253,218,182,1.0)',
    '2477.683230267869': 'rgba(253,171,103,1.0)',
    '2500.0': 'rgba(246,119,35,1.0)'
};
var RING_LABELS = {
    '750.0': '0 – 750 m (akses jalan kaki)',
    '1421.7885222811942': '750 – 1.422 m',
    '1500.0': '750 – 1.500 m (kendaraan ringan)',
    '2477.683230267869': '1.500 – 2.478 m',
    '2500.0': '1.500 – 2.500 m (kendaraan)'
};
var RING_BADGE_CLASS = {
    '750.0': 'badge-ring1',
    '1421.7885222811942': 'badge-ring2',
    '1500.0': 'badge-ring2',
    '2477.683230267869': 'badge-ring3',
    '2500.0': 'badge-ring3'
};

function parseRingValue(jangkauanStr){
    var m = String(jangkauanStr || '').match(/[\d.]+/);
    return m ? m[0] : null;
}

function pop_Hospital_Catchment_Area__750_2500m__4(feature, layer) {
    var p = feature.properties;
    var ringVal = parseRingValue(p['Jangkauan']);
    var ringLabel = RING_LABELS[ringVal] || (p['Jangkauan'] || '–');
    var badgeClass = RING_BADGE_CLASS[ringVal] || 'badge-ring1';
    var jiwa = extractNumber(p['PendudukTercakup']);
    var areaHa = extractNumber(p['area_cakupan']);
    var hospName = (p['Name'] || '').split(' : ')[0];

    var content =
        '<div class="gp">' +
            '<div class="gp-title">' + hospName + '</div>' +
            '<div class="gp-sub">Zona Cakupan Layanan</div>' +
            '<div class="gp-row"><span class="gp-key">Jangkauan</span><span class="gp-val">' + ringLabel + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Penduduk Tercakup</span><span class="gp-val">' + fmtNum(jiwa) + ' jiwa</span></div>' +
            '<div class="gp-row"><span class="gp-key">Luas Catchment</span><span class="gp-val">' + fmtArea(areaHa) + '</span></div>' +
            '<span class="gp-badge ' + badgeClass + '">RING ' + (ringVal === '750.0' ? '1' : (ringVal === '1500.0' || ringVal === '1421.7885222811942') ? '2' : '3') + '</span>' +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}

function style_Hospital_Catchment_Area__750_2500m__4_0(feature) {
    var ringVal = parseRingValue(feature.properties['Jangkauan']);
    var fill = RING_COLORS[ringVal] || 'rgba(127,39,4,1.0)';
    return {
        pane: 'pane_Hospital_Catchment_Area__750_2500m__4',
        opacity: 0.9,
        color: 'rgba(20,20,20,0.6)',
        dashArray: '',
        lineCap: 'round',
        lineJoin: 'round',
        weight: 1.0,
        fill: true,
        fillOpacity: 0.55,
        fillColor: fill,
        interactive: true,
    };
}
map.createPane('pane_Hospital_Catchment_Area__750_2500m__4');
map.getPane('pane_Hospital_Catchment_Area__750_2500m__4').style.zIndex = 404;
var layer_Hospital_Catchment_Area__750_2500m__4 = new L.geoJson(json_Hospital_Catchment_Area__750_2500m__4, {
    attribution: '',
    interactive: true,
    onEachFeature: pop_Hospital_Catchment_Area__750_2500m__4,
    style: style_Hospital_Catchment_Area__750_2500m__4_0,
});
bounds_group.addLayer(layer_Hospital_Catchment_Area__750_2500m__4);
map.addLayer(layer_Hospital_Catchment_Area__750_2500m__4);

/* =====================================================================
   LAYER: Jaringan Jalan (klasifikasi fungsi jalan)
===================================================================== */
var ROAD_STYLES = {
    'Jalan Arteri':   { color: 'rgba(255,255,204,1.0)', weight: 2.2 },
    'Jalan Kolektor': { color: 'rgba(192,230,188,1.0)', weight: 1.8 },
    'Jalan Lain':     { color: 'rgba(129,206,185,1.0)', weight: 1.2 },
    'Jalan Lokal':    { color: 'rgba(65,182,196,1.0)',  weight: 1.2 },
    'Jalan Setapak':  { color: 'rgba(51,145,188,1.0)',  weight: 1.0 },
    'sumber data segmen jalan dari OSM, sumber data segmen nama jalan dari PU': { color: 'rgba(42,102,172,1.0)', weight: 1.0 }
};

function pop_Jaringan_Jalan_5(feature, layer) {
    var p = feature.properties;
    var lbrjln = (p['LBRJLN'] && p['LBRJLN'] > 0) ? p['LBRJLN'] + ' m' : null;
    var material = (p['MATRJL'] && String(p['MATRJL']).trim()) ? p['MATRJL'] : null;
    var rows =
        '<div class="gp-row"><span class="gp-key">Klasifikasi</span><span class="gp-val">' + (p['REMARK'] || '–') + '</span></div>' +
        (lbrjln ? '<div class="gp-row"><span class="gp-key">Lebar Jalan</span><span class="gp-val">' + lbrjln + '</span></div>' : '') +
        (material ? '<div class="gp-row"><span class="gp-key">Material</span><span class="gp-val">' + material + '</span></div>' : '') +
        '<div class="gp-row"><span class="gp-key">Panjang</span><span class="gp-val">' + fmtMeter((p['SHAPE_Length'] || 0) * 111000) + '</span></div>';
    var content =
        '<div class="gp">' +
            '<div class="gp-title">' + (p['NAMOBJ'] || 'Ruas Jalan') + '</div>' +
            '<div class="gp-sub">' + (p['REMARK'] || '') + '</div>' +
            rows +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}

function style_Jaringan_Jalan_5_0(feature) {
    var r = ROAD_STYLES[String(feature.properties['REMARK'])] || { color: 'rgba(37,52,148,1.0)', weight: 1.0 };
    return {
        pane: 'pane_Jaringan_Jalan_5',
        opacity: 0.85,
        color: r.color,
        dashArray: '',
        lineCap: 'round',
        lineJoin: 'round',
        weight: r.weight,
        fillOpacity: 0,
        interactive: true,
    };
}
map.createPane('pane_Jaringan_Jalan_5');
map.getPane('pane_Jaringan_Jalan_5').style.zIndex = 405;
var layer_Jaringan_Jalan_5 = new L.geoJson(json_Jaringan_Jalan_5, {
    attribution: '',
    interactive: true,
    onEachFeature: pop_Jaringan_Jalan_5,
    style: style_Jaringan_Jalan_5_0,
});
bounds_group.addLayer(layer_Jaringan_Jalan_5);
map.addLayer(layer_Jaringan_Jalan_5);

/* =====================================================================
   LAYER: Hospital Connectivity (jarak antar-RS via jaringan jalan)
===================================================================== */
function pop_Hospital_Connectivity_6(feature, layer) {
    var p = feature.properties;
    var dist = extractNumber(p['Konektivitas']);
    var content =
        '<div class="gp">' +
            '<div class="gp-title">Konektivitas Antar-RS</div>' +
            '<div class="gp-sub">' + (p['Name'] || '') + '</div>' +
            '<div class="gp-row"><span class="gp-key">Jarak tempuh jaringan jalan</span><span class="gp-val">' + (dist ? fmtMeter(dist) : '–') + '</span></div>' +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}
function style_Hospital_Connectivity_6_0() {
    return {
        pane: 'pane_Hospital_Connectivity_6',
        opacity: 0.55,
        color: 'rgba(1,199,255,1.0)',
        dashArray: '4,4',
        lineCap: 'round',
        lineJoin: 'round',
        weight: 1.6,
        fillOpacity: 0,
        interactive: true,
    };
}
map.createPane('pane_Hospital_Connectivity_6');
map.getPane('pane_Hospital_Connectivity_6').style.zIndex = 406;
// filter out zero-length self-loop entries (RS to itself)
var connectivityFeatures = json_Hospital_Connectivity_6.features.filter(function(f){
    return f.properties['Shape_Length'] > 0;
});
var layer_Hospital_Connectivity_6 = new L.geoJson(
    { type: 'FeatureCollection', features: connectivityFeatures },
    {
        attribution: '',
        interactive: true,
        onEachFeature: pop_Hospital_Connectivity_6,
        style: style_Hospital_Connectivity_6_0,
    }
);
// OFF by default — toggled via sidebar

/* =====================================================================
   LAYER: Rumah Sakit (16 titik)
===================================================================== */
// Pre-compute total jiwa tercakup per RS from catchment layer (sum of rings)
var hospitalCoverage = {}; // name -> {rings: {...}, total: n}
json_Hospital_Catchment_Area__750_2500m__4.features.forEach(function(f){
    var p = f.properties;
    var name = (p['Name'] || '').split(' : ')[0];
    var jiwa = extractNumber(p['PendudukTercakup']) || 0;
    if (!hospitalCoverage[name]) hospitalCoverage[name] = { total: 0, rings: [] };
    hospitalCoverage[name].total += jiwa;
    hospitalCoverage[name].rings.push(jiwa);
});

function pop_Rumah_Sakit_7(feature, layer) {
    var p = feature.properties;
    var name = p['Name'] || '–';
    var cov = hospitalCoverage[name];
    var totalJiwa = cov ? cov.total : null;
    var content =
        '<div class="gp">' +
            '<div class="gp-title">' + name + '</div>' +
            '<div class="gp-sub">Fasilitas Kesehatan &middot; Rumah Sakit</div>' +
            '<div class="gp-row"><span class="gp-key">Estimasi jiwa tercakup</span><span class="gp-val">' + (totalJiwa ? fmtNum(totalJiwa) + ' jiwa' : '–') + '</span></div>' +
            '<div class="gp-row"><span class="gp-key">Ring jangkauan</span><span class="gp-val">0–750 / 750–1.500 / 1.500–2.500 m</span></div>' +
            '<span class="gp-badge badge-rs">RUMAH SAKIT</span>' +
        '</div>';
    layer.bindPopup(content, { maxHeight: 400 });
}

function style_Rumah_Sakit_7_0() {
    return {
        pane: 'pane_Rumah_Sakit_7',
        radius: 9,
        opacity: 1,
        color: '#ffffff',
        dashArray: '',
        lineCap: 'round',
        lineJoin: 'round',
        weight: 2.0,
        fill: true,
        fillOpacity: 1,
        fillColor: 'rgba(227,26,28,1.0)',
        interactive: true,
        shape: 'cross'
    };
}
function style_Rumah_Sakit_7_1() {
    return {
        pane: 'pane_Rumah_Sakit_7',
        radius: 5,
        opacity: 1,
        color: 'rgba(227,26,28,1.0)',
        dashArray: '',
        lineCap: 'round',
        lineJoin: 'round',
        weight: 1.0,
        fill: true,
        fillOpacity: 1,
        fillColor: 'rgba(227,26,28,1.0)',
        interactive: true,
    };
}
map.createPane('pane_Rumah_Sakit_7');
map.getPane('pane_Rumah_Sakit_7').style.zIndex = 407;
var layer_Rumah_Sakit_7 = new L.geoJson(json_Rumah_Sakit_7, {
    attribution: '',
    interactive: true,
    onEachFeature: pop_Rumah_Sakit_7,
    pointToLayer: function (feature, latlng) {
        return L.shapeMarker(latlng, style_Rumah_Sakit_7_1(feature));
    }
});
bounds_group.addLayer(layer_Rumah_Sakit_7);
map.addLayer(layer_Rumah_Sakit_7);

/* =====================================================================
   SIDEBAR LAYER TOGGLES
===================================================================== */
function bindToggle(id, layer, defaultOn){
    var el = document.getElementById(id);
    if (defaultOn) {
        map.addLayer(layer);
        el.checked = true;
    } else {
        el.checked = false;
    }
    el.addEventListener('change', function(){
        if (el.checked) { map.addLayer(layer); }
        else { map.removeLayer(layer); }
    });
}

bindToggle('toggle-rs', layer_Rumah_Sakit_7, true);
bindToggle('toggle-catchment', layer_Hospital_Catchment_Area__750_2500m__4, true);
bindToggle('toggle-connectivity', layer_Hospital_Connectivity_6, false);
bindToggle('toggle-dasymetri', layer_dasymetri_2, false);
bindToggle('toggle-lahan', layer_Lahan_terbangun_3, false);
bindToggle('toggle-jalan', layer_Jaringan_Jalan_5, true);
bindToggle('toggle-batas', layer_Kota_Semarang_1, true);
bindToggle('toggle-satelit', layer_GoogleSatellite_0, false);

/* =====================================================================
   RANKING PANEL — total estimasi jiwa tercakup per RS
===================================================================== */
(function buildRanking(){
    var list = Object.keys(hospitalCoverage).map(function(name){
        return { name: name, total: hospitalCoverage[name].total };
    });
    list.sort(function(a,b){ return b.total - a.total; });

    var maxTotal = list.length ? list[0].total : 1;
    var container = document.getElementById('ranking-list');

    list.forEach(function(item, i){
        var pct = Math.max(4, Math.round((item.total / maxTotal) * 100));
        var row = document.createElement('div');
        row.className = 'rank-item';
        row.innerHTML =
            '<div class="rk">' + (i+1) + '</div>' +
            '<div class="rk-info">' +
                '<div class="name">' + item.name + '</div>' +
                '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div class="pop">' + fmtNum(item.total) + '<small>jiwa</small></div>';

        row.addEventListener('click', function(){
            // find the matching hospital point and pan to it + open popup
            json_Rumah_Sakit_7.features.forEach(function(f){
                if (f.properties['Name'] === item.name) {
                    var coords = f.geometry.coordinates;
                    map.flyTo([coords[1], coords[0]], 14, { duration: 0.6 });
                }
            });
        });
        container.appendChild(row);
    });
})();
