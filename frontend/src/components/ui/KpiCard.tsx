import React from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  helper?: string;
}

export function KpiCard({ label, value, icon, helper }: KpiCardProps) {
  return (
    <div className="card kpi-card">
      <div className="kpi-label">
        {icon}
        <span>{label}</span>
      </div>
      <div className="kpi-value">{value}</div>
      {helper && <div className="field-helper-text">{helper}</div>}
    </div>
  );
}
