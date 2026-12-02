"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useState } from "react";

const VIDEOS = [
  { src: "/questionnaire-media/videos/tms-video-01.mp4", title: "Video TMS 01", note: "Support video decoratif et pedagogique." },
  { src: "/questionnaire-media/videos/tms-video-02.mp4", title: "Video TMS 02", note: "Illustration hors rapport imprimable." },
  { src: "/questionnaire-media/videos/tms-video-03.mp4", title: "Video TMS 03", note: "Support visuel non utilise pour le scoring." },
];

export default function VideoEvidenceOutsideReportSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [active, setActive] = useState(VIDEOS[0]);

  return (
    <section className="veo-shell">
      <div className="veo-head">
        <div>
          <p>VIDEOS ILLUSTRATIVES · HORS RAPPORT</p>
          <h1>Lecteur video TMS · support decoratif</h1>
          <span>
            Ces videos sont affichees hors des pages A4. Elles servent uniquement de support
            visuel et pedagogique. Elles ne calculent aucun score et ne valident pas le diagnostic.
          </span>

          <div className="veo-warning">
            Important : le diagnostic fiable doit provenir du questionnaire, des mesures,
            de l observation codee ou d une analyse video reelle. Ces videos sont decoratives.
          </div>
        </div>
      </div>

      <div className="veo-layout">
        <video key={active.src} className="veo-player" src={active.src} controls preload="metadata" />

        <div className="veo-list">
          {VIDEOS.map((video) => (
            <button
              key={video.src}
              type="button"
              className={active.src === video.src ? "active" : ""}
              onClick={() => setActive(video)}
            >
              <b>{video.title}</b>
              <span>{video.note}</span>
              <code>{video.src}</code>
            </button>
          ))}
        </div>
      </div>

      <style suppressHydrationWarning>{`
        .veo-shell{max-width:1220px;margin:24px auto 18px;padding:0 18px}
        .veo-head{border-radius:30px;padding:24px;background:linear-gradient(135deg,#020617,#111827 60%,#334155);color:white;box-shadow:0 24px 70px rgba(15,23,42,.28);margin-bottom:14px}
        .veo-head p{margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:900;color:#b7ff39}
        .veo-head h1{margin:0;font-size:32px;line-height:1.1}
        .veo-head span{display:block;max-width:850px;margin-top:10px;color:#cbd5e1;line-height:1.55;font-size:14px}
        .veo-warning{margin-top:12px;border:1px solid rgba(245,158,11,.65);background:rgba(245,158,11,.12);color:#fde68a;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:900;line-height:1.45}
        .veo-layout{display:grid;grid-template-columns:1.6fr .8fr;gap:14px;align-items:start}
        .veo-player{width:100%;max-height:560px;border-radius:26px;background:#020617;box-shadow:0 18px 45px rgba(15,23,42,.20)}
        .veo-list{display:grid;gap:10px}
        .veo-list button{text-align:left;border:1px solid #d1d5db;border-radius:20px;padding:14px;background:white;cursor:pointer;box-shadow:0 12px 28px rgba(15,23,42,.08)}
        .veo-list button.active{outline:4px solid #b7ff39;background:#f8fafc}
        .veo-list b{display:block;color:#111827;margin-bottom:6px}
        .veo-list span{display:block;color:#64748b;font-size:12px;font-weight:800;line-height:1.35}
        .veo-list code{display:block;margin-top:8px;font-size:10px;color:#475569;word-break:break-all}
        @media print{.veo-shell{display:none}}
        @media(max-width:900px){.veo-layout{grid-template-columns:1fr}}
      `}</style>
    </section>
  );
}


