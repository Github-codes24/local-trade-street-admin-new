import React from "react";

const COLORS = ["#ef4444", "#14b8a6", "#eab308", "#06b6d4", "#6366f1"];
const radius = 85;
const strokeWidth = 15;

const polarToCartesian = (cx, cy, r, angle) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const BusinessCategories = ({ data: apiData = [] }) => {
  const segments = apiData.slice(0, 5).map((item, index) => ({
    value: item.percentage || 0,
    color: COLORS[index % COLORS.length],
    label: item.name,
    count: item.count || 0,
  }));

  const startAngle = -228;      // start slightly left
  const totalArc = 280;         // only cover the top curve
  const gap = 15;
  const numSegments = segments.length || 1;
  const arcSize = (totalArc - gap * (numSegments - 1)) / numSegments;

  const totalPercentage = segments.reduce((sum, s) => sum + s.value, 0) || 0;

  return (
    <div className="bg-white rounded-lg shadow-[0_4px_4px_rgba(0,0,0,0.25)] p-6 w-1/3 h-[450px]">
      <h2 className="text-lg font-semibold mb-6">
        Top 5 Categories
      </h2>

      {segments.length === 0 ? (
        <div className="flex items-center justify-center h-[280px] text-gray-400">
          No categories data found
        </div>
      ) : (
        <>
          <div className="flex justify-center relative">
            <svg width="260" height="210">
              {segments.map((seg, i) => {
                const a1 = startAngle + i * (arcSize + gap);
                const a2 = a1 + arcSize;
                const mid = a1 + arcSize / 2;

                const start = polarToCartesian(130, 120, radius, a1);
                const end = polarToCartesian(130, 120, radius, a2);

                const bubble = polarToCartesian(130, 120, radius + 20, mid);

                return (
                  <g key={i}>
                    <path
                      d={`M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`}
                      stroke={seg.color}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      fill="none"
                    />

                    <circle
                      cx={bubble.x}
                      cy={bubble.y}
                      r="15"
                      fill="#e5e7eb"
                    />

                    <text
                      x={bubble.x}
                      y={bubble.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fill="#444"
                    >
                      {seg.value}%
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Center circle */}
            <div className="absolute top-[70px] bg-green-100 w-[90px] h-[90px] rounded-full flex items-center justify-center">
              <span className="text-green-600 text-xl font-semibold">
                {totalPercentage}%
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 space-y-2 text-sm max-h-[120px] overflow-y-auto pr-2">
            {segments.map((seg, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: seg.color }}
                  ></span>
                  <span className="truncate max-w-[150px]">{seg.label}</span>
                </div>
                <span className="text-gray-400">({seg.count} service providers)</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default BusinessCategories;