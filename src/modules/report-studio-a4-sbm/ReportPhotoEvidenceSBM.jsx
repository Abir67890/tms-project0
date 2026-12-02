"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React from "react";

const PHOTOS = [
  { src: "/questionnaire-media/photos/body-tms-01.jpg", title: "Illustration TMS 01", note: "Support visuel decoratif pour la mise en page du rapport." },
  { src: "/questionnaire-media/photos/body-tms-02.jpg", title: "Illustration TMS 02", note: "Image pedagogique sans valeur de mesure automatique." },
  { src: "/questionnaire-media/photos/body-tms-03.jpg", title: "Illustration TMS 03", note: "Support visuel pour expliquer les zones corporelles." },
  { src: "/questionnaire-media/photos/body-tms-04.jpg", title: "Illustration main / poignet", note: "Image decorative pour enrichir la lecture du rapport." },
  { src: "/questionnaire-media/photos/body-tms-05.jpg", title: "Illustration cou / dos / epaules", note: "Support de presentation, non utilise pour le scoring." },
  { src: "/questionnaire-media/photos/body-tms-06.jpg", title: "Illustration biomecanique", note: "Image pedagogique sans validation diagnostique." },
  { src: "/questionnaire-media/photos/body-tms-07.jpg", title: "Illustration synthese TMS", note: "Support visuel decoratif pour la conclusion." },
];

export default function ReportPhotoEvidenceSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <>
      <section className="page rpe-page">
        <p className="kicker">ILLUSTRATIONS PHOTO · DECORATIVES</p>
        <h2>Images decoratives integrees au rapport</h2>

        <p>
          Les images suivantes sont integrees au rapport uniquement comme supports visuels et
          pedagogiques. Elles ne constituent pas une preuve scientifique, ne valident pas le
          diagnostic et ne sont pas utilisees pour calculer les scores TMS.
        </p>

        <div className="rpe-warning">
          Important : les resultats fiables doivent provenir du questionnaire, des mesures,
          de l observation codee ou de l analyse video reelle. Ces images sont decoratives.
        </div>

        <div className="rpe-photo-grid">
          {PHOTOS.slice(0, 4).map((photo) => (
            <figure className="rpe-photo" key={photo.src}>
              <img src={photo.src} alt={photo.title} />
              <figcaption>
                <b>{photo.title}</b>
                <span>{photo.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="page rpe-page">
        <p className="kicker">ILLUSTRATIONS PHOTO · SUPPORT VISUEL</p>
        <h2>Images pedagogiques non analytiques</h2>

        <div className="rpe-photo-grid rpe-photo-grid-3">
          {PHOTOS.slice(4).map((photo) => (
            <figure className="rpe-photo" key={photo.src}>
              <img src={photo.src} alt={photo.title} />
              <figcaption>
                <b>{photo.title}</b>
                <span>{photo.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <table>
          <thead>
            <tr>
              <th>Media</th>
              <th>Statut</th>
              <th>Usage autorise</th>
              <th>Limite scientifique</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Photos corporelles</td>
              <td>Decoratif</td>
              <td>Illustrer les zones TMS dans le rapport.</td>
              <td>Ne calcule aucun score.</td>
            </tr>
            <tr>
              <td>Images main / poignet</td>
              <td>Pedagogique</td>
              <td>Faciliter la comprehension des zones sensibles.</td>
              <td>Ne remplace pas une observation codee.</td>
            </tr>
            <tr>
              <td>Images de synthese</td>
              <td>Presentation</td>
              <td>Rendre le rapport plus lisible.</td>
              <td>Ne valide pas le diagnostic.</td>
            </tr>
          </tbody>
        </table>
      </section>

      <style suppressHydrationWarning>{`
        .rpe-page{overflow:hidden}
        .rpe-warning{border:1px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:800;line-height:1.45;margin:12px 0}
        .rpe-photo-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:16px}
        .rpe-photo-grid-3{grid-template-columns:repeat(3,1fr)}
        .rpe-photo{margin:0;border:1px solid #d1d5db;border-radius:14px;overflow:hidden;background:#f9fbf6;break-inside:avoid;page-break-inside:avoid}
        .rpe-photo img{width:100%;height:185px;object-fit:contain;display:block;background:#e5e7eb}
        .rpe-photo figcaption{display:grid;gap:4px;padding:9px}
        .rpe-photo figcaption b{font-size:12px;color:#111827}
        .rpe-photo figcaption span{font-size:11px;line-height:1.35;color:#4b5563;font-weight:700}
        @media print{.rpe-photo img{height:170px}}
      `}</style>
    </>
  );
}


