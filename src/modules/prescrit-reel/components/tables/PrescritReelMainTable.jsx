"use client";
import { useTMSVideo } from "../../../../store/TMSVideoContext";

import React from "react";

export default function PrescritReelMainTable({
  rows = [],
  filters,
  onSort,
  onFilter,
  onExport,
  density = "comfortable",
  viewMode = "scientific",
}) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <div>
      PrescritReelMainTable
      <pre>{JSON.stringify({ rows, filters, density, viewMode }, null, 2)}</pre>
    </div>
  );
}
