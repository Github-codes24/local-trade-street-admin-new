import React from "react";
import { Bar } from "react-chartjs-2";
import "chart.js/auto";

const COLORS = ["#FF8A2A", "#5B6CFF", "#C026D3", "#FFC300", "#10B981"];

const TopLocations = ({ data: apiData = [] }) => {
  const labels = apiData.map((item) => item.city ? item.city.charAt(0).toUpperCase() + item.city.slice(1) : "—");
  const counts = apiData.map((item) => item.count || 0);
  const backgroundColors = apiData.map((_, idx) => COLORS[idx % COLORS.length]);

  const maxVal = counts.length > 0 ? Math.max(...counts, 10) : 25;
  const maxLimit = Math.ceil(maxVal / 10) * 10;
  const stepSize = maxLimit / 5;

  const data = {
    labels: labels,
    datasets: [
      {
        data: counts,
        backgroundColor: backgroundColors,
        borderRadius: 20,   // rounded bars like Figma
        barThickness: 34,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: "#6B7280",
          font: { size: 13 },
        },
      },
      y: {
        beginAtZero: true,
        max: maxLimit,
        ticks: {
          stepSize: stepSize,
          color: "#9CA3AF",
          font: { size: 12 },
        },
        grid: {
          color: "#E5E7EB",
          drawBorder: false,
        },
      },
    },
  };

  return (
    <div className="w-1/3 bg-white rounded-lg p-5 shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
      <h2 className="text-[16px] font-semibold text-[#1F2937] mb-4">
        Top Locations
      </h2>

      {apiData.length === 0 ? (
        <div className="flex items-center justify-center h-[250px] text-gray-400">
          No location data found
        </div>
      ) : (
        <div className="h-[250px]">
          <Bar data={data} options={options} />
        </div>
      )}
    </div>
  );
};

export default TopLocations;