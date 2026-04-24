import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./GisAnalysis.css";

const GisAnalysis = () => {
  const navigate = useNavigate();

  // Map data with titles, image paths, and statistics
  const mapData = [
    {
      id: 1,
      title: "Agricultural Land Cover",
      image: "/maps/agri_colorised.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Cultivated Area: 62%",
        "Forest Cover: 18%",
        "Urban Area: 12%",
        "Water Bodies: 8%",
        "Productivity Index: 0.78",
      ],
      hotspots: [
        { x: 30, y: 40, label: "Urban Expansion", type: "warning" },
        { x: 70, y: 20, label: "New Cultivation", type: "success" }
      ]
    },
    {
      id: 2,
      title: "Geology",
      image: "/maps/geology.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Granite Formations: 45%",
        "Sedimentary Rock: 32%",
        "Alluvial Deposits: 15%",
        "Volcanic Rock: 8%",
        "Soil pH Avg: 6.8",
      ],
      hotspots: [
        { x: 45, y: 60, label: "Quartz Deposit", type: "info" }
      ]
    },
    {
      id: 3,
      title: "Vegetation Health",
      image: "/maps/ndvi_colorised.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Healthy Vegetation: 68%",
        "Moderate Stress: 22%",
        "Severe Stress: 8%",
        "Barren Land: 2%",
        "NDVI Avg: 0.65",
      ],
      hotspots: [
        { x: 25, y: 35, label: "High Stress Area", type: "danger" },
        { x: 80, y: 70, label: "Pest Hotspot", type: "danger" }
      ]
    },
    {
      id: 4,
      title: "NDMI ANALYSIS",
      image: "/maps/ndmi.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Optimal Moisture: 58%",
        "Moderate Moisture: 25%",
        "Low Moisture: 12%",
        "Dry Areas: 5%",
        "Moisture Index: 0.42",
      ],
      hotspots: [
        { x: 55, y: 45, label: "Water Stress", type: "warning" },
        { x: 15, y: 80, label: "Irrigation Needed", type: "danger" }
      ]
    },
    {
      id: 5,
      title: "Topology Map",
      image: "/maps/us_topology.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Elevation Range: 400-850m",
        "Slope <5°: 42%",
        "Slope 5-15°: 38%",
        "Slope >15°: 20%",
        "Drainage Density: 1.2 km/km²",
      ],
      hotspots: [
        { x: 40, y: 30, label: "Steep Slope", type: "info" }
      ]
    },
    {
      id: 6,
      title: "IR Cover Map",
      image: "/maps/ir_colorised.jpg",
      coords: "Lat: 17.3850° N, Long: 78.4867° E",
      stats: [
        "Healthy Crop Signature: 72%",
        "Water Stress Signs: 15%",
        "Disease Indicators: 8%",
        "Nutrient Deficiency: 5%",
        "Thermal Anomalies: 3%",
      ],
      hotspots: [
        { x: 65, y: 55, label: "Low Nitrogen", type: "warning" },
        { x: 35, y: 25, label: "Heat Stress", type: "warning" }
      ]
    },
  ];

  // Read from localStorage or fallback to default (Shiv Nadar University Chennai)
  const baseLat = parseFloat(localStorage.getItem("agrozap_lat")) || 12.8231;
  const baseLon = parseFloat(localStorage.getItem("agrozap_lon")) || 80.2185;
  const customLoc = localStorage.getItem("agrozap_loc_name") || "Shiv Nadar University Chennai";
  const displayCoords = `Lat: ${baseLat.toFixed(4)}° N, Lon: ${baseLon.toFixed(4)}° E`;

  // Initialize state for zoom levels and hover info
  const [zoomLevels, setZoomLevels] = useState(mapData.map(() => 1));
  const [hoverInfo, setHoverInfo] = useState({ visible: false, x: 0, y: 0, lat: 0, lon: 0, value: "" });

  const handleZoom = (index, direction) => {
    const newZoomLevels = [...zoomLevels];
    if (direction === "in") {
      newZoomLevels[index] = Math.min(newZoomLevels[index] + 0.2, 3);
    } else {
      newZoomLevels[index] = Math.max(newZoomLevels[index] - 0.2, 1);
    }
    setZoomLevels(newZoomLevels);
  };

  const handleMouseMove = (e, mapTitle) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Read from localStorage or fallback to default (Shiv Nadar University Chennai)
    const baseLat = parseFloat(localStorage.getItem("agrozap_lat")) || 12.8231;
    const baseLon = parseFloat(localStorage.getItem("agrozap_lon")) || 80.2185;

    // Simulate geo-coords based on cursor position relative to search
    const lat = (baseLat + (y / rect.height) * 0.01 - 0.005).toFixed(4);
    const lon = (baseLon + (x / rect.width) * 0.01 - 0.005).toFixed(4);

    // Simulate a value based on map type
    let value = "";
    if (mapTitle.includes("Health")) value = `NDVI: ${(0.4 + Math.random() * 0.4).toFixed(2)}`;
    else if (mapTitle.includes("Moisture")) value = `Moisture: ${(30 + Math.random() * 40).toFixed(1)}%`;
    else value = `Zone: ${Math.floor(Math.random() * 5 + 1)}`;

    setHoverInfo({ visible: true, x: e.clientX, y: e.clientY, lat, lon, value });
  };

  const handleMouseLeave = () => {
    setHoverInfo({ ...hoverInfo, visible: false });
  };

  return (
    <div className="gis-image-scope-app">
      {/* Header */}
      <header className="gis-app-header">
        <h1>Geographic Information System Analysis</h1>
        <p>Interactive map visualization and spatial data analysis</p>
      </header>

      {/* Main Content */}
      <main className="gis-app-main">
        <div className="gis-content-grid">
          {mapData.map((map, index) => (
            <div key={map.id} className="gis-map-container">
              <div className="gis-map-viewer">
                <div
                  className="gis-image-container pop-up"
                  onMouseMove={(e) => handleMouseMove(e, map.title)}
                  onMouseLeave={handleMouseLeave}
                >
                  <img
                    src={map.image}
                    alt={map.title}
                    className="gis-main-image map-image"
                    style={{
                      transform: `scale(${zoomLevels[index]})`,
                      transformOrigin: "center center",
                    }}
                  />
                  {/* Hotspots */}
                  {map.hotspots && map.hotspots.map((spot, i) => (
                    <div
                      key={i}
                      className={`gis-hotspot ${spot.type}`}
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        transform: `scale(${1 / zoomLevels[index]})`
                      }}
                    >
                      <span className="hotspot-label">{spot.label}</span>
                    </div>
                  ))}
                  <div className="gis-simple-zoom-controls">
                    <button
                      className="gis-zoom-btn plus"
                      onClick={() => handleZoom(index, "in")}
                      aria-label="Zoom in"
                    >
                      +
                    </button>
                    <button
                      className="gis-zoom-btn minus"
                      onClick={() => handleZoom(index, "out")}
                      aria-label="Zoom out"
                    >
                      -
                    </button>
                  </div>
                </div>
              </div>
              <div className="gis-map-info">
                <h3>{map.title}</h3>
                <p><strong>Location:</strong> {customLoc}</p>
                <p>{displayCoords}</p>
                <div className="gis-map-stats">
                  {map.stats.map((stat, i) => (
                    <p key={i}>{stat}</p>
                  ))}
                </div>
                <p className="gis-zoom-level">
                  Zoom: {(zoomLevels[index] * 100).toFixed(0)}%
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Global Tooltip */}
        {hoverInfo.visible && (
          <div
            className="gis-floating-tooltip"
            style={{ left: hoverInfo.x + 15, top: hoverInfo.y + 15 }}
          >
            <div className="tooltip-coords">Lat: {hoverInfo.lat}° N, Lon: {hoverInfo.lon}° E</div>
            <div className="tooltip-value">{hoverInfo.value}</div>
          </div>
        )}
      </main>

      {/* Back Button */}
      <div
        className="gis-action-buttons"
        style={{
          padding: "0 2rem 2rem",
          maxWidth: "1400px",
          margin: "0 auto",
          width: "100%",
        }}
      >
        <button className="gis-upload-btn" onClick={() => navigate(-1)}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default GisAnalysis;
