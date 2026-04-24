import React, { useState } from "react";
import "./Items.css";
import { useLocation, useNavigate } from "react-router-dom";
import a from "./assets/a.png";
import b from "./assets/b.png";
import c from "./assets/c.png";
import d from "./assets/d.png";
import e from "./assets/e.png";
import f from "./assets/f.png";
import g from "./assets/g.png";
import h from "./assets/h.png";
import i from "./assets/i.png";
import j from "./assets/j.png";
import k from "./assets/k.png";
import l from "./assets/l.png";
import m from "./assets/m.png";
import n from "./assets/n.png";

import s3 from "./assets/s3.jpg";
import s4 from "./assets/s4.jpg";
import s5 from "./assets/s5.jpg";
import s6 from "./assets/s6.jpg";
import s7 from "./assets/s7.jpg";
import s8 from "./assets/s8.jpg";
import s9 from "./assets/s9.jpg";
import s10 from "./assets/s10.jpg";
import s11 from "./assets/s11.jpg";
import s12 from "./assets/s12.jpg";
import s13 from "./assets/s13.jpg";
import s14 from "./assets/s14.jpg";

const initialProducts = [
  {
    name: "Fertilizers",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Fertilizers",
    details: "Essential nutrients, compost, and soil health boosters.",
    price: "Explore Catalog"
  },
  {
    name: "Pesticides",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Pesticides",
    details: "Protect crops from insects, pests, and infestations.",
    price: "Explore Catalog"
  },
  {
    name: "Fungicides",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Fungicides",
    details: "Broad-spectrum solutions for preventing fungal crop diseases.",
    price: "Explore Catalog"
  },
  {
    name: "Seeds",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Seeds",
    details: "Premium hybrid and high-yield crop seeds for all seasons.",
    price: "Explore Catalog"
  },
  {
    name: "Irrigation",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Irrigation",
    details: "Drip emitters, sprinklers, and automated water management equipment.",
    price: "Explore Catalog"
  },
  {
    name: "Tools",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Farm+Tools",
    details: "Sprayers, cutters, and essential farming hardware.",
    price: "Explore Catalog"
  },
  {
    name: "Herbicides",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Herbicides",
    details: "Weed control formulas to ensure optimal crop growth.",
    price: "Explore Catalog"
  },
  {
    name: "Organic",
    image: "https://placehold.co/400x300/10b981/ffffff?text=Organic+Farming",
    details: "Natural fertilizers, neem oils, and eco-friendly farming kits.",
    price: "Explore Catalog"
  }
];

const initialSensor = [
  {
    name: "Soil Moisture Sensor",
    image: a,
    details: "Detects moisture levels in the soil to optimize irrigation.",
    price: "₹300",
  },
  {
    name: "Temperature & Humidity Sensor",
    image: b,
    details: "Monitors environmental conditions for optimal crop growth.",
    price: "₹400",
  },
  {
    name: "pH Sensor",
    image: s3,
    details: "Measures soil acidity to ensure proper nutrient absorption.",
    price: "₹500",
  },
  {
    name: "Light Intensity Sensor",
    image: s4,
    details: "Measures light levels to optimize plant growth conditions.",
    price: "₹600",
  },
  {
    name: "CO2 Sensor",
    image: s5,
    details: "Monitors carbon dioxide levels for greenhouse environments.",
    price: "₹1,000",
  },
  {
    name: "Water Level Sensor",
    image: s6,
    details:
      "Detects water levels in tanks or reservoirs for irrigation systems.",
    price: "₹800",
  },
  {
    name: "Nutrient Sensor",
    image: s7,
    details: "Measures nutrient levels in hydroponic or soil-based systems.",
    price: "₹1,500",
  },
  {
    name: "Wind Speed Sensor",
    image: s8,
    details: "Monitors wind speed to protect crops from damage.",
    price: "₹1,000",
  },
  {
    name: "Rainfall Sensor",
    image: s9,
    details: "Detects rainfall to optimize irrigation schedules.",
    price: "₹900",
  },
  {
    name: "Multi-Parameter Soil Sensor",
    image: s10,
    details: "Measures moisture, temperature, and pH levels in soil.",
    price: "₹2,000",
  },
  {
    name: "Air Quality Sensor",
    image: s11,
    details: "Monitors air quality for greenhouse or indoor farming.",
    price: "₹1,800",
  },
  {
    name: "Leaf Wetness Sensor",
    image: s12,
    details: "Detects moisture on leaves to prevent fungal diseases.",
    price: "₹1,200",
  },
  {
    name: "Solar Radiation Sensor",
    image: s13,
    details: "Measures solar radiation to optimize plant growth.",
    price: "₹1,500",
  },
  {
    name: "EC Sensor",
    image: s14,
    details:
      "Measures electrical conductivity in soil or water for nutrient analysis.",
    price: "₹1,000",
  },
];

function Items() {
  let navigate = useNavigate();
  let location = useLocation();

  const [searchTerm, setSearchTerm] = useState("");
  const [schools, setSchools] = useState(initialProducts);
  const [products, setProducts] = useState([]);
  const alldata = location.state?.alldata || [];
  console.log(alldata);

  /*for(i=0;i<=alldata.length();i++){
        setProducts((prev)=>[...prev,alldata[i]])
    }*/

  const home = () => {
    navigate("/");
  };
  const about = () => {
    navigate("/about");
  };

  const login = () => {
    navigate("/login");
  };
  const register = () => {
    navigate("/register");
  };

  const filteredSchools = schools.filter((school) =>
    school.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCard = (categoryName) => {
    window.open(`https://farmkart.com/search?q=${encodeURIComponent(categoryName)}`, '_blank');
  };

  const data = () => {};
  return (
    <div className="app-item">
      <header>
        <nav class="navbar">
          <div class="logo">🌿 Agro Zapp</div>
          <ul class="nav-links">
            <li>
              <a href="#" onClick={home}>
                Home
              </a>
            </li>
            <li>
              <a href="#" onClick={about}>
                About
              </a>
            </li>
            <li>
              <a href="#">Contact</a>
            </li>
            <li>
              <a href="#">Subscription</a>
            </li>
          </ul>
          <ul class="nav-links">
            <li>
              <a href="#" onClick={login}>
                Login
              </a>
            </li>
            <li>
              <a href="#" onClick={register}>
                Sign Up
              </a>
            </li>
          </ul>
        </nav>
      </header>

      <div class="main-container-items">
        <div className="search-bar-container">
          <input
            type="text"
            placeholder="Search departments..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid">
          {filteredSchools.length > 0 ? (
            filteredSchools.map((school, index) => (
              <div
                className="card-stock"
                key={index}
                onClick={() => handleCard(school.name)}
                style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', height: '100%', paddingBottom: '15px' }}
              >
                <div
                  className="card-image"
                  style={{ backgroundImage: `url(${school.image})` }}
                  onClick={(event) => {
                    event.stopPropagation(); // Prevent parent click event
                    handleCard(school.name);
                  }}
                ></div>
                <div className="card-footer" style={{ marginTop: '10px', fontSize: '1.1rem', fontWeight: 'bold' }}>{school.name}</div>
                <div style={{ flexGrow: 1, padding: '10px 15px', color: '#555' }}>{school.details}</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.3rem', margin: '15px 0', color: '#10b981' }}>{school.price}</div>
                <button 
                   className="glass-btn" 
                   style={{ backgroundColor: '#10b981', color: 'white', width: '85%', margin: '0 auto', fontSize: '1rem', padding: '10px', borderRadius: '8px', cursor: 'pointer', border: 'none', transition: 'all 0.3s ease' }}
                   onClick={(event) => {
                    event.stopPropagation();
                    handleCard(school.name);
                   }}
                >
                  🛒 Buy on FarmKart
                </button>
              </div>
            ))
          ) : (
            <p>No schools found.</p> // Handle case when no schools are available
          )}
        </div>
      </div>
    </div>
  );
}

export default Items;


