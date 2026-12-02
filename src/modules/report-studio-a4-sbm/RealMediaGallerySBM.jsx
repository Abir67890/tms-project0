"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React, { useState } from "react";

const PHOTOS = [
  { src: "/questionnaire-media/photos/human body (1).jpg", title: "Photo TMS 01", note: "Cartographie corporelle / zones douloureuses" },
  { src: "/questionnaire-media/photos/human body (2).jpg", title: "Photo TMS 02", note: "Segments exposés : cou, dos, épaules" },
  { src: "/questionnaire-media/photos/human body (3).jpg", title: "Photo TMS 03", note: "Analyse posture et surcharge" },
  { src: "/questionnaire-media/photos/human body (4).jpg", title: "Photo TMS 04", note: "Main, poignet, canal carpien" },
  { src: "/questionnaire-media/photos/human body (5).jpg", title: "Photo TMS 05", note: "Douleurs et zones de contrainte" },
  { src: "/questionnaire-media/photos/human body (6).jpg", title: "Photo TMS 06", note: "Risque biomécanique" },
  { src: "/questionnaire-media/photos/human body (7).jpg", title: "Photo TMS 07", note: "Synthèse visuelle TMS" },
];

const VIDEOS = [
  { src: "/questionnaire-media/videos/TMS1.mp4", title: "Vidéo TMS 01", note: "Observation gestes et posture" },
  { src: "/questionnaire-media/videos/TMS2.mp4", title: "Vidéo TMS 02", note: "Analyse cadence / répétitivité" },
  { src: "/questionnaire-media/videos/TMS3.mp4", title: "Vidéo TMS 03", note: "Preuve vidéo terrain" },
];

export default function RealMediaGallerySBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
const [selectedVideo, setSelectedVideo] = useState(VIDEOS[0].src);

  return (
    <section className="rmg-shell">
      <div className="rmg-hero">
        <p>MEDIA GALLERY ACTIVE</p>
        <h1>Photos et vidéos TMS intégrées au rapport</h1>
        <span>
          Source : <b>public/questionnaire-media</b>. Cette section est affichée directement avant le rapport.
        </span>
      </div>

      <div className="rmg-panel">
        <div className="rmg-title">
          <div>
            <p>PHOTOS RÉELLES</p>
            <h2>Cartographies corporelles et preuves visuelles</h2>
          </div>
          <b>{PHOTOS.length} photos</b>
        </div>

        <div className="rmg-photo-grid">
          {PHOTOS.map((photo) => (
            <figure key={photo.src} className="rmg-photo">
              <img src={photo.src} alt={photo.title} loading="lazy" />
              <figcaption>
                <strong>{photo.title}</strong>
                <span>{photo.note}</span>
                <code>{photo.src}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="rmg-panel">
        <div className="rmg-title">
          <div>
            <p>VIDÉOS TMS</p>
            <h2>Lecture vidéo pour observation ergonomique</h2>
          </div>
          <b>{VIDEOS.length} vidéos</b>
        </div>

        <div className="rmg-video-tabs">
          {VIDEOS.map((video) => (
            <button
              key={video.src}
              type="button"
              className={selectedVideo === video.src ? "active" : ""}
              onClick={() => setSelectedVideo(video.src)}
            >
              {video.title}
            </button>
          ))}
        </div>

        <video className="rmg-video" src={selectedVideo} controls preload="metadata" />

        <div className="rmg-video-grid">
          {VIDEOS.map((video) => (
            <button
              type="button"
              key={video.src}
              className={selectedVideo === video.src ? "active" : ""}
              onClick={() => setSelectedVideo(video.src)}
            >
              <strong>{video.title}</strong>
              <span>{video.note}</span>
              <code>{video.src}</code>
            </button>
          ))}
        </div>
      </div>

      <style suppressHydrationWarning>{`
        .rmg-shell{max-width:1220px;margin:24px auto;padding:0 18px 28px}
        .rmg-hero{border-radius:34px;padding:32px;background:linear-gradient(135deg,#020617,#111827 60%,#334155);color:white;box-shadow:0 30px 80px rgba(15,23,42,.35);margin-bottom:18px}
        .rmg-hero p,.rmg-title p{margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:900;color:#ef4444}
        .rmg-hero h1{margin:0;font-size:42px;line-height:1.05;letter-spacing:-.04em}
        .rmg-hero span{display:block;max-width:780px;margin-top:12px;color:#cbd5e1;line-height:1.6}
        .rmg-panel{border:1px solid #d1d5db;border-radius:28px;background:white;padding:22px;margin-bottom:18px;box-shadow:0 18px 45px rgba(15,23,42,.10)}
        .rmg-title{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;margin-bottom:16px}
        .rmg-title h2{margin:0;font-size:28px;color:#020617}
        .rmg-title b{background:#111827;color:white;border-radius:999px;padding:9px 13px;white-space:nowrap}
        .rmg-photo-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
        .rmg-photo{margin:0;border:1px solid #d1d5db;border-radius:24px;overflow:hidden;background:#f8fafc;box-shadow:0 12px 28px rgba(15,23,42,.08)}
        .rmg-photo img{width:100%;height:260px;object-fit:cover;display:block;background:#e5e7eb}
        .rmg-photo figcaption{display:grid;gap:5px;padding:12px}
        .rmg-photo strong{color:#111827}
        .rmg-photo span{color:#64748b;font-size:12px;font-weight:800}
        .rmg-photo code,.rmg-video-grid code{color:#475569;font-size:10px;word-break:break-all}
        .rmg-video-tabs{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
        .rmg-video-tabs button{border:1px solid #cbd5e1;border-radius:999px;padding:10px 14px;background:white;font-weight:900;cursor:pointer}
        .rmg-video-tabs button.active{background:#111827;color:white;border-color:#111827}
        .rmg-video{width:100%;max-height:560px;border-radius:24px;background:#020617;box-shadow:0 18px 45px rgba(15,23,42,.22)}
        .rmg-video-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:14px}
        .rmg-video-grid button{text-align:left;border:1px solid #d1d5db;border-radius:18px;background:#f8fafc;padding:12px;display:grid;gap:5px;cursor:pointer}
        .rmg-video-grid button.active{outline:4px solid #ef4444;background:#fff}
        .rmg-video-grid span{color:#64748b;font-size:12px;font-weight:800}
        @media(max-width:900px){.rmg-photo-grid,.rmg-video-grid{grid-template-columns:1fr}.rmg-hero h1{font-size:30px}.rmg-title{display:block}}
      `}</style>
    </section>
  );
}

