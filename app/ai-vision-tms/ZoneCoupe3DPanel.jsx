"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function ZoneCoupe3DPanel() {
  const mountRef = useRef(null);
  const [status, setStatus] = useState("Chargement du modèle 3D...");
  const [modelInfo, setModelInfo] = useState({
    triangles: 0,
    objects: 0,
    materials: 0,
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020617");

    const camera = new THREE.PerspectiveCamera(
      50,
      mount.clientWidth / Math.max(1, mount.clientHeight),
      0.01,
      1000
    );

    camera.position.set(4.5, 3.2, 5.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;

    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.8, 0);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.8);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 5);
    key.castShadow = true;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x67e8f9, 0.85);
    fill.position.set(-5, 3, -4);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(6, 96),
      new THREE.MeshStandardMaterial({
        color: "#0f172a",
        roughness: 0.82,
        metalness: 0.05,
      })
    );

    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.015;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, "#38bdf8", "#1e293b");
    grid.position.y = 0.005;
    scene.add(grid);

    const loader = new GLTFLoader();

    loader.load(
      "/models/zone-coupe.glb",
      (gltf) => {
        const model = gltf.scene;
        let triangles = 0;
        let objects = 0;
        const materials = new Set();

        model.traverse((child) => {
          objects += 1;

          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            if (child.geometry?.index) {
              triangles += child.geometry.index.count / 3;
            } else if (child.geometry?.attributes?.position) {
              triangles += child.geometry.attributes.position.count / 3;
            }

            if (Array.isArray(child.material)) {
              child.material.forEach((m) => materials.add(m.uuid));
            } else if (child.material) {
              materials.add(child.material.uuid);
            }
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 3.2 / maxDim;

        model.scale.setScalar(scale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());

        model.position.x -= scaledCenter.x;
        model.position.y -= scaledBox.min.y;
        model.position.z -= scaledCenter.z;

        scene.add(model);

        controls.target.set(0, 0.8, 0);
        camera.position.set(4.5, 3.2, 5.5);
        controls.update();

        setModelInfo({
          triangles: Math.round(triangles),
          objects,
          materials: materials.size,
        });

        setStatus("Modèle 3D chargé");
      },
      (progress) => {
        if (progress.total) {
          const pct = Math.round((progress.loaded / progress.total) * 100);
          setStatus(`Chargement du modèle 3D... ${pct}%`);
        }
      },
      (error) => {
        console.error(error);
        setStatus("Erreur: modèle 3D introuvable ou invalide.");
      }
    );

    let raf = 0;

    function animate() {
      raf = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    animate();

    function onResize() {
      if (!mount) return;

      const width = mount.clientWidth;
      const height = Math.max(1, mount.clientHeight);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
      controls.dispose();
      renderer.dispose();
      mount.innerHTML = "";
    };
  }, []);

  return (
    <section style={styles.wrap}>
      <div style={styles.header}>
        <span style={styles.kicker}>Modèle 3D · Zone de coupe</span>

        <h2 style={styles.title}>Visualisation 3D ergonomique du poste de coupe</h2>

        <p style={styles.text}>
          Cette vue 3D sert à relier l’analyse vidéo YOLO + MMPose à l’implantation réelle :
          zone de prise, zone de dépose, surface de travail, circulation, profondeur
          d’atteinte et recommandations contextualisées.
        </p>
      </div>

      <div style={styles.viewerShell}>
        <div ref={mountRef} style={styles.viewer} />

        <div style={styles.overlay}>
          <strong>{status}</strong>
          <span>Fichier : /models/zone-coupe.glb</span>
          <span>Objets : {modelInfo.objects}</span>
          <span>Triangles : {modelInfo.triangles}</span>
          <span>Matériaux : {modelInfo.materials}</span>
        </div>
      </div>

      <div style={styles.analysisGrid}>
        <div style={styles.card}>
          <strong>Utilité ergonomique</strong>
          <span>
            Comprendre la relation entre la posture observée, la profondeur du plan de travail,
            les zones de prise/dépose et la circulation autour du poste.
          </span>
        </div>

        <div style={styles.card}>
          <strong>Mesures à relier</strong>
          <span>
            hauteur table, distance main-zone de prise, distance opérateur-surface,
            largeur utile, flux stockage → coupe → production.
          </span>
        </div>

        <div style={styles.card}>
          <strong>Recommandation contextualisée</strong>
          <span>
            Ne pas seulement corriger la posture : modifier la cause probable, comme la distance
            de prise, la hauteur ou l’organisation spatiale.
          </span>
        </div>
      </div>
    </section>
  );
}

const styles = {
  wrap: {
    marginTop: "26px",
    padding: "26px",
    borderRadius: "30px",
    background:
      "radial-gradient(circle at 10% 10%, rgba(34,211,238,0.16), transparent 32%), radial-gradient(circle at 90% 20%, rgba(132,204,22,0.12), transparent 32%), rgba(15,23,42,0.94)",
    border: "1px solid rgba(255,255,255,0.14)",
    color: "#eaf6ff",
  },
  header: {
    maxWidth: "980px",
    marginBottom: "18px",
  },
  kicker: {
    display: "inline-flex",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(34,211,238,0.12)",
    border: "1px solid rgba(34,211,238,0.26)",
    color: "#a5f3fc",
    fontSize: "12px",
    fontWeight: 950,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  title: {
    margin: "14px 0 8px",
    fontSize: "clamp(26px, 3vw, 44px)",
    lineHeight: 1,
    letterSpacing: "-0.04em",
  },
  text: {
    color: "#cbd5e1",
    lineHeight: 1.7,
    fontSize: "15px",
  },
  viewerShell: {
    position: "relative",
    height: "560px",
    borderRadius: "24px",
    overflow: "hidden",
    background: "linear-gradient(135deg, #020617, #0f172a)",
    border: "1px solid rgba(255,255,255,0.12)",
  },
  viewer: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    left: "16px",
    bottom: "16px",
    padding: "14px",
    borderRadius: "18px",
    background: "rgba(2,6,23,0.78)",
    border: "1px solid rgba(255,255,255,0.14)",
    backdropFilter: "blur(12px)",
    display: "grid",
    gap: "5px",
    color: "#dbeafe",
    fontSize: "13px",
    maxWidth: "360px",
  },
  analysisGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "12px",
    marginTop: "14px",
  },
  card: {
    padding: "15px",
    borderRadius: "18px",
    background: "rgba(2,6,23,0.62)",
    border: "1px solid rgba(255,255,255,0.10)",
    display: "grid",
    gap: "7px",
    color: "#cbd5e1",
    lineHeight: 1.55,
  },
};