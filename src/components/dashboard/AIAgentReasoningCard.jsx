import React from "react";
import Card from "../shared/Card";

export default function AIAgentReasoningCard() {
  return (
    <Card title="AI Agent Reasoning" subtitle="Decision narrative and actions">
      <div className="ea-ai-note">
        The observed sewing workstation shows combined trunk flexion, shoulder elevation
        and repetitive wrist deviation. The strongest contributors are cycle repetition,
        non-neutral upper-limb posture and end-of-shift fatigue drift. Priority actions:
        raise table height, reduce reach distance, redesign fabric handling sequence and
        schedule targeted micro-pauses.
      </div>

      <div className="ea-action-list">
        <div>✓ Raise workstation by +12 cm</div>
        <div>✓ Reduce reach span</div>
        <div>✓ Add operator rotation</div>
        <div>✓ Validate after 3 weeks</div>
      </div>
    </Card>
  );
}