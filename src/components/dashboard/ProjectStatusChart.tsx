'use client';

import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { useProjects } from '@/lib/hooks/useProjects';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  NOT_STARTED: { label: 'Not Started', color: '#94a3b8' },
  IN_PROGRESS: { label: 'In Progress', color: '#3b82f6' },
  ON_HOLD: { label: 'On Hold', color: '#f59e0b' },
  COMPLETED: { label: 'Completed', color: '#22c55e' },
  CANCELLED: { label: 'Cancelled', color: '#ef4444' },
};

interface CustomLabelProps {
  cx: number;
  cy: number;
  total: number;
}

function CenterLabel({ cx, cy, total }: CustomLabelProps) {
  return (
    <g>
      <text
        x={cx}
        y={cy - 8}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-gray-900 text-3xl font-bold"
        style={{ fontSize: '28px', fontWeight: 700 }}
      >
        {total}
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-gray-500 text-xs"
        style={{ fontSize: '12px' }}
      >
        Projects
      </text>
    </g>
  );
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0];
  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 shadow-lg">
      <p className="text-sm font-medium text-gray-900">{data.name}</p>
      <p className="text-sm text-gray-600">
        {data.value} project{data.value !== 1 ? 's' : ''}
      </p>
    </div>
  );
}

function CustomLegend({ payload }: any) {
  if (!payload) return null;
  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-2">
      {payload.map((entry: any, idx: number) => (
        <div key={idx} className="flex items-center gap-1.5">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-gray-600">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function ProjectStatusChart() {
  const { data: projects, isLoading } = useProjects();

  const chartData = useMemo(() => {
    const list = Array.isArray(projects) ? projects : [];
    const counts: Record<string, number> = {};

    for (const p of list) {
      counts[p.status] = (counts[p.status] || 0) + 1;
    }

    return Object.entries(STATUS_CONFIG)
      .map(([key, config]) => ({
        name: config.label,
        value: counts[key] || 0,
        color: config.color,
      }))
      .filter((d) => d.value > 0);
  }, [projects]);

  const total = chartData.reduce((s, d) => s + d.value, 0);

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>Project Status Distribution</CardTitle>
        </CardHeader>
        <CardContent className="flex h-64 items-center justify-center">
          <LoadingSpinner />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Project Status Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
              {/* Center label rendered via custom SVG */}
              <text
                x="50%"
                y="40%"
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fontSize: '28px', fontWeight: 700, fill: '#111827' }}
              >
                {total}
              </text>
              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fontSize: '12px', fill: '#6b7280' }}
              >
                Projects
              </text>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
