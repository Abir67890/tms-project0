"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React from "react";

function ArrowDefs() {
  return (
    <defs>
      <marker id="sbmArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
        <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
      </marker>
    </defs>
  );
}

function Box({ x, y, w, h, title, sub, fill = "#ffffff", stroke = "#94a3b8" }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="16" fill={fill} stroke={stroke} strokeWidth="2" />
      <text x={x + w / 2} y={y + 24} textAnchor="middle" fontSize="12" fontWeight="900" fill="#111827">{title}</text>
      {sub && <text x={x + w / 2} y={y + 44} textAnchor="middle" fontSize="10" fill="#475569">{sub}</text>}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, dashed = false, color = "#475569" }) {
  return (
    <path
      d={`M${x1} ${y1} L${x2} ${y2}`}
      stroke={color}
      strokeWidth="2.5"
      fill="none"
      strokeDasharray={dashed ? "7 6" : ""}
      markerEnd="url(#sbmArrow)"
    />
  );
}

function SBMVariabilityModel() {
  return (
    <svg className="srs-svg" viewBox="0 0 980 600">
      <ArrowDefs />
      <rect width="980" height="600" rx="24" fill="#f8fafc" />
      <text x="170" y="46" fontSize="22" fontWeight="900" fill="#111827">
        SBM Tunisie : variabilite sur mesure et activite reelle
      </text>

      <Box x={55} y={95} w={200} h={75} title="Commande client" sub="dimensions · tissu · finition" fill="#eff6ff" stroke="#3b82f6" />
      <Box x={305} y={95} w={200} h={75} title="Variabilite produit" sub="rideaux · voilages · stores" fill="#ecfeff" stroke="#06b6d4" />
      <Box x={555} y={95} w={200} h={75} title="Preparation" sub="mesure · coupe · piquage" fill="#fef3c7" stroke="#f59e0b" />
      <Box x={780} y={95} w={150} h={75} title="Livraison" sub="delai · qualite" fill="#dcfce7" stroke="#22c55e" />

      <Arrow x1="255" y1="132" x2="305" y2="132" />
      <Arrow x1="505" y1="132" x2="555" y2="132" />
      <Arrow x1="755" y1="132" x2="780" y2="132" />

      <rect x="120" y="245" width="740" height="170" rx="34" fill="#ffffff" stroke="#111827" strokeWidth="3" />
      <text x="490" y="282" textAnchor="middle" fontSize="20" fontWeight="900" fill="#111827">Activite reelle SBM</text>
      <text x="490" y="310" textAnchor="middle" fontSize="13" fill="#475569">
        ajustements · reprises · manipulations grandes pieces · precision · cooperation
      </text>

      <Box x={155} y={340} w={165} h={55} title="Gestes caches" sub="tenir · tirer · aligner" fill="#fff7ed" stroke="#fb923c" />
      <Box x={365} y={340} w={165} h={55} title="Regulations" sub="entraide · micro-pauses" fill="#f0fdf4" stroke="#22c55e" />
      <Box x={575} y={340} w={165} h={55} title="Ecarts reels" sub="temps · posture · cadence" fill="#fef2f2" stroke="#ef4444" />

      <Box x={80} y={480} w={230} h={75} title="Effets TMS possibles" sub="cou · epaules · dos · poignets" fill="#fee2e2" stroke="#ef4444" />
      <Box x={375} y={480} w={230} h={75} title="Effets qualite" sub="retouches · defauts · reprises" fill="#fef3c7" stroke="#f59e0b" />
      <Box x={670} y={480} w={230} h={75} title="Effets production" sub="delai · cadence · charge" fill="#ede9fe" stroke="#8b5cf6" />

      <Arrow x1="245" y1="415" x2="195" y2="480" dashed color="#ef4444" />
      <Arrow x1="490" y1="415" x2="490" y2="480" dashed color="#f59e0b" />
      <Arrow x1="680" y1="415" x2="785" y2="480" dashed color="#8b5cf6" />

      <text x="60" y="580" fontSize="12" fontWeight="800" fill="#475569">
        Usage : schema representatif SBM pour expliquer pourquoi le sur mesure cree des ecarts entre prescrit et reel.
      </text>
    </svg>
  );
}

function SBMWorkstationMap() {
  const stations = [
    ["Coupe textile", 105, 115, "#dbeafe"],
    ["Piquage ourlet", 355, 115, "#ecfccb"],
    ["Repassage", 605, 115, "#fef3c7"],
    ["Finitions", 105, 305, "#ede9fe"],
    ["Controle", 355, 305, "#fee2e2"],
    ["Emballage", 605, 305, "#cffafe"],
  ];

  return (
    <svg className="srs-svg" viewBox="0 0 980 540">
      <ArrowDefs />
      <rect width="980" height="540" rx="24" fill="#f8fafc" />
      <text x="250" y="46" fontSize="22" fontWeight="900" fill="#111827">
        Cartographie representative des postes SBM
      </text>

      {stations.map(([label, x, y, fill]) => (
        <g key={label}>
          <rect x={x} y={y} width="210" height="105" rx="24" fill={fill} stroke="#94a3b8" strokeWidth="2" />
          <text x={x + 105} y={y + 34} textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">{label}</text>
          <text x={x + 105} y={y + 60} textAnchor="middle" fontSize="11" fill="#475569">risques : posture · gestes · cadence</text>
          <text x={x + 105} y={y + 82} textAnchor="middle" fontSize="11" fontWeight="800" fill="#64748b">donnees : observation + questionnaire</text>
        </g>
      ))}

      <Arrow x1="315" y1="167" x2="355" y2="167" />
      <Arrow x1="565" y1="167" x2="605" y2="167" />
      <Arrow x1="710" y1="220" x2="710" y2="305" />
      <Arrow x1="605" y1="357" x2="565" y2="357" />
      <Arrow x1="355" y1="357" x2="315" y2="357" />

      <rect x="805" y="170" width="130" height="190" rx="28" fill="#111827" />
      <text x="870" y="215" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">Flux SBM</text>
      <text x="870" y="245" textAnchor="middle" fontSize="11" fill="#d1d5db">commande</text>
      <text x="870" y="270" textAnchor="middle" fontSize="11" fill="#d1d5db">coupe</text>
      <text x="870" y="295" textAnchor="middle" fontSize="11" fill="#d1d5db">assemblage</text>
      <text x="870" y="320" textAnchor="middle" fontSize="11" fill="#d1d5db">controle</text>

      <text x="80" y="500" fontSize="12" fontWeight="800" fill="#475569">
        Usage : schema pedagogique pour situer les risques TMS dans la ligne textile SBM.
      </text>
    </svg>
  );
}

function SBMPrescritReelModel() {
  return (
    <svg className="srs-svg" viewBox="0 0 980 560">
      <ArrowDefs />
      <rect width="980" height="560" rx="24" fill="#f8fafc" />
      <text x="220" y="48" fontSize="22" fontWeight="900" fill="#111827">
        SBM : comparaison prescrit / reel et consequences
      </text>

      <Box x={80} y={100} w={250} h={90} title="Travail prescrit" sub="fiche operation · procedure · cadence cible" fill="#eff6ff" stroke="#3b82f6" />
      <Box x={650} y={100} w={250} h={90} title="Travail reel" sub="ajustements · entraide · retouches" fill="#fff7ed" stroke="#f97316" />
      <Box x={370} y={220} w={240} h={90} title="Ecart d activite" sub="temps · geste · posture · qualite" fill="#fef2f2" stroke="#ef4444" />

      <Arrow x1="330" y1="145" x2="370" y2="255" dashed />
      <Arrow x1="650" y1="145" x2="610" y2="255" dashed />

      <Box x={70} y={390} w={205} h={85} title="Charge physique" sub="manutention grandes pieces" fill="#fee2e2" stroke="#ef4444" />
      <Box x={295} y={390} w={205} h={85} title="Charge cognitive" sub="precision · controle · erreur" fill="#fef3c7" stroke="#f59e0b" />
      <Box x={520} y={390} w={205} h={85} title="Charge organisationnelle" sub="urgence · delai · coordination" fill="#ede9fe" stroke="#8b5cf6" />
      <Box x={745} y={390} w={175} h={85} title="CAPA" sub="action · suivi · standard" fill="#dcfce7" stroke="#22c55e" />

      <Arrow x1="430" y1="310" x2="172" y2="390" />
      <Arrow x1="465" y1="310" x2="397" y2="390" />
      <Arrow x1="525" y1="310" x2="622" y2="390" />
      <Arrow x1="610" y1="432" x2="745" y2="432" />

      <text x="70" y="525" fontSize="12" fontWeight="800" fill="#475569">
        Usage : representer les ecarts entre fiche operation et activite reelle sans pretendre mesurer automatiquement.
      </text>
    </svg>
  );
}

function SBMRiskFactorsModel() {
  return (
    <svg className="srs-svg" viewBox="0 0 980 620">
      <ArrowDefs />
      <rect width="980" height="620" rx="24" fill="#f8fafc" />
      <text x="215" y="46" fontSize="22" fontWeight="900" fill="#111827">
        Facteurs de risque representatifs SBM
      </text>

      <rect x="390" y="250" width="200" height="70" rx="30" fill="#111827" />
      <text x="490" y="292" textAnchor="middle" fontSize="17" fontWeight="900" fill="#fff">Operateur SBM</text>

      {[
        ["Tissu lourd / volumineux", 90, 120, "#dbeafe"],
        ["Precision couture", 390, 100, "#ecfccb"],
        ["Delai et cadence", 690, 120, "#fef3c7"],
        ["Postures contraintes", 80, 400, "#fee2e2"],
        ["Eclairage / ambiance", 390, 430, "#cffafe"],
        ["Retouches qualite", 690, 400, "#ede9fe"],
      ].map(([title, x, y, fill]) => (
        <g key={title}>
          <rect x={x} y={y} width="205" height="78" rx="22" fill={fill} stroke="#94a3b8" strokeWidth="2" />
          <text x={x + 102} y={y + 35} textAnchor="middle" fontSize="13" fontWeight="900" fill="#111827">{title}</text>
          <text x={x + 102} y={y + 58} textAnchor="middle" fontSize="10" fill="#64748b">source potentielle de contraintes</text>
          <Arrow x1={x + 102} y1={y + 78} x2="490" y2="285" dashed />
        </g>
      ))}

      <Box x={335} y={530} w={310} h={60} title="Effets possibles a discuter" sub="douleur · fatigue · defaut · baisse marge de manoeuvre" fill="#ffffff" stroke="#64748b" />
      <Arrow x1="490" y1="320" x2="490" y2="530" />

      <text x="70" y="605" fontSize="12" fontWeight="800" fill="#475569">
        Usage : support visuel pour organiser les hypotheses, sans calcul automatique.
      </text>
    </svg>
  );
}

function SBMMarginsAndPreventionModel() {
  return (
    <svg className="srs-svg" viewBox="0 0 980 560">
      <ArrowDefs />
      <rect width="980" height="560" rx="24" fill="#f8fafc" />
      <text x="230" y="45" fontSize="22" fontWeight="900" fill="#111827">
        SBM : marges de manoeuvre et leviers de prevention
      </text>

      <ellipse cx="490" cy="285" rx="380" ry="190" fill="#e5e7eb" stroke="#64748b" strokeWidth="3" />
      <ellipse cx="330" cy="285" rx="130" ry="85" fill="#ffffff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="650" cy="285" rx="130" ry="85" fill="#ffffff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="490" cy="285" rx="72" ry="45" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />

      <text x="330" y="280" textAnchor="middle" fontSize="14" fontWeight="900" fill="#111827">Contraintes</text>
      <text x="330" y="302" textAnchor="middle" fontSize="12" fill="#475569">cadence · precision</text>

      <text x="650" y="280" textAnchor="middle" fontSize="14" fontWeight="900" fill="#111827">Ressources</text>
      <text x="650" y="302" textAnchor="middle" fontSize="12" fill="#475569">entraide · outils</text>

      <text x="490" y="290" textAnchor="middle" fontSize="14" fontWeight="900" fill="#991b1b">TMS</text>

      {[
        ["Rotation", 225, 145],
        ["Support tissu", 490, 110],
        ["Eclairage local", 750, 145],
        ["Micro-pauses", 230, 430],
        ["Standard reel", 490, 470],
        ["QRQC ergo", 750, 430],
      ].map(([label, x, y]) => (
        <g key={label}>
          <rect x={x - 78} y={y - 20} width="156" height="40" rx="18" fill="#ffffff" stroke="#94a3b8" />
          <text x={x} y={y + 5} textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">{label}</text>
        </g>
      ))}

      <text x="80" y="530" fontSize="12" fontWeight="800" fill="#475569">
        Usage : montrer que la prevention augmente les ressources et reduit les contraintes du travail reel.
      </text>
    </svg>
  );
}

function SBMQualityErgoLoop() {
  return (
    <svg className="srs-svg" viewBox="0 0 980 560">
      <ArrowDefs />
      <rect width="980" height="560" rx="24" fill="#f8fafc" />
      <text x="220" y="46" fontSize="22" fontWeight="900" fill="#111827">
        Boucle qualite - ergonomie - performance SBM
      </text>

      {[
        ["Defaut qualite", 140, 170, "#fee2e2"],
        ["Retouche", 330, 110, "#fef3c7"],
        ["Charge supplementaire", 570, 110, "#ede9fe"],
        ["Fatigue / douleur", 760, 250, "#fee2e2"],
        ["Erreur / lenteur", 570, 390, "#fef3c7"],
        ["Action CAPA", 330, 390, "#dcfce7"],
      ].map(([label, x, y, fill]) => (
        <g key={label}>
          <rect x={x - 95} y={y - 35} width="190" height="70" rx="22" fill={fill} stroke="#94a3b8" strokeWidth="2" />
          <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#111827">{label}</text>
        </g>
      ))}

      <Arrow x1="235" y1="160" x2="330" y2="120" />
      <Arrow x1="425" y1="110" x2="570" y2="110" />
      <Arrow x1="665" y1="130" x2="760" y2="235" />
      <Arrow x1="745" y1="285" x2="600" y2="390" />
      <Arrow x1="475" y1="390" x2="330" y2="390" />
      <Arrow x1="250" y1="370" x2="140" y2="205" dashed />

      <rect x="390" y="245" width="200" height="70" rx="30" fill="#111827" />
      <text x="490" y="275" textAnchor="middle" fontSize="15" fontWeight="900" fill="#fff">Pilotage SBM</text>
      <text x="490" y="298" textAnchor="middle" fontSize="11" fill="#d1d5db">qualite · sante · delai</text>

      <text x="80" y="525" fontSize="12" fontWeight="800" fill="#475569">
        Usage : expliquer pourquoi une action ergonomique peut aussi reduire les retouches et ameliorer la qualite.
      </text>
    </svg>
  );
}

export default function SBMRepresentativeSchemas() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <>
      <section className="page srs-page">
        <p className="kicker">SCHEMAS REPRESENTATIFS SBM · TEXTILE SUR MESURE</p>
        <h2>Modeles visuels adaptes au contexte SBM Tunisie</h2>
        <p>
          Ces schemas sont des supports conceptuels et pedagogiques pour representer le contexte
          textile SBM : rideaux, voilages, stores, variabilite dimensionnelle, precision, retouches,
          qualite et prevention TMS. Ils sont decoratifs et explicatifs, sans calcul automatique.
        </p>
        <div className="srs-warning">
          Statut : support de presentation. Les scores fiables doivent provenir du questionnaire,
          des mesures, de l observation codee ou d une analyse video reelle.
        </div>
        <SBMVariabilityModel />
      </section>

      <section className="page srs-page">
        <p className="kicker">CARTOGRAPHIE SBM</p>
        <h2>Flux de production textile et postes a discuter</h2>
        <SBMWorkstationMap />
      </section>

      <section className="page srs-page">
        <p className="kicker">PRESCRIT / REEL SBM</p>
        <h2>Ecarts entre fiche operation et activite reelle</h2>
        <SBMPrescritReelModel />
      </section>

      <section className="page srs-page">
        <p className="kicker">FACTEURS DE RISQUE SBM</p>
        <h2>Contraintes representatives du textile sur mesure</h2>
        <SBMRiskFactorsModel />
      </section>

      <section className="page srs-page">
        <p className="kicker">MARGES DE MANOEUVRE SBM</p>
        <h2>Contraintes, ressources et prevention</h2>
        <SBMMarginsAndPreventionModel />
      </section>

      <section className="page srs-page">
        <p className="kicker">QUALITE · ERGONOMIE · PERFORMANCE</p>
        <h2>Boucle explicative des retouches et de la charge reelle</h2>
        <SBMQualityErgoLoop />
      </section>

      <style suppressHydrationWarning>{`
        .srs-page{overflow:hidden}
        .srs-warning{border:1px solid #16a34a;background:#f0fdf4;color:#14532d;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:800;line-height:1.45;margin:12px 0}
        .srs-svg{width:100%;display:block;border:1px solid #d1d5db;border-radius:18px;background:#fff;margin:14px 0;box-shadow:0 10px 28px rgba(15,23,42,.08)}
        @media print{.srs-svg{box-shadow:none}}
      `}</style>
    </>
  );
}

