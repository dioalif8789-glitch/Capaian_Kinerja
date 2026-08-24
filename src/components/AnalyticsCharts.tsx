import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BIDANG_LIST } from '../data/initialData';
import { formatRupiah, formatPercent } from '../utils/formatters';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Activity } from 'lucide-react';

export const AnalyticsCharts: React.FC = () => {
  const { bidangStatsList, totalPaguRevisi, totalRealisasiAnggaran } = useApp();
  const [chartView, setChartView] = useState<'comparison' | 'percentage' | 'pie'>('comparison');

  const comparisonData = bidangStatsList.map((item) => {
    const meta = BIDANG_LIST.find((b) => b.name === item.bidang);
    return {
      name: meta?.code || item.bidang,
      fullName: item.bidang,
      pagu: Math.round(item.totalPaguRevisi / 1000000), // in Juta Rupiah
      realisasi: Math.round(item.totalRealisasi / 1000000),
      sisa: Math.round(item.totalSisa / 1000000),
      color: meta?.darkColor || '#047857',
    };
  });

  const percentageData = bidangStatsList.map((item) => {
    const meta = BIDANG_LIST.find((b) => b.name === item.bidang);
    return {
      name: meta?.code || item.bidang,
      fullName: item.bidang,
      serapanKeuangan: Number(item.persentaseRealisasi.toFixed(1)),
      capaianFisik: Number(item.rataRataCapaianOutput.toFixed(1)),
    };
  });

  const pieData = bidangStatsList.map((item) => {
    const meta = BIDANG_LIST.find((b) => b.name === item.bidang);
    return {
      name: item.bidang,
      code: meta?.code || item.bidang,
      value: item.totalPaguRevisi,
      color: meta?.darkColor || '#047857',
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1 border border-slate-700">
          <p className="font-bold text-amber-400">{data.fullName || data.name}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} className="flex justify-between gap-4">
              <span style={{ color: entry.color }}>{entry.name}:</span>
              <span className="font-mono font-semibold">
                {entry.name.includes('%') || chartView === 'percentage'
                  ? `${entry.value}%`
                  : `Rp ${entry.value.toLocaleString('id-ID')} Juta`}
              </span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-slate-700" />
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Visualisasi Analitik Capaian Anggaran &amp; Kinerja
            </h3>
            <p className="text-[11px] text-slate-500">
              Perbandingan Realisasi 6 Bidang Satuan Kerja Kejari Tarakan
            </p>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded text-xs font-semibold">
          <button
            onClick={() => setChartView('comparison')}
            className={`px-3 py-1 rounded transition cursor-pointer ${
              chartView === 'comparison'
                ? 'bg-slate-900 text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Pagu vs Realisasi (Juta Rp)
          </button>

          <button
            onClick={() => setChartView('percentage')}
            className={`px-3 py-1 rounded transition cursor-pointer ${
              chartView === 'percentage'
                ? 'bg-slate-900 text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Keuangan vs Fisik (%)
          </button>

          <button
            onClick={() => setChartView('pie')}
            className={`px-3 py-1 rounded transition cursor-pointer ${
              chartView === 'pie'
                ? 'bg-slate-900 text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Porsi Anggaran DIPA
          </button>
        </div>
      </div>

      {/* Chart Canvas Container */}
      <div className="w-full h-72">
        {chartView === 'comparison' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis
                tick={{ fontSize: 10, fill: '#64748b' }}
                tickFormatter={(val) => `Rp ${val}M`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="pagu" name="Pagu Revisi (Juta Rp)" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="realisasi" name="Realisasi (Juta Rp)" fill="#047857" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartView === 'percentage' && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={percentageData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 10, fill: '#64748b' }}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="serapanKeuangan" name="% Serapan Keuangan" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="capaianFisik" name="% Capaian Fisik Output" fill="#059669" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}

        {chartView === 'pie' && (
          <div className="flex flex-col md:flex-row items-center justify-around h-full">
            <div className="w-full md:w-1/2 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [formatRupiah(val), 'Total Pagu Revisi']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="w-full md:w-1/2 grid grid-cols-2 gap-2 text-xs">
              {pieData.map((p) => {
                const pct = totalPaguRevisi > 0 ? (p.value / totalPaguRevisi) * 100 : 0;
                return (
                  <div key={p.name} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: p.color }}
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{p.code}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {formatRupiah(p.value)} ({pct.toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
