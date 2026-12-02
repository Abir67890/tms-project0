import React from "react";
import Card from "../shared/Card";

const stations = [
  { name: "Coupe", level: "high" },
  { name: "Repassage", level: "medium" },
  { name: "Assemblage", level: "high" },
  { name: "Finition", level: "low" },
  { name: "Contrôle", level: "medium" },
  { name: "Emballage", level: "low" },
];

export default function FactoryRiskMapCard() {
  return (
    <Card title="Factory Risk Map" subtitle="Station-level exposure overview">
      <div className="ea-factory-grid">
        {stations.map((station) => (
          <div key={station.name} className={`ea-factory-cell ${station.level}`}>
            {station.name}
          </div>
        ))}
      </div>
    </Card>
  );
}