import React from 'react';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

const StatsCard = ({ title, value, icon: Icon, change, trend, color }) => {
  const colors = {
    blue: "from-blue-500 to-cyan-400 bg-blue-50 text-blue-600",
    green: "from-emerald-500 to-teal-400 bg-emerald-50 text-emerald-600",
    purple: "from-indigo-500 to-purple-400 bg-purple-50 text-purple-600",
    yellow: "from-amber-400 to-orange-400 bg-amber-50 text-amber-600",
    red: "from-rose-500 to-red-400 bg-rose-50 text-rose-600",
  };

  const gradientColor = colors[color] || colors.blue;
  const bgColor = gradientColor.split(' ')[1];
  const textColor = gradientColor.split(' ')[2];

  return (
    <div className="group bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-500">
      <div className="flex items-start justify-between mb-6">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${gradientColor.split(' ')[0]} flex items-center justify-center text-white shadow-sm rotate-3 group-hover:rotate-0 transition-transform duration-500`}>
          <Icon size={20} />
        </div>
        {change && (
          <div className={`px-3 py-1 rounded-xl text-[10px] font-black flex items-center gap-1 ${trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
            {trend === 'up' ? <FiTrendingUp size={12} /> : <FiTrendingDown size={12} />}
            {change}
          </div>
        )}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{value}</h3>
      </div>

      {/* Decorative background element */}
      <div className={`absolute -bottom-6 -right-6 w-24 h-24 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none ${bgColor}`} />
    </div>
  );
};

export default StatsCard;