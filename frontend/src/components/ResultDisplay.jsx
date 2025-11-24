import React from 'react';

const ResultDisplay = ({ result }) => (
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
  </>
);

export default ResultDisplay;
