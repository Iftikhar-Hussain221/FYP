import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const RevenueChart = ({ data = [] }) => {
  const defaultData = [
    { month: 'Jan', revenue: 45000, bookings: 120 },
    { month: 'Feb', revenue: 52000, bookings: 135 },
    { month: 'Mar', revenue: 48000, bookings: 128 },
    { month: 'Apr', revenue: 61000, bookings: 150 },
    { month: 'May', revenue: 58000, bookings: 142 },
    { month: 'Jun', revenue: 67000, bookings: 168 },
    { month: 'Jul', revenue: 72000, bookings: 180 },
    { month: 'Aug', revenue: 78000, bookings: 195 },
    { month: 'Sep', revenue: 69000, bookings: 172 },
    { month: 'Oct', revenue: 75000, bookings: 188 },
    { month: 'Nov', revenue: 82000, bookings: 205 },
    { month: 'Dec', revenue: 89000, bookings: 222 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{
            top: 20,
            right: 0,
            left: -20,
            bottom: 0,
          }}
        >
          <CartesianGrid strokeDasharray="0" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="month"
            stroke="#94a3b8"
            fontSize={10}
            fontWeight={900}
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis
            yAxisId="left"
            stroke="#94a3b8"
            fontSize={10}
            fontWeight={900}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `K${value / 1000}`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#94a3b8"
            fontSize={10}
            fontWeight={900}
            tickLine={false}
            axisLine={false}
            hide={true}
          />
          <Tooltip
            cursor={{ stroke: '#10b981', strokeWidth: 1, strokeDasharray: '4 4' }}
            contentStyle={{
              backgroundColor: '#0f172a',
              border: 'none',
              borderRadius: '16px',
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
              padding: '12px 16px',
            }}
            itemStyle={{
              fontSize: '10px',
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }}
            labelStyle={{
              color: '#94a3b8',
              fontSize: '10px',
              fontWeight: '900',
              marginBottom: '4px',
              textTransform: 'uppercase'
            }}
            formatter={(value, name) => {
              if (name === 'revenue') return [`${value.toLocaleString()}`, 'Investment'];
              return [value, 'Volume'];
            }}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="revenue"
            stroke="#10b981"
            strokeWidth={4}
            dot={false}
            activeDot={{ r: 8, stroke: 'white', strokeWidth: 4, shadow: '0 0 20px #10b981' }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="bookings"
            stroke="#334155"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            opacity={0.3}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RevenueChart;