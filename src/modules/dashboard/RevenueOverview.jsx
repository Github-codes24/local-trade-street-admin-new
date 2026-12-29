import React from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";


const RevenueOverview = ({ data: apiData }) => {
  const months = apiData?.months?.length > 0 ? apiData.months : [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];
  const thisYearData = Array.isArray(apiData?.thisYearData) ? apiData.thisYearData : [];
  const lastYearData = Array.isArray(apiData?.lastYearData) ? apiData.lastYearData : [];
  const hasRevenueData = thisYearData.length > 0 || lastYearData.length > 0;

  const allValues = [...thisYearData, ...lastYearData];
  const maxVal = allValues.length > 0 ? Math.max(...allValues, 1000) : 10000;
  const maxLimit = Math.max(10000, Math.ceil(maxVal / 10000) * 10000);
  const stepSize = maxLimit / 4;

  const data = {
    labels: months,
    datasets: [
      {
        label: apiData?.currentYear ? `This Year (${apiData.currentYear})` : "This Year",
        data: thisYearData,
        borderColor: "#FF5B00",
        backgroundColor: "rgba(155, 152, 149, 0.08)",
        fill: true, 
        tension: 0.5,          
        borderWidth: 2,
        pointRadius: 0,          
        pointHoverRadius: 4,     
        pointHoverBackgroundColor: "#FF5B00",
        pointHoverBorderWidth: 0,
        borderCapStyle: "round", 
        borderJoinStyle: "round"
      },
      {
        label: apiData?.previousYear ? `Last Year (${apiData.previousYear})` : "Last Year",
        data: lastYearData,
        borderColor: "#1E3A8A",
        backgroundColor: "transparent",
        tension: 0.5,
        borderWidth: 1.6,
        borderDash: [1, 4],      
        pointRadius: 0,
        pointHoverRadius: 4,
        pointHoverBackgroundColor: "#1E3A8A",
        pointHoverBorderWidth: 0,
        borderCapStyle: "round",
        borderJoinStyle: "round"
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      datalabels: {
        display: false,   
      },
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
        min: 0,
        max: maxLimit,
        ticks: {
          stepSize: stepSize,
          callback: function(value) {
            return "₹" + value / 1000 + "K";
          },
          color: "#6B7280",
          font: { size: 13 },
        },
        grid: {
          color: "#E5E7EB",
        },
      },
    },
  };

  return (
    <div className="w-2/3 bg-[#FFFFFF] rounded-[8px] p-5 shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
      {/* Header */}
      <div className="flex items-center gap-4 mb-5">
        <h2 className="text-[18px] font-semibold text-[#000000]">
          Revenue Overview
        </h2>

        <span className="text-gray-400">|</span>

        <div className="flex items-center gap-4 text-[14px]">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-green-600 rounded-full"></span>
            <span>{apiData?.currentYear ? `Year ${apiData.currentYear}` : "This year"}</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
            <span>{apiData?.previousYear ? `Year ${apiData.previousYear}` : "Last year"}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      {hasRevenueData ? (
        <div className="h-[365px]">
          <Line data={data} options={options} />
        </div>
      ) : (
        <div className="flex h-[365px] items-center justify-center text-gray-400">
          No revenue data found
        </div>
      )}
    </div>
  );
};

export default RevenueOverview;