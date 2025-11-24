import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const HistoricalChart = ({ history }) => (
  history.length > 0 ? (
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
  )
);

export default HistoricalChart;
