// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import InputForm from './components/InputForm';
// import ResultDisplay from './components/ResultDisplay';
// import HistoricalChart from './components/HistoricalChart';
// import useMetaData from './hooks/useMetaData';
// import './styles.css';

// const App = () => {
//   const [form, setForm] = useState({
//     state: '',
//     season: '',
//     cropYear: 2020,
//     area: 1000,
//     rainfall: 3000,
//     fertilizer: 935,
//     pesticide: 283511
//   });

//   const [result, setResult] = useState(null);
//   const [history, setHistory] = useState([]);
//   const [location, setLocation] = useState('Unknown');

//   const { states, seasons } = useMetaData(location, setForm);

//   useEffect(() => {
//     const fetchLocation = async () => {
//       try {
//         const res = await axios.get('http://ip-api.com/json');
//         setLocation(res.data.region);
//       } catch {
//         setLocation('Unknown');
//       }
//     };
//     fetchLocation();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setForm(f => ({
//       ...f,
//       [name]: ['cropYear', 'area', 'rainfall', 'fertilizer', 'pesticide'].includes(name) ? +value : value
//     }));
//   };

//   const handleSubmit = async () => {
//     try {
//       const res = await axios.post('http://127.0.0.1:8000/predict', form);
//       setResult(res.data);
//       const hist = await axios.get(`http://127.0.0.1:8000/history?state=${form.state}&crop=${res.data.best_crop}`);
//       setHistory(hist.data);
//     } catch (err) {
//       console.error(err);
//       alert('Prediction failed');
//     }
//   };

//   return (
//     <div className="container">
//       <InputForm
//         form={form}
//         states={states}
//         seasons={seasons}
//         handleChange={handleChange}
//         handleSubmit={handleSubmit}
//       />

//       <main className="main">
//         {result && (
//           <>
//             <ResultDisplay result={result} />
//             <HistoricalChart history={history} />
//           </>
//         )}
//       </main>
//     </div>
//   );
// };

// export default App;

import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

import {
  LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const App = () => {
  const [states, setStates] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [location, setLocation] = useState("Detecting...");
  const [form, setForm] = useState({
    state: "",
    cropYear: 2023,
    season: "",
    area: "",
    rainfall: "",
    fertilizer: "",
    pesticide: ""
  });

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/states").then(res => setStates(res.data));
    axios.get("http://127.0.0.1:8000/seasons").then(res => setSeasons(res.data));
  }, []);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const res = await axios.get("https://ipinfo.io/json?token=9c07246c5dc3f2");
        setLocation(res.data.region || "Unknown");
      } catch {
        setLocation("Unknown");
      }
    };
    fetchLocation();
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePredict = async () => {
    try {
      const response = await axios.post("http://127.0.0.1:8000/predict", {
        ...form,
        area: parseFloat(form.area),
        rainfall: parseFloat(form.rainfall),
        fertilizer: parseFloat(form.fertilizer),
        pesticide: parseFloat(form.pesticide),
        cropYear: parseInt(form.cropYear)
      });

      setResult(response.data);

      const hist = await axios.get(`http://127.0.0.1:8000/history?state=${form.state}&crop=${response.data.best_crop}`);
      setHistory(hist.data);

    } catch (err) {
      alert("Prediction failed. Please check your inputs.");
      console.error(err);
    }
  };

  return (
    <div className="app-container">
      <h1 className="title">🌾 Smart Crop Predictor</h1>
      <p className="subtitle">Location: {location}</p>

      <div className="grid-container">
        {/* Input Form */}
        <div className="card input-card">
          <h2>Enter Crop Details</h2>
          {/* All form inputs */}
          {["state", "cropYear", "season", "area", "rainfall", "fertilizer", "pesticide"].map((field, idx) => (
            <div className="form-group" key={idx}>
              <label>
                {field === "state" ? "State" :
                 field === "cropYear" ? "Crop Year" :
                 field.charAt(0).toUpperCase() + field.slice(1).replace("_", " ") + (field === "area" ? " (hectares)" : field === "rainfall" ? " (mm)" : " (kg)")}
              </label>
              {field === "state" ? (
                <select name="state" value={form.state} onChange={handleChange}>
                  <option value="">Select State</option>
                  {states.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : field === "season" ? (
                <select name="season" value={form.season} onChange={handleChange}>
                  <option value="">Select Season</option>
                  {seasons.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              ) : (
                <input
                  type={field === "cropYear" ? "number" : "number"}
                  name={field}
                  value={form[field]}
                  onChange={handleChange}
                />
              )}
            </div>
          ))}
          <button className="btn" onClick={handlePredict}>Predict</button>
        </div>

        {/* Animated Result + Chart */}
        <AnimatePresence>
          {result && (
            <motion.div
              className="card result-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2>🌿 Prediction Result</h2>
              <p><strong>Recommended Crop:</strong> {result.best_crop}</p>
              <p><strong>Expected Yield:</strong> {result.predicted_yield.toFixed(2)} tons/hectare</p>
              <p><strong>Estimated Production:</strong> {result.predicted_production.toFixed(2)} tons</p>

              <h3>📊 Historical Yield Chart</h3>
              {history.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={history}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="Crop_Year" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="Yield" stroke="#82ca9d" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p>No yield history available.</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
