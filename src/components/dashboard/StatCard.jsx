import React from "react";
import Card from "../shared/Card";

export default function StatCard({ title, subtitle, value, tone = "cyan" }) {
  return (
    <Card title={title} subtitle={subtitle} className={`ea-stat-card tone-${tone}`}>
      <div className="ea-stat-value">{value}</div>
    </Card>
  );
}