import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '/src/styles.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [states, setStates] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [form, setForm] = useState({
    state: '',
    season: '',
    cropYear: 2020,
    area: 1000,
    rainfall: 3000,
    fertilizer: 935,
    pesticide: 283511
  });

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [location, setLocation] = useState('Unknown');

  // Fetch state, season and location info
  useEffect(() => {
    const fetchMeta = async () => {
      const [stateRes, seasonRes] = await Promise.all([
        axios.get('http://127.0.0.1:8000/states'),
        axios.get('http://127.0.0.1:8000/seasons'),
      ]);
      setStates(stateRes.data);
      setSeasons(seasonRes.data);

      setForm(f => ({
        ...f,
        state: stateRes.data.includes(location) ? location : stateRes.data[0],
        season: detectSeason(seasonRes.data)
      }));
    };

    // const fetchLocation = async () => {
    //   try {
    //     const loc = await axios.get('https://ipinfo.io/json?token=<your_token_if_required>');
    //     setLocation(loc.data.region);
    //   } catch {
    //     setLocation('Unknown');
    //   }
    // };
const fetchLocation = async () => {
  try {
    const res = await fetch('http://ip-api.com/json');
    
    setLocation(res.data.regionName);  // or res.data.city, etc.
  } catch {
    setLocation('Unknown');
  }
};
    fetchLocation();
    fetchMeta();
  }, []);
//   fetch("http://ip-api.com/json")
//   .then(res => res.json())
//   .then(data => console.log(data.city, data.regionName, data.country));


  const detectSeason = (validSeasons) => {
    const month = new Date().getMonth() + 1;
    const guess = month >= 6 && month <= 9 ? 'Kharif'
                : month >= 10 && month <= 11 ? 'Rabi'
                : [12,1,2].includes(month) ? 'Winter'
                : 'Summer';
    return validSeasons.includes(guess) ? guess : validSeasons[0];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: name === "cropYear" || name === "area" || name === "rainfall" || name === "fertilizer" || name === "pesticide" ? +value : value }));
  };

  const handleSubmit = async () => {
    try {
      const res = await axios.post('http://127.0.0.1:8000/predict', form);
      setResult(res.data);

      const hist = await axios.get(`http://127.0.0.1:8000/history?state=${form.state}&crop=${res.data.best_crop}`);
      setHistory(hist.data);
    } catch (err) {
      console.error(err);
      alert('Prediction failed');
    }
  };

  return (
    <div className="container">
      <aside className="sidebar">
        <h3>Input Data</h3>
        <div className="field">
          <label>State</label>
          <select name="state" value={form.state} onChange={handleChange}>
            {states.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Season</label>
          <select name="season" value={form.season} onChange={handleChange}>
            {seasons.map((s, idx) => <option key={idx} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="field">
          <label>Crop Year</label>
          <input type="number" name="cropYear" value={form.cropYear} onChange={handleChange} min={2000} max={2025} />
        </div>

        <div className="field">
          <label>Area (hectares)</label>
          <input type="number" name="area" value={form.area} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Fertilizer (kg/ha)</label>
          <input type="number" name="fertilizer" value={form.fertilizer} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Pesticide (kg/ha)</label>
          <input type="number" name="pesticide" value={form.pesticide} onChange={handleChange} />
        </div>

        <div className="field">
          <label>Rainfall (mm)</label>
          <input type="number" name="rainfall" value={form.rainfall} onChange={handleChange} />
        </div>

        <button onClick={handleSubmit}>Predict</button>
      </aside>

      <main className="main">
        {result && (
          <>
            <div className="result-box">
              <h3>Recommended Crop</h3>
              <h1>{result.best_crop}</h1>
            </div>

            <div className="result-box">
              <h3>Predicted Yield</h3>
              <h1>{result.predicted_yield.toFixed(2)} tons/ha</h1>
            </div>

            <div className="result-box">
              <h3>Predicted Production</h3>
              <h1>{result.predicted_production.toFixed(2)} tons</h1>
            </div>

            {history.length > 0 ? (
              <div className="chart-container">
                <h3>Historical Yield</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={history}>
                    <XAxis dataKey="Crop_Year" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="Yield" fill="#4facfe" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p>No historical data available.</p>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
