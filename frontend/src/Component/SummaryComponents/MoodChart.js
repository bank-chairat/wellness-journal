import React from 'react';
import { Chart as ChartJS, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Scatter } from 'react-chartjs-2';

ChartJS.register(PointElement, LineElement, CategoryScale, LinearScale, Tooltip, Legend);

const MoodChart = ({ user }) => {
  const moodData = [
    { x: 1, y: 6 }, { x: 2, y: 7 }, { x: 3, y: 5 }, { x: 4, y: 8 },
    { x: 5, y: 7 }, { x: 6, y: 9 }, { x: 7, y: 6 }, { x: 8, y: 8 },
    { x: 9, y: 5 }, { x: 10, y: 6 }, { x: 11, y: 7 }, { x: 12, y: 9 },
    { x: 13, y: 5 }, { x: 14, y: 8 }, { x: 15, y: 6 }, { x: 16, y: 7 },
    { x: 17, y: 6 }, { x: 18, y: 8 }, { x: 19, y: 7 }, { x: 20, y: 5 },
    { x: 21, y: 8 }, { x: 22, y: 9 }, { x: 23, y: 6 }, { x: 24, y: 7 },
    { x: 25, y: 9 }, { x: 26, y: 5 }, { x: 27, y: 8 }, { x: 28, y: 7 },
    { x: 29, y: 6 }, { x: 30, y: 8 },
  ];

  const calculateAverageMood = (data) => {
    const total = data.reduce((acc, point) => acc + point.y, 0);
    return total / data.length;
  };
  const averageMood = calculateAverageMood(moodData);

  const movingAverage = (data, windowSize = 3) => {
    const result = [];
    for (let i = 0; i < data.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2));
      const end = Math.min(data.length, i + Math.ceil(windowSize / 2));
      const avg = data.slice(start, end).reduce((a, b) => a + b, 0) / (end - start);
      result.push(avg);
    }
    return result;
  };

  const smoothData = movingAverage(moodData.map(point => point.y)).map((y, i) => ({
    x: i + 1,
    y,
  }));

  const data = {
    datasets: [
      {
        data: moodData,
        pointBackgroundColor: moodData.map((point) => {
          if (point.y <= 3) return '#FFDDC1'; // Sad
          if (point.y <= 5) return '#FFEB99'; // Neutral
          if (point.y <= 7) return '#A3E9A1'; // Happy
          return '#A2DFF7'; // Very Happy
        }),
        pointStyle: 'triangle',
        pointBorderWidth: 0,
        pointRadius: 5,
        pointHoverRadius: 10,
        showLine: true,
        borderColor: '#ededed',
        borderWidth: 1,
      },
      {
        label: 'Smoothed Trend',
        data: smoothData,
        borderColor: '#000000',
        fill: false,
        pointRadius: 0,
        showLine: true,
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 1,
        max: 10,
        ticks: { display: false },
        grid: { display: false },
      },
      x: {
        grid: { display: false },
        ticks: {
          callback: function (value) {
            return [5, 10, 15, 20, 25].includes(value) ? `Day ${value}` : '';
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div style={{ backgroundColor: '#fff',  position: 'relative' }}>
      <p style={{ marginBottom: 0, fontSize: 12, position: 'absolute', marginLeft: 10, marginTop: 5 }}>
        Average Mood Score: {averageMood.toFixed(2)}
      </p>
      <div style={{ width: '95%', height: 232 }}><Scatter data={data} options={options} /></div>
    </div>
  );
};

export default MoodChart;
