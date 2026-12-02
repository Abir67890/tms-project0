"use client";
import { useTMSVideo } from "../../store/TMSVideoContext";

import React from "react";

function Box({ x, y, w, h, title, sub, fill = "#ffffff", stroke = "#94a3b8" }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="14" fill={fill} stroke={stroke} strokeWidth="2" />
      <text x={x + w / 2} y={y + 24} textAnchor="middle" fontSize="12" fontWeight="900" fill="#111827">{title}</text>
      {sub && <text x={x + w / 2} y={y + 44} textAnchor="middle" fontSize="10" fill="#475569">{sub}</text>}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, color = "#475569", dashed = false }) {
  return (
    <path
      d={`M${x1} ${y1} L${x2} ${y2}`}
      stroke={color}
      strokeWidth="2.5"
      fill="none"
      strokeDasharray={dashed ? "6 5" : ""}
      markerEnd="url(#arrowConcept)"
    />
  );
}

function ModelDeterminants() {
  return (
    <svg className="ecs-svg" viewBox="0 0 980 620">
      <defs>
        <marker id="arrowConcept" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
        </marker>
      </defs>
      <rect width="980" height="620" rx="24" fill="#f8fafc" />

      <text x="80" y="48" fontSize="22" fontWeight="900" fill="#111827">
        Modele conceptuel : determinants du travail, facteurs de risque et effets
      </text>

      <ellipse cx="180" cy="130" rx="120" ry="40" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
      <text x="180" y="124" textAnchor="middle" fontSize="12" fontWeight="900" fill="#14532d">Donnees sur symptomes</text>
      <text x="180" y="144" textAnchor="middle" fontSize="11" fill="#14532d">et lesions</text>

      <ellipse cx="180" cy="285" rx="130" ry="48" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
      <text x="180" y="278" textAnchor="middle" fontSize="12" fontWeight="900" fill="#14532d">Analyse de l activite reelle</text>
      <text x="180" y="298" textAnchor="middle" fontSize="11" fill="#14532d">dans la situation de travail</text>

      <ellipse cx="180" cy="455" rx="120" ry="45" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
      <text x="180" y="450" textAnchor="middle" fontSize="12" fontWeight="900" fill="#14532d">Objets de transformation</text>
      <text x="180" y="470" textAnchor="middle" fontSize="11" fill="#14532d">conception / prevention</text>

      <Box x={420} y={85} w={230} h={95} title="Effets sur l operateur" sub="douleurs · plaintes · lesions · TMS" fill="#ffffff" stroke="#64748b" />
      <Box x={390} y={235} w={300} h={135} title="Facteurs de risque" sub="biomecaniques · mecaniques · ambiance · RPS" fill="#fff7ed" stroke="#f97316" />
      <Box x={360} y={440} w={365} h={125} title="Determinants du travail" sub="techniques · organisationnels · humains" fill="#eef2ff" stroke="#6366f1" />

      <ellipse cx="535" cy="208" rx="115" ry="30" fill="#e5e7eb" stroke="#475569" />
      <text x="535" y="213" textAnchor="middle" fontSize="12" fontWeight="900" fill="#334155">Mecanismes physiopathologiques</text>

      <Arrow x1="300" y1="130" x2="420" y2="130" dashed />
      <Arrow x1="310" y1="285" x2="390" y2="285" dashed />
      <Arrow x1="300" y1="455" x2="360" y2="500" dashed />
      <Arrow x1="535" y1="440" x2="535" y2="370" />
      <Arrow x1="535" y1="235" x2="535" y2="180" />

      <path d="M820 92 C900 190,900 390,820 500" stroke="#bae6fd" strokeWidth="30" fill="none" opacity=".75" />
      <text x="880" y="300" transform="rotate(90 880 300)" fontSize="13" fontWeight="900" fill="#334155">
        Effets retroactifs
      </text>

      <text x="60" y="575" fontSize="12" fontWeight="800" fill="#475569">
        Usage : schema pedagogique pour structurer le raisonnement. Il ne calcule pas le risque.
      </text>
    </svg>
  );
}

function PersonActivityModel() {
  return (
    <svg className="ecs-svg" viewBox="0 0 980 600">
      <defs>
        <marker id="arrowConcept" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
        </marker>
      </defs>
      <rect width="980" height="600" rx="24" fill="#f8fafc" />
      <text x="185" y="48" fontSize="22" fontWeight="900" fill="#111827">
        Modele centre sur la personne et son activite
      </text>

      <Box x={70} y={90} w={290} h={80} title="Conditions et moyens de l entreprise" sub="technique · matiere · organisation" fill="#fefce8" stroke="#eab308" />
      <Box x={620} y={90} w={290} h={80} title="Attentes des interlocuteurs" sub="collegues · clients · encadrement" fill="#fef2f2" stroke="#ef4444" />
      <Box x={375} y={115} w={230} h={80} title="Exigences de production" sub="quantite · qualite · procedures" fill="#eff6ff" stroke="#3b82f6" />

      <rect x="210" y="240" width="560" height="165" rx="38" fill="#ffffff" stroke="#111827" strokeWidth="3" />
      <circle cx="490" cy="215" r="30" fill="#f8fafc" stroke="#111827" strokeWidth="2" />
      <line x1="490" y1="245" x2="490" y2="300" stroke="#111827" strokeWidth="3" />
      <line x1="440" y1="275" x2="540" y2="275" stroke="#111827" strokeWidth="3" />

      <Box x={325} y={275} w={330} h={45} title="Age · experience · formation · caracteristiques" sub="" fill="#f1f5f9" stroke="#64748b" />
      <Box x={345} y={335} w={290} h={50} title="Activite" sub="physique · mentale · sociale" fill="#ecfeff" stroke="#06b6d4" />
      <Box x={365} y={395} w={250} h={38} title="Processus de regulation" sub="" fill="#fef3c7" stroke="#f59e0b" />

      <Arrow x1="360" y1="130" x2="420" y2="240" />
      <Arrow x1="620" y1="130" x2="555" y2="240" />
      <Arrow x1="490" y1="195" x2="490" y2="240" />
      <Arrow x1="350" y1="405" x2="275" y2="505" />
      <Arrow x1="625" y1="405" x2="710" y2="505" />

      <text x="210" y="530" fontSize="15" fontWeight="900" fill="#111827">Sante physique et mentale</text>
      <text x="660" y="530" fontSize="15" fontWeight="900" fill="#111827">Production quantite et qualite</text>

      <line x1="800" y1="240" x2="800" y2="405" stroke="#64748b" strokeWidth="8" opacity=".5" />
      <text x="835" y="330" transform="rotate(90 835 330)" fontSize="14" fontWeight="900" fill="#334155">
        Marge de manoeuvre
      </text>

      <text x="60" y="570" fontSize="12" fontWeight="800" fill="#475569">
        Usage : clarifier le role de l activite reelle, des contraintes et des regulations.
      </text>
    </svg>
  );
}

function OrganizationExposureModel() {
  return (
    <svg className="ecs-svg" viewBox="0 0 980 560">
      <defs>
        <marker id="arrowConcept" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">
          <path d="M0,0 L0,6 L9,3 z" fill="#475569" />
        </marker>
      </defs>
      <rect width="980" height="560" rx="24" fill="#f8fafc" />
      <text x="160" y="45" fontSize="22" fontWeight="900" fill="#111827">
        Environnement, organisation, expositions et effets
      </text>

      <Box x={80} y={70} w={260} h={55} title="Environnement economique" sub="marche · clients · conjoncture" fill="#fff7ed" stroke="#fb923c" />
      <Box x={640} y={70} w={260} h={55} title="Environnement social et politique" sub="normes · reglementation" fill="#fff7ed" stroke="#fb923c" />

      <Box x={185} y={155} w={610} h={55} title="Organisation de l entreprise et pratiques manageriales" sub="ressources humaines · choix techniques · management" fill="#ffffff" stroke="#f97316" />
      <Box x={250} y={240} w={480} h={58} title="Organisation du travail" sub="situation de travail" fill="#ffffff" stroke="#f97316" />

      <Box x={80} y={350} w={210} h={60} title="Exposition chimique" sub="" fill="#f8fafc" stroke="#fb923c" />
      <Box x={380} y={350} w={210} h={60} title="Exposition physique" sub="" fill="#f8fafc" stroke="#fb923c" />
      <Box x={680} y={350} w={210} h={60} title="Facteurs psychosociaux" sub="" fill="#f8fafc" stroke="#fb923c" />

      <rect x="415" y="430" width="150" height="42" rx="18" fill="#f97316" />
      <text x="490" y="457" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Individu(s)</text>

      <Box x={65} y={490} w={240} h={50} title="Effets sur le travail" sub="qualite · productivite" fill="#ffffff" stroke="#fb923c" />
      <Box x={370} y={490} w={240} h={50} title="Effets sur la sante" sub="TMS · sante mentale" fill="#ffffff" stroke="#fb923c" />
      <Box x={675} y={490} w={240} h={50} title="Effets sur l emploi" sub="parcours professionnel" fill="#ffffff" stroke="#fb923c" />

      <Arrow x1="340" y1="98" x2="430" y2="155" />
      <Arrow x1="640" y1="98" x2="550" y2="155" />
      <Arrow x1="490" y1="210" x2="490" y2="240" />
      <Arrow x1="490" y1="298" x2="485" y2="350" />
      <Arrow x1="290" y1="380" x2="415" y2="445" />
      <Arrow x1="485" y1="410" x2="490" y2="430" />
      <Arrow x1="680" y1="380" x2="565" y2="445" />

      <text x="70" y="545" fontSize="12" fontWeight="800" fill="#475569">
        Usage : montrer que les TMS emergent de plusieurs niveaux, pas seulement du geste.
      </text>
    </svg>
  );
}

function MarginModel() {
  return (
    <svg className="ecs-svg" viewBox="0 0 980 560">
      <rect width="980" height="560" rx="24" fill="#f8fafc" />
      <text x="255" y="45" fontSize="22" fontWeight="900" fill="#111827">
        Marges de manoeuvre, facteurs psychosociaux et biomecaniques
      </text>

      <ellipse cx="490" cy="285" rx="420" ry="210" fill="#e5e7eb" stroke="#64748b" strokeWidth="3" />
      <ellipse cx="275" cy="280" rx="130" ry="90" fill="#ffffff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="695" cy="280" rx="130" ry="90" fill="#ffffff" stroke="#111827" strokeWidth="2" />
      <ellipse cx="490" cy="310" rx="95" ry="62" fill="#f8fafc" stroke="#94a3b8" strokeDasharray="6 4" />
      <ellipse cx="490" cy="220" rx="55" ry="35" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />

      <text x="275" y="275" textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">Facteurs</text>
      <text x="275" y="298" textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">psychosociaux</text>

      <text x="695" y="275" textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">Facteurs</text>
      <text x="695" y="298" textAnchor="middle" fontSize="15" fontWeight="900" fill="#111827">biomecaniques</text>

      <text x="490" y="224" textAnchor="middle" fontSize="16" fontWeight="900" fill="#991b1b">TMS</text>
      <text x="490" y="310" textAnchor="middle" fontSize="12" fontWeight="900" fill="#475569">Sensibilite</text>
      <text x="490" y="329" textAnchor="middle" fontSize="12" fontWeight="900" fill="#475569">individuelle</text>

      {[
        ["Management", 260, 115],
        ["Organisation production", 480, 90],
        ["Conception equipement", 710, 135],
        ["Ambiance travail", 160, 220],
        ["Outils", 805, 220],
        ["Gestuelle", 650, 410],
        ["Collectif entraide", 305, 420],
        ["Vie privee", 150, 500],
        ["Sphere societale", 800, 500],
      ].map(([label, x, y]) => (
        <g key={label}>
          <rect x={x - 80} y={y - 18} width="160" height="36" rx="18" fill="#ffffff" stroke="#94a3b8" />
          <text x={x} y={y + 5} textAnchor="middle" fontSize="11" fontWeight="900" fill="#334155">{label}</text>
        </g>
      ))}

      <text x="370" y="145" fontSize="22" fontWeight="900" fill="#111827">Marges de manoeuvre</text>
      <text x="75" y="535" fontSize="12" fontWeight="800" fill="#475569">
        Usage : support pedagogique pour discuter contraintes, ressources et regulation du travail.
      </text>
    </svg>
  );
}

export default function ErgonomicConceptSchemasSBM() {
  
  const { videoState, hasVideo, hasAnalysis } = useTMSVideo();
return (
    <>
      <section className="page ecs-page">
        <p className="kicker">SCHEMAS CONCEPTUELS · DECORATIFS ET PEDAGOGIQUES</p>
        <h2>Modeles ergonomiques pour enrichir la lecture du rapport</h2>
        <p>
          Ces schemas sont des supports pedagogiques inspires des modeles de comprehension des situations
          de travail. Ils ne calculent pas les scores et ne remplacent pas les donnees fiables issues du
          questionnaire, des mesures ou de l observation codee.
        </p>
        <div className="ecs-warning">
          Statut scientifique : supports conceptuels. Utilisation autorisee pour expliquer le raisonnement,
          structurer la discussion et presenter les liens entre travail, activite, risques et effets.
        </div>
        <ModelDeterminants />
      </section>

      <section className="page ecs-page">
        <p className="kicker">ACTIVITE REELLE · PERSONNE · REGULATION</p>
        <h2>Situation de travail centree sur la personne</h2>
        <PersonActivityModel />
      </section>

      <section className="page ecs-page">
        <p className="kicker">ORGANISATION · EXPOSITIONS · EFFETS</p>
        <h2>Modele multi-niveaux des expositions professionnelles</h2>
        <OrganizationExposureModel />
      </section>

      <section className="page ecs-page">
        <p className="kicker">MARGES DE MANOEUVRE · TMS</p>
        <h2>Interactions entre ressources, contraintes et facteurs de risque</h2>
        <MarginModel />
      </section>

      <style suppressHydrationWarning>{`
        .ecs-page{overflow:hidden}
        .ecs-warning{border:1px solid #f59e0b;background:#fffbeb;color:#92400e;border-radius:14px;padding:10px 12px;font-size:12px;font-weight:800;line-height:1.45;margin:12px 0}
        .ecs-svg{width:100%;display:block;border:1px solid #d1d5db;border-radius:18px;background:#fff;margin:14px 0;box-shadow:0 10px 28px rgba(15,23,42,.08)}
        @media print{.ecs-svg{box-shadow:none}}
      `}</style>
    </>
  );
}

