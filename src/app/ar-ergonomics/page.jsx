import ARWebGLSafeFallback from "../../src/components/ARWebGLSafeFallback";
"use client";
// Quarantined by ErgoAI: AR/WebGL import disabled because it was crashing WebGL context. Original: import WebARPostureCoach from "../../modules/ar-ergonomics/WebARPostureCoach";
export default function ARErgonomicsPage() {
  return <ARWebGLSafeFallback title="AR Ergonomics multi-input" />;
}

