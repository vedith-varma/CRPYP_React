import React from 'react';

const InputForm = ({ form, states, seasons, handleChange, handleSubmit }) => (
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
);

export default InputForm;
