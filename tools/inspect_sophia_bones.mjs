import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

globalThis.self = globalThis;

const modelPath = path.resolve("public/models/avatar_ergonomie.glb");
const outputTxt = path.resolve("public/models/sophia-bones.txt");
const outputJson = path.resolve("public/models/sophia-bones.json");

const file = fs.readFileSync(modelPath);
const arrayBuffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);

const loader = new GLTFLoader();

loader.parse(
  arrayBuffer,
  "",
  (gltf) => {
    const bones = [];
    const skinnedMeshes = [];

    gltf.scene.traverse((obj) => {
      if (obj.isBone) {
        bones.push({
          name: obj.name || "(no-name)",
          parent: obj.parent?.name || null,
          children: obj.children?.map((c) => c.name).filter(Boolean) || [],
          position: {
            x: Number(obj.position.x.toFixed(4)),
            y: Number(obj.position.y.toFixed(4)),
            z: Number(obj.position.z.toFixed(4)),
          },
        });
      }

      if (obj.isSkinnedMesh) {
        skinnedMeshes.push({
          name: obj.name || "(no-name)",
          skeletonBones: obj.skeleton?.bones?.map((b) => b.name) || [],
        });
      }
    });

    const uniqueBones = Array.from(
      new Map(bones.map((b) => [b.name, b])).values()
    );

    const lines = [];
    lines.push("=== SOPHIA BONES ===");
    lines.push(`Model: ${modelPath}`);
    lines.push(`Bones count: ${uniqueBones.length}`);
    lines.push("");

    uniqueBones.forEach((b, i) => {
      lines.push(`${String(i + 1).padStart(3, "0")} - ${b.name}`);
      lines.push(`      parent: ${b.parent || "-"}`);
      if (b.children.length) lines.push(`      children: ${b.children.join(", ")}`);
    });

    lines.push("");
    lines.push("=== SKINNED MESHES ===");
    skinnedMeshes.forEach((m, i) => {
      lines.push(`${i + 1}. ${m.name}`);
      lines.push(`   bones: ${m.skeletonBones.join(", ")}`);
    });

    fs.writeFileSync(outputTxt, lines.join("\n"), "utf8");
    fs.writeFileSync(
      outputJson,
      JSON.stringify({ bones: uniqueBones, skinnedMeshes }, null, 2),
      "utf8"
    );

    console.log(lines.join("\n"));
    console.log("");
    console.log("OK saved:");
    console.log(outputTxt);
    console.log(outputJson);
  },
  (error) => {
    console.error("FAILED TO LOAD GLB:", error);
    process.exit(1);
  }
);
