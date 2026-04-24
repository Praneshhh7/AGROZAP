import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import "./Dashboard.css";
import user_icon from "../assets/profile.svg";
import silt from "../assets/silt-soil-vector.png";
import ph_scale from "../assets/ph-scale.png";
import moisture from "../assets/moisture.png";
import temperature from "../assets/temperature.png";
import gis_data from "../geo_data.json";
import GenerateReport from "./GenerateReport";

const getNPKStatus = (value, type, t) => {
  if (type === "Nitrogen") {
    if (value >= 40) return t('status_good');
    if (value >= 20) return t('status_average');
    return t('status_bad');
  } else if (type === "Phosphorous") {
    if (value >= 25) return t('status_good');
    if (value >= 15) return t('status_average');
    return t('status_bad');
  } else if (type === "Potassium") {
    if (value >= 20) return t('status_good');
    if (value >= 10) return t('status_average');
    return t('status_bad');
  }
  return t('status_unknown');
};

const Predictor = () => {
  const { t, i18n } = useTranslation();
  const [selectedDate, setSelectedDate] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [fertilizerSuggestion, setFertilizerSuggestion] = useState("");
  const [loadingWeather, setLoadingWeather] = useState(false);

  // Using the existing key provided
  const API_KEY = "92abd0d592ed4d91a7212745252303";
  const API_URL = "https://api.weatherapi.com/v1/forecast.json";

  const handleDateSubmit = async () => {
    if (!selectedDate) {
      alert("Please select a date.");
      return;
    }

    try {
      setLoadingWeather(true);
      const lat = localStorage.getItem("agrozap_lat") || "17.3850";
      const lon = localStorage.getItem("agrozap_lon") || "78.4867";
      const response = await axios.get(API_URL, {
        params: {
          key: API_KEY,
          q: `${lat},${lon}`,
          dt: selectedDate,
          lang: i18n.language // Dynamically fetch weather in Hindi if active
        },
      });

      const dayData = response.data.forecast.forecastday[0].day;

      setWeatherData({
        temp: dayData.avgtemp_c,
        humidity: dayData.avghumidity,
        condition: dayData.condition.text, // Translated from Weather API
        icon: dayData.condition.icon,
        rain: dayData.daily_will_it_rain === 1
      });

      setFertilizerSuggestion(
        dayData.daily_will_it_rain === 1
          ? t('rain_alert')
          : t('safe_alert')
      );
    } catch (error) {
      console.error(
        "Error fetching weather data:",
        error.response?.data || error.message
      );
      setWeatherData({ error: true });
      setFertilizerSuggestion("");
    } finally {
      setLoadingWeather(false);
    }
  };

  return (
    <div className="o-card div7 prediction-container fancy-widget weather-widget">
      <div className="widget-header">
        <p>AGRI-WEATHER PREDICTOR</p>
        <div className="widget-icon info-glow">☁️</div>
      </div>

      <div className="weather-input-group">
        <input
          type="date"
          className="glass-input"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
        <button
          className="glass-btn"
          onClick={handleDateSubmit}
          disabled={loadingWeather}
        >
          {loadingWeather ? t('weather_check') : t('weather_forecast')}
        </button>
      </div>

      {weatherData && !weatherData.error && (
        <div className="weather-results">
          <div className="weather-main">
            <img src={weatherData.icon} alt={weatherData.condition} className="weather-icon-large" />
            <div className="weather-temps">
              <h2>{weatherData.temp}°C</h2>
              <p>{weatherData.condition}</p>
            </div>
          </div>

          <div className="weather-stats">
            <div className="stat-pill"><i className="fa-solid fa-droplet"></i> {weatherData.humidity}% {t('humidity')}</div>
            <div className="stat-pill"><i className="fa-solid fa-umbrella"></i> {weatherData.rain ? t('rain_expected') : t('no_rain')}</div>
          </div>

          <div className={`fertilizer-alert ${weatherData.rain ? 'alert-danger' : 'alert-success'}`}>
            <i className={`fa-solid ${weatherData.rain ? 'fa-triangle-exclamation' : 'fa-check-circle'}`}></i>
            <p>{fertilizerSuggestion}</p>
          </div>
        </div>
      )}

      {weatherData && weatherData.error && (
        <div className="fertilizer-alert alert-danger">
          <p>{t('weather_error')}</p>
        </div>
      )}
    </div>
  );
};


export default function Dashboard() {
  const { t, i18n } = useTranslation();
  
  const toggleLanguage = () => {
    const langs = ['en', 'hi', 'ta'];
    const currentIndex = langs.indexOf(i18n.language) >= 0 ? langs.indexOf(i18n.language) : 0;
    const nextLang = langs[(currentIndex + 1) % langs.length];
    i18n.changeLanguage(nextLang);
  };

  const handleExportPDF = async () => {
    const element = document.getElementById("dashboard-content");
    if (!element) return;
    try {
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Farm_Report_${pid || 'Overview'}.pdf`);
    } catch (err) {
      console.error("PDF generation failed", err);
    }
  };

  // State declarations
  const [coordinates, setCoordinates] = useState("12.8231, 80.2185");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [diseaseImagePreview, setDiseaseImagePreview] = useState(null);
  const [prediction, setPrediction] = useState("No result yet.");
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [insectFile, setInsectFile] = useState(null);
  const [insectImagePreview, setInsectImagePreview] = useState(null);
  const [insectPrediction, setInsectPrediction] = useState("No result yet.");
  const [insectUploadStatus, setInsectUploadStatus] = useState("");
  const [insectUploadProgress, setInsectUploadProgress] = useState(0);
  const [data, setGraphData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pid, setPid] = useState("");
  const [plotIndex, setPlotIndex] = useState(-1);
  const [diseaseInfo, setDiseaseInfo] = useState(null);
  const [insectInfo, setInsectInfo] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [loadingResults, setLoadingResults] = useState(false);
  const [diseaseName, setDiseaseName] = useState("");
  const [insectName, setInsectName] = useState("");
  const [customLocationName, setCustomLocationName] = useState(localStorage.getItem("agrozap_loc_name") || "");
  const [farmInsight, setFarmInsight] = useState(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [suitabilityData, setSuitabilityData] = useState(null);
  const [loadingSuitability, setLoadingSuitability] = useState(false);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const navigate = useNavigate();

  // GIS Data Handling
  const defaultPlot = {
    plot_id: "",
    gis_data: { type: "Point", coordinates: [0, 0] },
    soil_type: "---",
    weather: "---",
    npk_levels: { N: "---", P: "---", K: "---" },
    moisture: "---",
    temperature: "---",
    ph_value: "---",
    vegetation: { NDVI: "---", NDMI: "---" },
    ideal_crops: ["---"],
  };

  const plot = pid
    ? gis_data.find((plot) => plot.plot_id === pid)
    : defaultPlot;

  // Handler Functions
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadStatus("Ready to upload");
      setUploadProgress(0);

      const reader = new FileReader();
      reader.onloadend = () => {
        setDiseaseImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInsectFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setInsectFile(file);
      setInsectUploadStatus("Ready to upload");
      setInsectUploadProgress(0);

      const reader = new FileReader();
      reader.onloadend = () => {
        setInsectImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationClick = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates(`${latitude}, ${longitude}`);
        localStorage.setItem("agrozap_lat", latitude);
        localStorage.setItem("agrozap_lon", longitude);
        setError("");
      },
      (err) => {
        setError("Failed to get location: " + err.message);
      }
    );
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError("Please enter a location");
      return;
    }

    try {
      // Using Mappls Geocoding API for high accuracy in India
      const mapplsKey = "cb98fea4c994a138d2d028c7f66bcb0e";
      let usedMappls = false;
      
      try {
        const response = await axios.get(
          `https://apis.mappls.com/advancedmaps/v1/${mapplsKey}/geo_code?addr=${encodeURIComponent(searchQuery)}`
        );

        if (response.data && response.data.results && response.data.results.length > 0) {
          const { lat, lng } = response.data.results[0];
          setCoordinates(`${lat}, ${lng}`);
          localStorage.setItem("agrozap_lat", lat);
          localStorage.setItem("agrozap_lon", lng);
          localStorage.setItem("agrozap_loc_name", searchQuery);
          setCustomLocationName(searchQuery);
          setError("");
          usedMappls = true;
        }
      } catch (mapplsErr) {
        console.warn("Mappls failed, falling back to OSM", mapplsErr);
      }

      if (!usedMappls) {
        // Fallback to OSM
        const osmResponse = await axios.get(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&addressdetails=1&countrycodes=in&limit=1`
        );
        
        if (osmResponse.data && osmResponse.data.length > 0) {
          const { lat, lon } = osmResponse.data[0];
          setCoordinates(`${lat}, ${lon}`);
          localStorage.setItem("agrozap_lat", lat);
          localStorage.setItem("agrozap_lon", lon);
          localStorage.setItem("agrozap_loc_name", searchQuery);
          setCustomLocationName(searchQuery);
          setError("");
        } else {
          localStorage.setItem("agrozap_loc_name", searchQuery);
          setCustomLocationName(searchQuery);
          setError("Location coordinates not found. Try a broader search.");
        }
      }
    } catch (err) {
      setError("Search failed");
      console.error("Search error:", err);
    }
  };

  const handleStartClick = () => {
    handleSearch();
    const plotIds = gis_data
      .map((plot) => plot.plot_id)
      .filter((id) => id !== "");
    const nextIndex = (plotIndex + 1) % plotIds.length;
    setPid(plotIds[nextIndex]);
    setPlotIndex(nextIndex);
  };

  const imageScope = () => {
    navigate("/image-scope");
  };

  const handleGisAnalysisClick = () => {
    navigate("/gis-analysis");
  };

  // API Functions
  const fetchDiseaseInfo = async (disease) => {
    try {
      setLoadingResults(true);
      const response = await axios.post(
        "http://127.0.0.1:8080/api/ollama/ask-ollama/",
        {
          question: `Our tomato is predicted to have ${disease} in plants now give a short structured report for the result.give not more than 100 words. ${i18n.language === 'hi' ? 'VERY IMPORTANT: Translate the response strictly into Hindi.' : i18n.language === 'ta' ? 'VERY IMPORTANT: Translate the response strictly into Tamil.' : ''}`,
        }
      );
      setDiseaseInfo(response.data.response);
      setDiseaseName(disease);
      return response.data.response;
    } catch (error) {
      console.error("Error fetching disease info:", error);
      setDiseaseInfo(`Could not fetch information about ${disease}.`);
      return `Could not fetch information about ${disease}.`;
    } finally {
      setLoadingResults(false);
    }
  };

  const fetchInsectInfo = async (insect) => {
    try {
      setLoadingResults(true);
      const response = await axios.post(
        "http://127.0.0.1:8080/api/ollama/ask-ollama/",
        {
          question: `Our tomato is predicted to have ${insect} in plants now give a short structured report for the result.give not more than 100 words. ${i18n.language === 'hi' ? 'VERY IMPORTANT: Translate the response strictly into Hindi.' : i18n.language === 'ta' ? 'VERY IMPORTANT: Translate the response strictly into Tamil.' : ''}`,
        }
      );
      setInsectInfo(response.data.response);
      setInsectName(insect);
      return response.data.response;
    } catch (error) {
      console.error("Error fetching insect info:", error);
      setInsectInfo(`Could not fetch information about ${insect}.`);
      return `Could not fetch information about ${insect}.`;
    } finally {
      setLoadingResults(false);
    }
  };

  const fetchSuggestions = async (disease, insect) => {
    try {
      setLoadingResults(true);
      const response = await axios.post(
        "http://127.0.0.1:8080/api/ollama/ask-ollama/",
        {
          question: `Provide specific fertilizer and pesticide suggestions for ${disease} disease and ${insect} pest in tomato plants. Make it a short , concise, sttructured feedback. It sould have only around 200-250 words. ${i18n.language === 'hi' ? 'VERY IMPORTANT: Translate the response strictly into Hindi.' : i18n.language === 'ta' ? 'VERY IMPORTANT: Translate the response strictly into Tamil.' : ''}`,
        }
      );
      setSuggestions(response.data.response);
      return response.data.response;
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions("Could not fetch suggestions at this time.");
      return "Could not fetch suggestions at this time.";
    } finally {
      setLoadingResults(false);
    }
  };

  const handleAnalyzeFarm = async () => {
    if (!plot || plot.plot_id === "") {
      alert("Please select a plot first by clicking START.");
      return;
    }

    try {
      setLoadingInsight(true);
      setFarmInsight(null);
      const prompt = `Act as an expert agricultural consultant. Analyze the following farm data for Plot ID ${plot.plot_id}:
- Soil Type: ${plot.soil_type}
- Nitrogen (N): ${plot.npk_levels.N}
- Phosphorous (P): ${plot.npk_levels.P}
- Potassium (K): ${plot.npk_levels.K}
- Moisture: ${plot.moisture}%
- Temperature: ${plot.temperature}°C
- pH Value: ${plot.ph_value}
- NDVI (Vegetation Health): ${plot.vegetation.NDVI}

Based on this data, provide:
1. A brief assessment of the current soil health.
2. 2-3 specific recommendations for improving yield (e.g., irrigation, specific NPK adjustment).
3. Best crops for these conditions if not already planted.
Keep the response under 150 words and use bullet points for readability.
${i18n.language === 'hi' ? 'VERY IMPORTANT: Translate your entire final response to Hindi. Do not use English.' : i18n.language === 'ta' ? 'VERY IMPORTANT: Translate your entire final response to Tamil. Do not use English.' : ''}`;

      const response = await axios.post(
        "http://127.0.0.1:8080/api/ollama/ask-ollama/",
        { question: prompt }
      );
      setFarmInsight(response.data.response);
    } catch (error) {
      console.error("Error generating farm insight:", error);
      setFarmInsight("Failed to generate farm insight. Please try again.");
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleCalculateSuitability = async () => {
    if (!plot || plot.plot_id === "") {
      alert("Please select a plot first.");
      return;
    }

    try {
      setLoadingSuitability(true);
      setSuitabilityData(null);

      const prompt = `Based on these specific farm parameters:
- Soil: ${plot.soil_type}
- NPK: N=${plot.npk_levels.N}, P=${plot.npk_levels.P}, K=${plot.npk_levels.K}
- Moisture: ${plot.moisture}%
- pH: ${plot.ph_value}
- NDVI: ${plot.vegetation.NDVI}

Evaluate the suitability for these crops: Rice, Wheat, Sugarcane, Maize, and Cotton.
For each crop, provide a percentage score (0-100) and a very brief explanation.
Format your output exactly as a list of lines:
Crop Name: Score%; Reason: Brief 1-sentence explanation.`;

      const response = await axios.post(
        "http://127.0.0.1:8080/api/ollama/ask-ollama/",
        { question: prompt }
      );

      // Robust parsing using Regex to handle LLM format variations
      const lines = response.data.response.split('\n').filter(line => line.trim() !== '');
      const parsedData = [];

      const expectedCrops = ["Rice", "Wheat", "Sugarcane", "Maize", "Cotton"];

      for (const crop of expectedCrops) {
        // Find a line that mentions this crop and has a number followed by %
        const cropRegex = new RegExp(`(${crop})`, 'i');
        const lineWithCrop = lines.find(line => cropRegex.test(line) && /\d+\s*%/.test(line));

        if (lineWithCrop) {
          const scoreMatch = lineWithCrop.match(/(\d+)\s*%/);
          const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 50;

          // Clean up the line to get the reason
          let reason = lineWithCrop
            .replace(new RegExp(crop, 'i'), '')
            .replace(scoreMatch ? scoreMatch[0] : '', '')
            .replace(/^[:;\-\s\.]+|[:;\-\s]+$/g, '') // remove trailing/leading punctuation
            .replace(/^(Reason|Explanation)?\s*[:\-]?\s*/i, '') // remove "Reason:" prefix
            .trim();

          parsedData.push({
            name: crop,
            score: score,
            reason: reason || "Optimal conditions based on current soil data."
          });
        }
      }

      // Fallback if LLM completely ignored the format for a crop
      if (parsedData.length === 0) {
        throw new Error("Could not parse AI response.");
      }

      setSuitabilityData(parsedData);
    } catch (error) {
      console.error("Error calculating suitability:", error);
      alert("Failed to calculate crop suitability. Check your API connection.");
    } finally {
      setLoadingSuitability(false);
    }
  };

  // Prediction Handlers
  const handlePredict = async () => {
    if (!selectedFile) {
      alert("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      setUploadStatus("Uploading...");
      const response = await axios.post(
        "http://127.0.0.1:8080/api/plant/predict/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
            setUploadStatus(`Uploading: ${percentCompleted}%`);
          },
        }
      );

      setPrediction(response.data.prediction);
      setUploadStatus("Uploaded successfully!");
      fetchDiseaseInfo(response.data.prediction);

      if (insectPrediction !== "No result yet.") {
        fetchSuggestions(response.data.prediction, insectPrediction);
      }
    } catch (error) {
      console.error("Error predicting disease:", error);
      setPrediction("Error predicting disease.");
      setUploadStatus("Upload failed. Please try again.");
    }
  };

  const handleInsectPredict = async () => {
    if (!insectFile) {
      alert("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", insectFile);

    try {
      setInsectUploadStatus("Uploading...");
      const response = await axios.post(
        "http://127.0.0.1:8080/api/insect/predict/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setInsectUploadProgress(percentCompleted);
            setInsectUploadStatus(`Uploading: ${percentCompleted}%`);
          },
        }
      );

      setInsectPrediction(response.data.class);
      setInsectUploadStatus("Uploaded successfully!");
      fetchInsectInfo(response.data.class);

      if (prediction !== "No result yet.") {
        fetchSuggestions(prediction, response.data.class);
      }
    } catch (error) {
      console.error("Error classifying insect:", error);
      setInsectPrediction("Error classifying insect.");
      setInsectUploadStatus("Upload failed. Please try again.");
    }
  };

  // Effects
  useEffect(() => {
    if (plot) {
      const graphFriendlyData = [
        {
          name: plot.plot_id,
          Potassium: plot.npk_levels.K,
          Phosphorous: plot.npk_levels.P,
          Nitrogen: plot.npk_levels.N,
        },
      ];
      setGraphData(graphFriendlyData);
    }
    setLoading(false);
  }, [pid]);

  // Render
  useEffect(() => {
    if (!loading && plot && window.mappls && coordinates) {
      const [lat, lon] = coordinates.split(",").map(parseFloat);
      
      const timer = setTimeout(() => {
        const mapContainer = document.getElementById("mappls-map");
        if (!mapContainer) return;

        if (!mapRef.current) {
          // Initialize map if it doesn't exist
          mapRef.current = new window.mappls.Map("mappls-map", {
            center: [lon, lat], // Mappls v3 (Mapbox based) uses [longitude, latitude]
            zoomControl: true,
            location: true,
            zoom: 14
          });
          
          const locName = localStorage.getItem("agrozap_loc_name") || plot.name;
          markerRef.current = new window.mappls.Marker({
            map: mapRef.current,
            position: { lat: lat, lng: lon },
            fitbounds: true,
            popupHtml: `<div><strong>${locName}</strong><br/>${plot.soil_type}</div>`
          });
        } else {
          // Update existing map
          mapRef.current.setCenter([lon, lat]); // Swapped to [lon, lat]
          mapRef.current.setZoom(14);
          
          const locName = localStorage.getItem("agrozap_loc_name") || plot.name;
          if (markerRef.current) {
            markerRef.current.setPosition({ lat: lat, lng: lon });
            markerRef.current.setPopupHtml(`<div><strong>${locName}</strong><br/>${plot.soil_type}</div>`);
          } else {
            markerRef.current = new window.mappls.Marker({
              map: mapRef.current,
              position: { lat: lat, lng: lon },
              fitbounds: true,
              popupHtml: `<div><strong>${locName}</strong><br/>${plot.soil_type}</div>`
            });
          }
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading, plot, coordinates]);

  return (
    <>
      <div className="user-profile">
        <button className="glass-btn" onClick={handleExportPDF} style={{marginRight: '15px', backgroundColor: '#10b981', color: '#fff', border: 'none'}}>
          📄 Download Report
        </button>
        <button className="glass-btn" onClick={toggleLanguage} style={{marginRight: '15px', minWidth: '80px'}}>
          {i18n.language === 'en' ? 'English' : i18n.language === 'hi' ? 'हिंदी' : 'தமிழ்'}
        </button>
        <p>{t('admin')}</p>
        <img src={user_icon} alt="User icon" />
      </div>

      <div className="gis">
        <button id="gis-btn" onClick={handleLocationClick}>
          <i className="fa-solid fa-location-dot"></i>
        </button>
        <input
          type="text"
          placeholder={t('search_placeholder')}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSearch()}
        />
        <button id="gis-start-btn" onClick={handleStartClick}>
          {t('start')}
        </button>
        {error && <div className="error-message">{error}</div>}
      </div>

      <div id="dashboard-content">
        <div className="gis-data gis">
          {coordinates ? (
            (() => {
              try {
                const [lat, lon] = coordinates.split(",").map(parseFloat);
                if (
                  isNaN(lat) ||
                  isNaN(lon) ||
                  Math.abs(lat) > 90 ||
                  Math.abs(lon) > 180
                ) {
                  throw new Error("Invalid coordinates");
                }

                const markerSymbol = encodeURIComponent(
                  JSON.stringify({
                    angle: 0,
                    xoffset: 0,
                    yoffset: 12,
                    type: "esriPMS",
                    url: "https://static.arcgis.com/images/Symbols/Basic/GreenPinLarge.png",
                    contentType: "image/png",
                    width: 60,
                    height: 60,
                  })
                );

                return (
                  <div 
                    id="mappls-map"
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: '400px',
                      border: '1px solid #ccc',
                      borderRadius: '12px',
                      overflow: 'hidden'
                    }}
                  >
                  </div>
                );
              } catch (error) {
                return (
                  <div className="map-placeholder">
                    <p style={{ color: "red", fontStyle: "italic" }}>
                      Error: {error.message}
                    </p>
                  </div>
                );
              }
            })()
          ) : (
            <div className="map-placeholder">
              <p style={{ color: "#666", fontStyle: "italic" }}>
                {error || "Map will load when location is available"}
              </p>
            </div>
          )}
          <div className="gis-details">
            <h3>{t('gis_details')}</h3>
            <p>
              <strong>Plot ID:</strong> {plot.plot_id || "DYN-01"} <br />
              <strong>Location:</strong> {customLocationName || plot.name}
              <br />
              <strong>Latitude:</strong> {coordinates ? coordinates.split(",")[0] : plot.gis_data.coordinates[1]} <br />
              <strong>Longitude:</strong> {coordinates ? coordinates.split(",")[1] : plot.gis_data.coordinates[0]} <br />
              <strong>NDVI:</strong> {plot.vegetation.NDVI} <br />
              <strong>NDMI:</strong> {plot.vegetation.NDMI} <br />
              <strong>Remarks:</strong>{" "}
              {plot.remarks ? plot.remarks : "No additional remarks"} <br />
            </p>
          </div>
        </div>

        <div className="dashboard">
          <div className="f-card div1 soil-type fancy-widget">
            <div className="widget-header">
              <p>{t('soil_type')}</p>
              <div className="widget-icon primary-glow"><img src={silt} alt="Soil Type" /></div>
            </div>
            <p className="card-value">{t(plot.soil_type) || plot.soil_type}</p>
            <div className="widget-status"><span className="badge info">{t('primary_foundation')}</span></div>
          </div>
          <div className="f-card div2 ph-scale fancy-widget">
            <div className="widget-header">
              <p>{t('ph_value')}</p>
              <div className="widget-icon warning-glow"><img src={ph_scale} alt="PH Scale" /></div>
            </div>
            <p className="card-value">{plot.ph_value}</p>
            <div className="widget-progress">
              <div className="mini-bar" style={{ width: `${(plot.ph_value / 14) * 100}%`, background: plot.ph_value >= 6 && plot.ph_value <= 7.5 ? '#10b981' : '#f59e0b' }}></div>
            </div>
            <div className="widget-status">
              <span className={`badge ${plot.ph_value >= 6 && plot.ph_value <= 7.5 ? 'success' : 'warning'}`}>
                {plot.ph_value < 6 ? 'Acidic' : plot.ph_value > 7.5 ? 'Alkaline' : 'Optimal'}
              </span>
            </div>
          </div>
          <div className="f-card div3 moisture fancy-widget">
            <div className="widget-header">
              <p>{t('moisture')}</p>
              <div className="widget-icon info-glow"><img src={moisture} alt="Moisture" /></div>
            </div>
            <p className="card-value">{plot.moisture}%</p>
            <div className="widget-progress">
              <div className="mini-bar" style={{ width: `${plot.moisture}%`, background: plot.moisture >= 40 && plot.moisture <= 60 ? '#10b981' : plot.moisture < 40 ? '#f59e0b' : '#3b82f6' }}></div>
            </div>
            <div className="widget-status">
              <span className={`badge ${plot.moisture >= 40 && plot.moisture <= 60 ? 'success' : plot.moisture < 40 ? 'warning' : 'info'}`}>
                {plot.moisture < 40 ? 'Dry / Needs Water' : plot.moisture > 60 ? 'Wet' : 'Optimal'}
              </span>
            </div>
          </div>
          <div className="f-card div4 temperature fancy-widget">
            <div className="widget-header">
              <p>{t('temperature')}</p>
              <div className="widget-icon danger-glow"><img src={temperature} alt="Temperature" /></div>
            </div>
            <p className="card-value">{plot.temperature}°C</p>
            <div className="widget-progress">
              <div className="mini-bar" style={{ width: `${(plot.temperature / 50) * 100}%`, background: plot.temperature >= 20 && plot.temperature <= 30 ? '#10b981' : plot.temperature < 20 ? '#3b82f6' : '#ef4444' }}></div>
            </div>
            <div className="widget-status">
              <span className={`badge ${plot.temperature >= 20 && plot.temperature <= 30 ? 'success' : plot.temperature < 20 ? 'info' : 'danger'}`}>
                {plot.temperature < 20 ? 'Cool' : plot.temperature > 30 ? 'Hot' : 'Optimal'}
              </span>
            </div>
          </div>
          <div className="t-card div5 npk-chart">
            <label className="npk">{t('npk_chart_title')}</label>
            {loading ? (
              <p>Loading chart data...</p>
            ) : data.length > 0 ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={data}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Phosphorous" fill="#8884d8" />
                  <Bar dataKey="Potassium" fill="#82ca9d" />
                  <Bar dataKey="Nitrogen" fill="#FF0000" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p>No data available for the chart.</p>
            )}
          </div>
          <div className="t-card div6">
            <h3>{t('details_npk')}</h3>
            <div className="npk-details">
              <div className="npk-item">
                <h4>{t('nitrogen')}</h4>
                <p>Value: {plot.npk_levels.N}</p>
                <p>Status: {getNPKStatus(plot.npk_levels.N, "Nitrogen", t)}</p>
                <p>
                  {plot.npk_levels.N >= 40 
                    ? t('n_good') 
                    : plot.npk_levels.N >= 20 
                      ? t('n_average') 
                      : t('n_bad')}
                </p>
              </div>
              <div className="npk-item">
                <h4>{t('phosphorous')}</h4>
                <p>Value: {plot.npk_levels.P}</p>
                <p>Status: {getNPKStatus(plot.npk_levels.P, "Phosphorous", t)}</p>
                <p>
                  {plot.npk_levels.P >= 25 
                    ? t('p_good') 
                    : plot.npk_levels.P >= 15 
                      ? t('p_average') 
                      : t('p_bad')}
                </p>
              </div>
              <div className="npk-item">
                <h4>{t('potassium')}</h4>
                <p>Value: {plot.npk_levels.K}</p>
                <p>Status: {getNPKStatus(plot.npk_levels.K, "Potassium", t)}</p>
                <p>
                  {plot.npk_levels.K >= 20 
                    ? t('k_good') 
                    : plot.npk_levels.K >= 10 
                      ? t('k_average') 
                      : t('k_bad')}
                </p>
              </div>
            </div>
          </div>

          <div className="t-card div8 ai-advisor">
            <h3>{t('ai_advisor')}</h3>
            <p>Get professional AI-powered insights based on your farm's current data.</p>
            <button
              className="predict-button"
              onClick={handleAnalyzeFarm}
              disabled={loadingInsight}
            >
              {loadingInsight ? "Analyzing..." : t('get_smart_insight')}
            </button>
            {farmInsight && (
              <div className="insight-content">
                <div dangerouslySetInnerHTML={{ __html: farmInsight.replace(/\n/g, '<br/>').replace(/\•/g, '•').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                <button 
                  className="glass-btn"
                  style={{ marginTop: '20px', backgroundColor: '#10b981', color: 'white', width: '100%', padding: '12px', fontSize: '1.1rem', fontWeight: 'bold', border: 'none', cursor: 'pointer' }}
                  onClick={() => window.open('https://farmkart.com/', '_blank')}
                >
                  🛒 Shop Recommended Products on FarmKart
                </button>
              </div>
            )}
          </div>

          <div className="t-card div9 suitability-index">
            <h3>Crop Suitability Index</h3>
            <p>Determine which crops are best suited for your soil conditions.</p>
            <button
              className="predict-button"
              onClick={handleCalculateSuitability}
              disabled={loadingSuitability}
            >
              {loadingSuitability ? "Calculating..." : "Analyze Compatibility"}
            </button>

            {suitabilityData && (
              <div className="suitability-list">
                {suitabilityData.map((item, index) => (
                  <div key={index} className="suitability-item">
                    <div className="suitability-header">
                      <span className="crop-name">{item.name}</span>
                      <span className="crop-score">{item.score}%</span>
                    </div>
                    <div className="suitability-bar-container">
                      <div
                        className="suitability-bar"
                        style={{ width: `${item.score}%`, backgroundColor: item.score > 70 ? '#41b06e' : item.score > 40 ? '#f9a825' : '#e53935' }}
                      ></div>
                    </div>
                    <p className="suitability-reason">{item.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="t-card div10 disease-prediction fancy-widget vision-scanner">
            <div className="widget-header">
              <p>DISEASE SCANNER</p>
              <div className="widget-icon danger-glow">🦠</div>
            </div>

            <div className={`scanner-dropzone ${diseaseImagePreview ? 'has-image' : ''}`}>
              <input
                type="file"
                accept="image/*"
                id="disease-image"
                className="hidden-input"
                onChange={handleFileChange}
              />
              <label htmlFor="disease-image" className="dropzone-label">
                {!diseaseImagePreview ? (
                  <div className="dropzone-content">
                    <i className="fa-solid fa-cloud-arrow-up drop-icon"></i>
                    <span>Click to Upload Leaf</span>
                    <small>Supports PNG, JPG</small>
                  </div>
                ) : (
                  <div className="image-preview-container">
                    <img src={diseaseImagePreview} alt="Disease Preview" className="preview-image" />
                    {uploadStatus === "Uploading..." && <div className="scan-line"></div>}
                  </div>
                )}
              </label>
            </div>

            <button
              className="glass-btn scanner-btn"
              onClick={handlePredict}
              disabled={!selectedFile || uploadStatus === "Uploading..."}
            >
              {uploadStatus === "Uploading..." ? "Scanning..." : "Initialize Scan"}
            </button>

            <div className="scanner-result">
              <p className="result-label">Analysis Result</p>
              <div className={`result-badge ${prediction !== "No result yet." && !prediction.includes("Error") ? 'success' : 'default'}`}>
                {prediction}
              </div>
            </div>
          </div>

          <div className="t-card div11 insect-classification fancy-widget vision-scanner">
            <div className="widget-header">
              <p>INSECT SCANNER</p>
              <div className="widget-icon warning-glow">🐞</div>
            </div>

            <div className={`scanner-dropzone ${insectImagePreview ? 'has-image' : ''}`}>
              <input
                type="file"
                accept="image/*"
                id="insect-image"
                className="hidden-input"
                onChange={handleInsectFileChange}
              />
              <label htmlFor="insect-image" className="dropzone-label">
                {!insectImagePreview ? (
                  <div className="dropzone-content">
                    <i className="fa-solid fa-bug drop-icon"></i>
                    <span>Click to Upload Insect</span>
                    <small>Supports PNG, JPG</small>
                  </div>
                ) : (
                  <div className="image-preview-container">
                    <img src={insectImagePreview} alt="Insect Preview" className="preview-image" />
                    {insectUploadStatus === "Uploading..." && <div className="scan-line"></div>}
                  </div>
                )}
              </label>
            </div>

            <button
              className="glass-btn scanner-btn"
              onClick={handleInsectPredict}
              disabled={!insectFile || insectUploadStatus === "Uploading..."}
            >
              {insectUploadStatus === "Uploading..." ? "Scanning..." : "Initialize Scan"}
            </button>

            <div className="scanner-result">
              <p className="result-label">Analysis Result</p>
              <div className={`result-badge ${insectPrediction !== "No result yet." && !insectPrediction.includes("Error") ? 'info' : 'default'}`}>
                {insectPrediction}
              </div>
            </div>
          </div>

          <div className="t-card div12">
            <h3>Predicted Results</h3>
            {loadingResults ? (
              <div className="loading-results">
                <p>Analyzing results...</p>
                <div className="loading-spinner"></div>
              </div>
            ) : (
              <div className="predicted-results">
                <div className="result-item">
                  <h4>Plant Disease:</h4>
                  {diseaseName && diseaseInfo ? (
                    <>
                      <p>
                        <strong>{diseaseName}</strong>
                      </p>
                      <div
                        className="formatted-result"
                        dangerouslySetInnerHTML={{ __html: diseaseInfo.replace(/\n/g, '<br/>').replace(/\•/g, '•').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
                      />
                    </>
                  ) : (
                    <p className="placeholder">
                      No disease prediction available
                    </p>
                  )}
                </div>
                <div className="result-item">
                  <h4>Insect in Plant:</h4>
                  {insectName && insectInfo ? (
                    <>
                      <p>
                        <strong>{insectName}</strong>
                      </p>
                      <div
                        className="formatted-result"
                        dangerouslySetInnerHTML={{ __html: insectInfo.replace(/\n/g, '<br/>').replace(/\•/g, '•').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }}
                      />
                    </>
                  ) : (
                    <p className="placeholder">
                      No insect classification available
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="t-card div13">
            <h3>Suggestions & Feedbacks</h3>
            {loadingResults ? (
              <div className="loading-results">
                <p>Generating recommendations...</p>
                <div className="loading-spinner"></div>
              </div>
            ) : suggestions ? (
              <div className="suggestions">
                <div
                  dangerouslySetInnerHTML={{
                    __html: suggestions.replace(/\n/g, "<br/>").replace(/\•/g, '•').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                  }}
                />
              </div>
            ) : (
              <div className="placeholder">
                <p>
                  Suggestions will appear here after both disease and insect
                  predictions are made.
                </p>
              </div>
            )}
          </div>

          <Predictor />
        </div>
      </div>
      {/*<center>
        <button className="continue-button" onClick={imageScope}>
          Continue
        </button>
        
      </center>*/}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "20px",
          margin: "20px 0",
        }}
      >
        <button className="continue-button" onClick={imageScope}>
          Continue
        </button>
        <button className="continue-button" onClick={handleGisAnalysisClick}>
          Gis Analysis
        </button>
        <GenerateReport
          plot={plot}
          suitabilityData={suitabilityData}
          farmInsight={farmInsight}
        />
      </div>

      <div className="footer">
        <p>Agro zapp @ 2025</p>
      </div>
    </>
  );
}
