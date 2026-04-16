"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import * as Cesium from "cesium";
import "cesium/Build/Cesium/Widgets/widgets.css";
import Toolbar from "./Toolbar";

window.CESIUM_BASE_URL = "/";

const POSITION_UPDATE_INTERVAL = 2000;
const MAX_ENTITIES = 14000;

export default function CesiumEarth({
  searchQuery     = "",
  selectedFilters = { activeSatellites: true, debris: true, rocketBodies: true, unknown: true },
  onSelect        = () => {},
  onStatsUpdate   = () => {},
}) {
  const viewerRef         = useRef(null);
  const renderedRef       = useRef([]);
  const allSatellitesRef  = useRef([]);
  const orbitEntityRef    = useRef(null);
  const selectedEntityRef = useRef(null);
  const glowEntityRef     = useRef(null);
  const labelEntityRef    = useRef(null);
  const posIntervalRef    = useRef(null);
  const rotateRef         = useRef(true);
  const filterRef         = useRef({ searchQuery, selectedFilters });
  const destroyedRef      = useRef(false);
  const [viewerReady, setViewerReady] = useState(false);

  useEffect(() => {
    filterRef.current = { searchQuery, selectedFilters };
  }, [searchQuery, selectedFilters]);

  // ── Safe viewer check ───────────────────────────────────────────────
  const isViewerAlive = () => {
    return viewerRef.current &&
           !viewerRef.current.isDestroyed() &&
           !destroyedRef.current;
  };

  useEffect(() => {
    destroyedRef.current = false;

    Cesium.Ion.defaultAccessToken =
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI2ZWU2NTA0NC1iNzhhLTQ4N2ItYTVlOC1jMzU3MDI4YTEwNDQiLCJpZCI6MzY3MjA3LCJpYXQiOjE3NjUwMzA3MDB9.BQZj1rXI_4sbCFJtSjm1sWCD-h1L1IpRqkwPK5pvcAE";

    const container = document.getElementById("cesiumContainer");
    if (!container) return;

    let viewer;
    try {
      viewer = new Cesium.Viewer("cesiumContainer", {
        animation:            false,
        timeline:             false,
        baseLayerPicker:      false,
        geocoder:             false,
        homeButton:           false,
        sceneModePicker:      false,
        fullscreenButton:     false,
        navigationHelpButton: false,
        infoBox:              false,
        selectionIndicator:   false,
        shouldAnimate:        true,
      });
    } catch (e) {
      console.error("Cesium viewer creation failed:", e);
      return;
    }

    viewerRef.current = viewer;

    // Resize handling
    const handleResize = () => {
      if (isViewerAlive()) viewer.resize();
    };
    setTimeout(handleResize, 300);
    window.addEventListener("resize", handleResize);

    // Hide credits
    if (viewer.cesiumWidget?.creditContainer) {
      viewer.cesiumWidget.creditContainer.style.display = "none";
    }

    // Base imagery — Natural Earth II (blue Earth)
    viewer.imageryLayers.removeAll();
    try {
      const baseLayer = viewer.imageryLayers.addImageryProvider(
        new Cesium.IonImageryProvider({ assetId: 3812 })
      );
      baseLayer.hue        = 0.0;
      baseLayer.saturation = 1.4;
      baseLayer.brightness = 0.9;
      baseLayer.contrast   = 1.2;
      baseLayer._isBase    = true;
    } catch (e) {
      console.warn("Ion imagery failed, falling back to OSM:", e);
      const fl = viewer.imageryLayers.addImageryProvider(
        new Cesium.UrlTemplateImageryProvider({
          url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png", credit: "",
        })
      );
      fl._isBase = true;
    }

    // Scene styling
    viewer.scene.backgroundColor               = Cesium.Color.fromCssColorString("#000008");
    viewer.scene.globe.baseColor               = Cesium.Color.fromCssColorString("#1a4a8a");
    viewer.scene.globe.showGroundAtmosphere    = false;
    viewer.scene.globe.enableLighting          = false;
    viewer.scene.skyAtmosphere.show            = true;
    viewer.scene.skyAtmosphere.hueShift        = 0.0;
    viewer.scene.skyAtmosphere.saturationShift = 0.0;
    viewer.scene.skyAtmosphere.brightnessShift = 0.0;

    // Grid overlay
    try {
      const grid = new Cesium.GridImageryProvider({
        cells:           12,
        color:           Cesium.Color.fromCssColorString("#1a3a5c").withAlpha(0.25),
        glowColor:       Cesium.Color.TRANSPARENT,
        glowWidth:       0,
        backgroundColor: Cesium.Color.TRANSPARENT,
      });
      viewer.imageryLayers.addImageryProvider(grid);
    } catch (e) { console.warn("Grid provider failed:", e); }

    // Auto-rotate
    viewer.scene.postRender.addEventListener(() => {
      if (rotateRef.current && isViewerAlive()) {
        viewer.scene.camera.rotate(Cesium.Cartesian3.UNIT_Z, -0.00004);
      }
    });

    // Initial camera
    viewer.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(20, 20, 22_000_000),
      duration:    2,
    });

    // Click handler
    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    handler.setInputAction((movement) => {
      if (!isViewerAlive()) return;
      const picked = viewer.scene.pick(movement.position);
      if (Cesium.defined(picked) && picked.id?.satData) {
        const entry = renderedRef.current.find(e => e.entity === picked.id);
        if (entry) handleSelect(entry.entity, entry.sat, entry.satrec);
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    handler.setInputAction(() => { rotateRef.current = false; }, Cesium.ScreenSpaceEventType.LEFT_DOWN);
    handler.setInputAction(() => { rotateRef.current = true;  }, Cesium.ScreenSpaceEventType.LEFT_UP);

    // Signal toolbar ready after short delay
    setTimeout(() => {
      if (!destroyedRef.current) setViewerReady(true);
    }, 600);

    loadSatellites();

    return () => {
      destroyedRef.current = true;
      setViewerReady(false);
      clearInterval(posIntervalRef.current);
      window.removeEventListener("resize", handleResize);
      try { handler.destroy(); } catch {}
      try {
        if (viewer && !viewer.isDestroyed()) viewer.destroy();
      } catch {}
      viewerRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (allSatellitesRef.current.length === 0) return;
    const filtered = applyFilters(allSatellitesRef.current, searchQuery, selectedFilters);
    renderSatellites(filtered);
  }, [searchQuery, selectedFilters]); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadSatellites() {
    const lib   = await import("satellite.js");
    let allData = [];
    let nextUrl = "http://127.0.0.1:8000/api/satellites/?page_size=1000";

    while (nextUrl) {
      if (destroyedRef.current) return;
      try {
        const res = await fetch(nextUrl);
        if (!res.ok) { console.error(`API error ${res.status}`); break; }
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("application/json")) { console.error("Non-JSON"); break; }
        const json = await res.json();
        allData    = allData.concat(json.results || json);
        nextUrl    = json.next || null;
      } catch (err) { console.error("Fetch error:", err); break; }
    }

    if (destroyedRef.current) return;

    allData = allData
      .filter(s => s.tle1 && s.tle2)
      .map(s => {
        try { return { ...s, _satrec: lib.twoline2satrec(s.tle1, s.tle2) }; }
        catch { return null; }
      })
      .filter(Boolean);

    allSatellitesRef.current = allData;
    emitStats(allData);
    const { searchQuery: sq, selectedFilters: sf } = filterRef.current;
    renderSatellites(applyFilters(allData, sq, sf));
  }

  function applyFilters(data, search, filters) {
    const q = (search || "").toLowerCase().trim();
    const noneSelected =
      !filters?.activeSatellites && !filters?.debris &&
      !filters?.rocketBodies     && !filters?.unknown;

    return data.filter(sat => {
      if (q) {
        const nameMatch  = (sat.name  || "").toLowerCase().includes(q);
        const idMatch    = (sat.id    || "").toString().includes(q);
        const noradMatch = (sat.norad_id || "").toString().includes(q);
        if (!nameMatch && !idMatch && !noradMatch) return false;
      }
      if (noneSelected) return true;
      const t = (sat.type || sat.object_type || "").trim().toLowerCase();
      return (
        (filters?.activeSatellites && t === "satellite")   ||
        (filters?.debris           && t === "debris")       ||
        (filters?.rocketBodies     && t === "rocket body")  ||
        (filters?.unknown          && (!t || t === "unknown"))
      );
    });
  }

  async function renderSatellites(sats) {
    if (!isViewerAlive()) return;
    const viewer = viewerRef.current;
    const lib = await import("satellite.js");

    if (destroyedRef.current) return;

    clearInterval(posIntervalRef.current);

    renderedRef.current.forEach(({ entity }) => {
      try {
        if (isViewerAlive()) viewer.entities.remove(entity);
      } catch {}
    });
    renderedRef.current = [];

    if (!isViewerAlive()) return;

    const subset = sats.length > MAX_ENTITIES ? sats.slice(0, MAX_ENTITIES) : sats;
    const now    = new Date();

    subset.forEach(sat => {
      if (!isViewerAlive()) return;
      const pos = computePosition(lib, sat._satrec, now);
      if (!pos) return;

      try {
        const entity = viewer.entities.add({
          name:     sat.name,
          satData:  sat,
          position: pos,
          point: {
            pixelSize:    2,
            color:        getDotColor(sat),
            outlineWidth: 0,
            scaleByDistance:
              new Cesium.NearFarScalar(5.0e5, 2.0, 1.0e8, 0.4),
            translucencyByDistance:
              new Cesium.NearFarScalar(5.0e5, 1.0, 1.0e8, 0.7),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        renderedRef.current.push({ entity, sat, satrec: sat._satrec });
      } catch {}
    });

    posIntervalRef.current = setInterval(async () => {
      if (!isViewerAlive()) { clearInterval(posIntervalRef.current); return; }
      const lib2 = await import("satellite.js");
      const t    = new Date();

      renderedRef.current.forEach(({ entity, satrec }) => {
        try {
          if (!isViewerAlive()) return;
          const pos = computePosition(lib2, satrec, t);
          if (pos) entity.position = pos;
        } catch {}
      });

      const selEntry = selectedEntityRef.current
        ? renderedRef.current.find(e => e.entity === selectedEntityRef.current)
        : null;
      if (selEntry) {
        try {
          const newPos = computePosition(lib2, selEntry.satrec, t);
          if (newPos) {
            if (glowEntityRef.current)  glowEntityRef.current.position  = newPos;
            if (labelEntityRef.current) labelEntityRef.current.position = newPos;
          }
        } catch {}
      }
    }, POSITION_UPDATE_INTERVAL);
  }

  function computePosition(lib, satrec, date) {
    try {
      const pv = lib.propagate(satrec, date);
      if (!pv?.position) return null;
      const gmst = lib.gstime(date);
      const gd   = lib.eciToGeodetic(pv.position, gmst);
      const lon  = Cesium.Math.toDegrees(gd.longitude);
      const lat  = Cesium.Math.toDegrees(gd.latitude);
      const alt  = gd.height * 1000;
      if (!isFinite(lon) || !isFinite(lat) || !isFinite(alt) || alt < 0) return null;
      return Cesium.Cartesian3.fromDegrees(lon, lat, alt);
    } catch { return null; }
  }

  function clearGlowAndLabel() {
    if (!isViewerAlive()) return;
    const viewer = viewerRef.current;
    if (glowEntityRef.current) {
      try { viewer.entities.remove(glowEntityRef.current); } catch {}
      glowEntityRef.current = null;
    }
    if (labelEntityRef.current) {
      try { viewer.entities.remove(labelEntityRef.current); } catch {}
      labelEntityRef.current = null;
    }
  }

  function createGlowCanvas(cesiumColor) {
    const size = 128;
    const c    = document.createElement("canvas");
    c.width    = size;
    c.height   = size;
    const ctx  = c.getContext("2d");
    const cx   = size / 2;
    const r    = Math.round(cesiumColor.red   * 255);
    const g    = Math.round(cesiumColor.green * 255);
    const b    = Math.round(cesiumColor.blue  * 255);
    const grad = ctx.createRadialGradient(cx, cx, 8, cx, cx, cx);
    grad.addColorStop(0,    `rgba(${r},${g},${b},0.45)`);
    grad.addColorStop(0.45, `rgba(${r},${g},${b},0.15)`);
    grad.addColorStop(1,    `rgba(${r},${g},${b},0.0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cx, cx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${r},${g},${b},0.9)`;
    ctx.lineWidth   = 2;
    ctx.shadowColor = `rgba(${r},${g},${b},1)`;
    ctx.shadowBlur  = 6;
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur  = 8;
    ctx.shadowColor = "#ffffff";
    ctx.fillStyle   = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cx, 5, 0, Math.PI * 2);
    ctx.fill();
    return c.toDataURL();
  }

  const handleSelect = useCallback(async (entity, sat, satrec) => {
    if (!isViewerAlive()) return;
    const viewer = viewerRef.current;
    const lib    = await import("satellite.js");

    if (selectedEntityRef.current) {
      try {
        const prev = selectedEntityRef.current;
        if (prev.point) {
          prev.point.pixelSize = 2;
          prev.point.color     = getDotColor(prev.satData);
        }
      } catch {}
    }
    clearGlowAndLabel();

    try {
      if (orbitEntityRef.current && isViewerAlive()) {
        viewer.entities.remove(orbitEntityRef.current);
      }
    } catch {}
    orbitEntityRef.current = null;

    try {
      entity.point.pixelSize = 7;
      entity.point.color     = Cesium.Color.WHITE;
    } catch {}
    selectedEntityRef.current = entity;

    let pos;
    try {
      pos = entity.position?.getValue(Cesium.JulianDate.now());
    } catch {}

    const dotColor = getDotColor(sat);

    if (pos && isViewerAlive()) {
      try {
        glowEntityRef.current = viewer.entities.add({
          position: pos,
          billboard: {
            image:    createGlowCanvas(dotColor),
            width:    52,
            height:   52,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(8.0e5, 3.0, 2.5e7, 0.7),
          },
        });

        const displayName = (sat.name || "UNKNOWN").toUpperCase();
        const noradStr    = sat.norad_id || sat.id || "";

        labelEntityRef.current = viewer.entities.add({
          position: pos,
          label: {
            text:             `${displayName}\n${noradStr}`,
            font:             "bold 11px 'Courier New', monospace",
            fillColor:        Cesium.Color.WHITE,
            outlineColor:     Cesium.Color.BLACK,
            outlineWidth:     2,
            style:            Cesium.LabelStyle.FILL_AND_OUTLINE,
            pixelOffset:      new Cesium.Cartesian2(16, -16),
            horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
            verticalOrigin:   Cesium.VerticalOrigin.BOTTOM,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance:  new Cesium.NearFarScalar(8.0e5, 1.2, 2.5e7, 0.5),
            translucencyByDistance: new Cesium.NearFarScalar(8.0e5, 1.0, 3.5e7, 0.0),
            showBackground:   true,
            backgroundColor:  new Cesium.Color(0.04, 0.07, 0.16, 0.75),
            backgroundPadding: new Cesium.Cartesian2(7, 5),
          },
        });
      } catch (e) { console.warn("Glow/label error:", e); }
    }

    // 90-min orbit trail
    try {
      const positions = [];
      const start     = new Date();
      for (let i = 0; i <= 90; i++) {
        const p = computePosition(lib, satrec, new Date(start.getTime() + i * 60_000));
        if (p) positions.push(p);
      }
      if (positions.length > 1 && isViewerAlive()) {
        orbitEntityRef.current = viewer.entities.add({
          polyline: {
            positions,
            width: 1.5,
            material: new Cesium.PolylineDashMaterialProperty({
              color:      dotColor.withAlpha(0.9),
              dashLength: 12,
            }),
            clampToGround: false,
          },
        });
      }
    } catch (e) { console.warn("Orbit trail error:", e); }

    onSelect({ sat });
  }, [onSelect]); // eslint-disable-line react-hooks/exhaustive-deps

  function emitStats(data) {
    onStatsUpdate({
      satellites:   data.filter(s => (s.type || "").toLowerCase() === "satellite").length,
      debris:       data.filter(s => (s.type || "").toLowerCase() === "debris").length,
      rocketBodies: data.filter(s => (s.type || "").toLowerCase() === "rocket body").length,
      unknown:      data.filter(s => !(s.type || "").trim()).length,
    });
  }

  function getDotColor(sat) {
    let inc = 0;
    if (sat.tle2 && sat.tle2.length > 16)
      inc = parseFloat(sat.tle2.substring(8, 16).trim()) || 0;
    if (!inc) inc = parseFloat(sat.inclination ?? sat.inc ?? 0) || 0;
    if (inc < 30)  return Cesium.Color.fromCssColorString("#ff4444");
    if (inc < 60)  return Cesium.Color.fromCssColorString("#ff8c00");
    if (inc < 90)  return Cesium.Color.fromCssColorString("#ffdd59");
    if (inc < 120) return Cesium.Color.fromCssColorString("#44dd88");
    return             Cesium.Color.fromCssColorString("#4488ff");
  }

  const zoomIn  = () => { if (isViewerAlive()) viewerRef.current.camera.zoomIn(2_000_000); };
  const zoomOut = () => { if (isViewerAlive()) viewerRef.current.camera.zoomOut(2_000_000); };

  const resetView = () => {
    if (!isViewerAlive()) return;
    rotateRef.current = true;
    viewerRef.current.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(20, 20, 22_000_000),
      duration:    1.5,
    });
    try {
      if (selectedEntityRef.current) {
        if (selectedEntityRef.current.point) {
          selectedEntityRef.current.point.pixelSize = 2;
          selectedEntityRef.current.point.color     = getDotColor(
            selectedEntityRef.current.satData || {}
          );
        }
        selectedEntityRef.current = null;
      }
    } catch {}
    clearGlowAndLabel();
    try {
      if (orbitEntityRef.current && isViewerAlive()) {
        viewerRef.current.entities.remove(orbitEntityRef.current);
      }
    } catch {}
    orbitEntityRef.current = null;
  };

  return (
    <div className="relative w-full h-full">
      <div id="cesiumContainer" className="w-full h-full" />

      {/* Toolbar only renders when viewer is fully ready */}
      {viewerReady && isViewerAlive() && (
        <Toolbar viewer={viewerRef.current} />
      )}

      {/* Zoom controls */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-20">
        <button onClick={zoomIn}
          className="bg-black/80 border border-[#ffdd59]/30 text-[#ffdd59] w-10 h-10 rounded text-xl font-bold hover:bg-[#ffdd59]/10 transition-all">
          +
        </button>
        <button onClick={zoomOut}
          className="bg-black/80 border border-[#ffdd59]/30 text-[#ffdd59] w-10 h-10 rounded text-xl font-bold hover:bg-[#ffdd59]/10 transition-all">
          -
        </button>
        <button onClick={resetView} title="Reset view"
          className="bg-black/80 border border-[#ffdd59]/30 text-[#ffdd59] w-10 h-10 rounded text-lg font-bold hover:bg-[#ffdd59]/10 transition-all">
          =
        </button>
      </div>
    </div>
  );
}