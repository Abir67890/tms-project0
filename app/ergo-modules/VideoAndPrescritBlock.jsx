"use client";
import React from "react";
import { LIGHT } from "./theme/ergonomics";
import { Card, EmptyHint } from "./ui/core";

export function VideoAndPrescritBlock({ op }) {
  return <Card P={LIGHT} title="Vidéo + Prescrit / Réel" subtitle="Bloc stabilisé après refactor"><EmptyHint P={LIGHT} text={`Poste: ${op?.role || "SBM textile"}. Connecter ici ton analyse vidéo IA.`} /></Card>;
}


