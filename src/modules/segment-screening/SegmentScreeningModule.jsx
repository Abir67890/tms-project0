"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";
import TmsDiagnosticModule from "../tms-diagnosis/TmsDiagnosticModule";

export default function SegmentScreeningModule(props) {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return <TmsDiagnosticModule {...props} />;
}

