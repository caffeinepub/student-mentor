import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import type { CurricularActivity, ExtraCurricularActivity } from '../backend';

interface ReportChartsProps {
  curricularActivities: CurricularActivity[];
  extraCurricularActivities: ExtraCurricularActivity[];
}

export default function ReportCharts({ curricularActivities, extraCurricularActivities }: ReportChartsProps) {
  const performanceData = curricularActivities
    .sort((a, b) => Number(a.date - b.date))
    .slice(-10)
    .map((activity) => ({
      name: activity.name.length > 15 ? activity.name.substring(0, 15) + '...' : activity.name,
      score: Number(activity.performanceMetrics.score),
    }));

  const categoryCount: Record<string, number> = {};
  extraCurricularActivities.forEach((activity) => {
    categoryCount[activity.category] = (categoryCount[activity.category] || 0) + 1;
  });

  const categoryData = Object.entries(categoryCount).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = [
    'oklch(0.55 0.15 35)',
    'oklch(0.65 0.12 140)',
    'oklch(0.60 0.14 100)',
    'oklch(0.70 0.10 180)',
    'oklch(0.50 0.18 50)',
  ];

  return (
    <div className="space-y-8">
      {performanceData.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Academic Performance Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Bar dataKey="score" fill="oklch(0.55 0.15 35)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {categoryData.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Extra-Curricular Activity Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="oklch(0.55 0.15 35)"
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
