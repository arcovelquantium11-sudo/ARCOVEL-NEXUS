import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter, ZAxis } from 'recharts';
import { DocumentData, Entity, Claim } from '../types';

interface DashboardProps {
  documents: DocumentData[];
}

export const Dashboard: React.FC<DashboardProps> = ({ documents }) => {
  // Aggregate data
  const allEntities = documents.flatMap(d => d.entities);
  const allClaims = documents.flatMap(d => d.claims);
  const allConflicts = documents.flatMap(d => d.conflicts);

  // Prepare Chart Data: Entity Distribution
  const entityTypes = ['CONSTANT', 'VARIABLE', 'MATERIAL', 'DEVICE'];
  const entityData = entityTypes.map(type => ({
    name: type,
    count: allEntities.filter(e => e.type === type).length
  }));

  // Prepare Chart Data: Claim Confidence
  const claimData = allClaims.map((c, i) => ({
    x: i, // Index as simplified X
    y: c.confidence * 100,
    type: c.type,
    statement: c.statement.substring(0, 30) + '...'
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 p-2 border border-slate-600 rounded shadow text-xs text-white">
          <p>{payload[0].payload.statement}</p>
          <p>Confidence: {payload[0].value}%</p>
          <p>Type: {payload[0].payload.type}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Total Documents" value={documents.length} icon="fa-file-lines" color="text-blue-400" />
        <StatCard title="Extracted Entities" value={allEntities.length} icon="fa-atom" color="text-purple-400" />
        <StatCard title="Scientific Claims" value={allClaims.length} icon="fa-check-circle" color="text-green-400" />
        <StatCard title="Conflicts Detected" value={allConflicts.length} icon="fa-triangle-exclamation" color="text-red-400" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Entity Distribution Chart */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-slate-200">Entity Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={entityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }} 
                    itemStyle={{ color: '#f1f5f9' }}
                    cursor={{fill: '#334155', opacity: 0.4}}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Claim Confidence Map */}
        <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-slate-200">Claim Confidence Heatmap</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" dataKey="x" name="ID" hide />
                <YAxis type="number" dataKey="y" name="Confidence" unit="%" stroke="#94a3b8" domain={[0, 100]} />
                <ZAxis type="category" dataKey="type" name="Type" />
                <Tooltip content={<CustomTooltip />} />
                <Scatter name="Claims" data={claimData} fill="#10b981" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Conflicts / Insights Table */}
      {allConflicts.length > 0 && (
        <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-slate-700 bg-red-900/20">
            <h3 className="text-lg font-semibold text-red-200">
                <i className="fas fa-exclamation-circle mr-2"></i>
                Detected Conflicts & Anomalies
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/50 text-slate-400 uppercase font-medium">
                <tr>
                  <th className="px-6 py-3">Parameter</th>
                  <th className="px-6 py-3">Issue Description</th>
                  <th className="px-6 py-3">Sources</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {allConflicts.map((c, idx) => (
                  <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{c.parameter}</td>
                    <td className="px-6 py-4">{c.description}</td>
                    <td className="px-6 py-4 text-xs text-slate-500">{c.sourceIds.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Simple Knowledge Graph Visualization (Simulated with SVG) */}
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700">
        <h3 className="text-lg font-semibold mb-4 text-slate-200">Knowledge Graph Topology</h3>
        <div className="h-64 w-full flex items-center justify-center bg-slate-900 rounded border border-slate-700 relative overflow-hidden">
             {/* Abstract visual representation of a graph */}
             <svg width="100%" height="100%" viewBox="0 0 400 200">
                <defs>
                    <marker id="arrow" markerWidth="10" markerHeight="10" refX="20" refY="3" orient="auto" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
                    </marker>
                </defs>
                {/* Randomly generated nodes/links for visual effect based on data count */}
                {Array.from({ length: Math.min(allEntities.length, 15) }).map((_, i) => {
                    const x = 50 + Math.random() * 300;
                    const y = 20 + Math.random() * 160;
                    return (
                        <g key={i}>
                            {i > 0 && (
                                <line 
                                    x1={50 + Math.random() * 300} 
                                    y1={20 + Math.random() * 160} 
                                    x2={x} 
                                    y2={y} 
                                    stroke="#334155" 
                                    strokeWidth="1" 
                                />
                            )}
                            <circle cx={x} cy={y} r="6" fill={i % 2 === 0 ? "#8b5cf6" : "#10b981"} />
                        </g>
                    )
                })}
                <text x="50%" y="50%" textAnchor="middle" fill="#64748b" className="text-xs pointer-events-none opacity-50">
                    {allEntities.length} Nodes / {allClaims.length} Edges
                </text>
             </svg>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-slate-400 text-sm uppercase tracking-wider font-semibold">{title}</p>
      <p className="text-2xl font-bold text-white mt-1">{value}</p>
    </div>
    <div className={`text-3xl ${color} opacity-80`}>
      <i className={`fas ${icon}`}></i>
    </div>
  </div>
);
