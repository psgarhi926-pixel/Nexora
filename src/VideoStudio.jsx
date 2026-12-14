
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function VideoStudio() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [sceneTitle, setSceneTitle] = useState("Your 3D world");
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9bbbd0");
    scene.fog = new THREE.Fog("#9bbbd0", 35, 150);

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
    camera.position.set(0, 7, 22);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xc8e5ff, 0x49372b, 2);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffe0b0, 3);
    sun.position.set(-15, 25, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    let dragon = null;
    let wingLeft = null;
    let wingRight = null;
    let animationId = null;
    let running = true;
    let elapsed = 0;
    let currentEnvironment = "city";

    function material(color, roughness = 0.8, metalness = 0) {
      return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
      });
    }

    function addMesh(parent, geometry, mat, position, scale) {
      const mesh = new THREE.Mesh(geometry, mat);
      mesh.position.set(...position);
      if (scale) mesh.scale.set(...scale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function clearWorld() {
      while (world.children.length) {
        const child = world.children[0];
        world.remove(child);
        child.traverse?.((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
      dragon = null;
      wingLeft = null;
      wingRight = null;
    }

    function createGround(color = "#536b48") {
      const ground = addMesh(
        world,
        new THREE.PlaneGeometry(240, 240),
        material(color),
        [0, -1.5, 0]
      );
      ground.rotation.x = -Math.PI / 2;
    }

    function createCity() {
      createGround("#394653");

      const road = addMesh(
        world,
        new THREE.PlaneGeometry(18, 180),
        material("#20252b"),
        [0, -1.43, -25]
      );
      road.rotation.x = -Math.PI / 2;

      const buildingMat = [
        material("#536477", 0.65, 0.25),
        material("#8c9aa5", 0.6, 0.2),
        material("#374c65", 0.65, 0.2),
        material("#746a64", 0.8, 0.1)
      ];

      for (let i = 0; i < 65; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (12 + Math.random() * 28);
        const z = -65 + Math.random() * 120;
        const h = 5 + Math.random() * 24;
        const w = 3 + Math.random() * 7;
        const d = 3 + Math.random() * 7;

        const building = addMesh(
          world,
          new THREE.BoxGeometry(w, h, d),
          buildingMat[i % buildingMat.length],
          [x, h / 2 - 1.5, z]
        );

        // Window panels
        const windowMat = material("#f4c879", 0.3, 0.2);
        for (let y = 0; y < Math.min(5, Math.floor(h / 3)); y++) {
          for (let j = 0; j < 2; j++) {
            addMesh(
              world,
              new THREE.BoxGeometry(0.65, 0.8, 0.08),
              windowMat,
              [
                x + (j - 0.5) * (w * 0.45),
                y * 2.5 + 1,
                z + d / 2 + 0.05
              ]
            );
          }
        }
      }
    }

    function createForest() {
      createGround("#315b36");
      const trunkMat = material("#65452c");
      const leafMat = material("#1b713c");

      for (let i = 0; i < 75; i++) {
        const x = (Math.random() - 0.5) * 100;
        const z = (Math.random() - 0.5) * 120;
        const h = 3 + Math.random() * 5;

        addMesh(
          world,
          new THREE.CylinderGeometry(0.25, 0.4, h, 7),
          trunkMat,
          [x, h / 2 - 1.5, z]
        );

        addMesh(
          world,
          new THREE.ConeGeometry(1.5 + Math.random(), h * 0.65, 8),
          leafMat,
          [x, h * 0.75 - 0.3, z]
        );
      }
    }

    function createDragon() {
      const group = new THREE.Group();
      const scales = material("#176d50", 0.55, 0.15);
      const belly = material("#a9a16a");
      const wingMat = new THREE.MeshStandardMaterial({
        color: "#123f38",
        roughness: 0.7,
        side: THREE.DoubleSide
      });
      const hornMat = material("#d8c7a0");

      // Main body
      addMesh(
        group,
        new THREE.SphereGeometry(1, 24, 16),
        scales,
        [0, 0, 0],
        [2.2, 1, 1]
      );

      // Belly
      addMesh(
        group,
        new THREE.SphereGeometry(1, 18, 12),
        belly,
        [0, -0.35, 0.2],
        [1.8, 0.55, 0.85]
      );

      // Neck and head
      const neck = addMesh(
        group,
        new THREE.CylinderGeometry(0.38, 0.75, 2.3, 12),
        scales,
        [1.7, 0.65, 0]
      );
      neck.rotation.z = -0.8;

      addMesh(
        group,
        new THREE.SphereGeometry(0.72, 20, 16),
        scales,
        [2.7, 1.45, 0],
        [1.05, 0.72, 0.72]
      );

      addMesh(
        group,
        new THREE.SphereGeometry(0.42, 16, 12),
        scales,
        [3.25, 1.2, 0],
        [1.1, 0.45, 0.55]
      );

      // Eyes
      const eyeMat = new THREE.MeshStandardMaterial({
        color: "#ffd52b",
        emissive: "#a86b00",
        emissiveIntensity: 0.7
      });

      [-1, 1].forEach((side) => {
        addMesh(
          group,
          new THREE.SphereGeometry(0.13, 12, 10),
          eyeMat,
          [2.95, 1.72, side * 0.58]
        );

        const horn = addMesh(
          group,
          new THREE.ConeGeometry(0.22, 0.85, 8),
          hornMat,
          [2.35, 2.05, side * 0.4]
        );
        horn.rotation.z = -0.35;
        horn.rotation.x = side * 0.2;
      });

      // Long tail segments
      for (let i = 0; i < 9; i++) {
        const radius = 0.55 * (1 - i / 10);
        const segment = addMesh(
          group,
          new THREE.SphereGeometry(1, 12, 10),
          scales,
          [-2.1 - i * 0.55, -0.1 - i * 0.035, 0],
          [0.7, radius, radius]
        );
        segment.rotation.z = -0.08 * i;
      }

      // Four legs and claws
      [-1, 1].forEach((side) => {
        [-1.25, 1.2].forEach((x) => {
          const leg = addMesh(
            group,
            new THREE.CylinderGeometry(0.22, 0.32, 1.1, 10),
            scales,
            [x, -0.85, side * 0.65]
          );
          leg.rotation.z = x < 0 ? -0.15 : 0.2;

          addMesh(
            group,
            new THREE.SphereGeometry(0.28, 12, 10),
            scales,
            [x + 0.08, -1.35, side * 0.65],
            [0.65, 0.35, 0.55]
          );
        });
      });

      // Wing pivots and membranes
      function makeWing(side) {
        const pivot = new THREE.Group();
        pivot.position.set(0.1, 0.65, side * 0.65);
        pivot.rotation.x = side * 0.15;
        group.add(pivot);

        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(-0.3, 3.8);
        shape.lineTo(1.4, 3.1);
        shape.lineTo(2.9, 1.1);
        shape.lineTo(1.4, 1.7);
        shape.lineTo(0, 0);

        const wing = new THREE.Mesh(
          new THREE.ShapeGeometry(shape, 12),
          wingMat
        );
        wing.scale.set(1, 1, 0.12);
        wing.position.z = side * 0.15;
        wing.castShadow = true;
        pivot.add(wing);

        const boneMat = material("#387d62");
        const points = [
          [0, 0, 0],
          [-0.3, 3.8, 0],
          [1.4, 3.1, 0],
          [2.9, 1.1, 0],
          [1.4, 1.7, 0]
        ];

        for (let i = 1; i < points.length; i++) {
          const a = new THREE.Vector3(...points[0]);
          const b = new THREE.Vector3(...points[i]);
          const bone = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.07, a.distanceTo(b), 7),
            boneMat
          );
          bone.position.copy(a).add(b).multiplyScalar(0.5);
          bone.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0),
            b.clone().sub(a).normalize()
          );
          pivot.add(bone);
        }
        return pivot;
      }

      wingLeft = makeWing(-1);
      wingRight = makeWing(1);

      group.position.set(-1, 8, -2);
      group.scale.setScalar(1.15);
      world.add(group);
      dragon = group;
    }

    function buildScene(spec = {}) {
      clearWorld();

      const env = String(spec.environment || "city").toLowerCase();
      currentEnvironment = env;

      if (env.includes("forest") || env.includes("jungle")) {
        createForest();
      } else {
        createCity();
      }

      createDragon();

      const time = String(spec.timeOfDay || "sunset").toLowerCase();
      if (time.includes("night")) {
        scene.background = new THREE.Color("#071426");
        scene.fog.color.set("#071426");
        sun.intensity = 0.5;
        ambient.intensity = 0.65;
      } else if (time.includes("sunrise") || time.includes("sunset")) {
        scene.background = new THREE.Color("#d78c65");
        scene.fog.color.set("#d78c65");
        sun.color.set("#ffb36b");
        sun.intensity = 3.2;
        ambient.intensity = 1.3;
      } else {
        scene.background = new THREE.Color("#82b9dc");
        scene.fog.color.set("#82b9dc");
        sun.color.set("#fff1d0");
        sun.intensity = 3;
        ambient.intensity = 2;
      }

      camera.position.set(0, 8, 23);
      camera.lookAt(0, 6, 0);
    }

    buildScene();

    function resize() {
      if (!mountRef.current) return;
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(mountRef.current);
    resize();

    const clock = new THREE.Clock();

    function animate() {
      animationId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.04);

      if (running) {
        elapsed += delta;
        if (dragon) {
          dragon.position.x = Math.sin(elapsed * 0.35) * 4;
          dragon.position.y = 8 + Math.sin(elapsed * 2.2) * 0.45;
          dragon.rotation.z = Math.sin(elapsed * 0.6) * 0.06;
          dragon.rotation.y = Math.sin(elapsed * 0.25) * 0.2;

          if (wingLeft) wingLeft.rotation.x = -0.25 + Math.sin(elapsed * 5) * 0.65;
          if (wingRight) wingRight.rotation.x = 0.25 - Math.sin(elapsed * 5) * 0.65;
        }
        camera.position.x = Math.sin(elapsed * 0.15) * 1.2;
      }

      renderer.render(scene, camera);
    }

    animate();

    engineRef.current = {
      buildScene,
      renderer,
      pause: () => { running = false; },
      play: () => { running = true; }
    };

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      clearWorld();
      engineRef.current = null;
    };
  }, []);

  async function generateScene() {
    if (!prompt.trim()) {
      setError("Please enter a scene prompt first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.scene) {
        throw new Error(data.error || "Scene generation failed.");
      }

      engineRef.current?.buildScene(data.scene);
      setSceneTitle(data.scene.title || "Your generated world");
      setGenerated(true);
      setPlaying(true);
      engineRef.current?.play();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function togglePlayback() {
    const next = !playing;
    setPlaying(next);
    if (next) engineRef.current?.play();
    else engineRef.current?.pause();
  }

  function startRecording() {
    const renderer = engineRef.current?.renderer;
    if (!renderer) return;

    const stream = renderer.domElement.captureStream(30);
    let mimeType = "video/webm";

    if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
      mimeType = "video/webm;codecs=vp9";
    } else if (MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
      mimeType = "video/webm;codecs=vp8";
    }

    try {
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "nexora-3d-video.webm";
        link.click();
        URL.revokeObjectURL(url);
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setError("Recording is not supported in this browser.");
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    setRecording(false);
  }

  return (
    <div className="vs-root">
      <div className="vs-heading">
        <div>
          <div className="vs-eyebrow">NEXORA CREATIVE LAB</div>
          <h1>3D Video Studio</h1>
          <p>Turn your imagination into an animated 3D world.</p>
        </div>
        <div className="vs-status">
          <span className="vs-status-dot" />
          3D ENGINE
        </div>
      </div>

      <div className="vs-workspace">
        <section className="vs-controls">
          <label htmlFor="vs-prompt">Describe your 3D scene</label>
          <textarea
            id="vs-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A giant dragon flying over a futuristic city at sunset, cinematic camera..."
            rows={5}
          />

          <div className="vs-examples">
            <button onClick={() => setPrompt("A giant dragon flying over a futuristic city at sunset, cinematic camera")}>
              Dragon over city
            </button>
            <button onClick={() => setPrompt("A giant dragon flying above a mysterious green jungle at sunrise")}>
              Dragon in jungle
            </button>
            <button onClick={() => setPrompt("A dragon flying through a dark futuristic city at night")}>
              Night flight
            </button>
          </div>

          <button
            className="vs-generate"
            onClick={generateScene}
            disabled={loading}
          >
            {loading ? "Creating your 3D world..." : "✦ Generate 3D Scene"}
          </button>

          {error && <div className="vs-error">{error}</div>}

          <div className="vs-note">
            <strong>How it works</strong>
            <p>Groq interprets your prompt. Three.js builds and animates a procedural 3D scene in your browser.</p>
          </div>
        </section>

        <section className="vs-preview-section">
          <div className="vs-preview-top">
            <div>
              <span className="vs-preview-label">LIVE PREVIEW</span>
              <h3>{sceneTitle}</h3>
            </div>
            <span className="vs-live">● LIVE</span>
          </div>

          <div className="vs-canvas" ref={mountRef}>
            {!generated && (
              <div className="vs-overlay">
                <div className="vs-orb">✦</div>
                <h3>Your 3D world starts here</h3>
                <p>Enter a prompt and generate your first scene.</p>
              </div>
            )}
          </div>

          <div className="vs-toolbar">
            <button onClick={togglePlayback}>
              {playing ? "Ⅱ Pause" : "▶ Play"}
            </button>

            {!recording ? (
              <button className="vs-record" onClick={startRecording}>
                ● Record video
              </button>
            ) : (
              <button className="vs-stop" onClick={stopRecording}>
                ■ Stop & Download
              </button>
            )}
          </div>

          <p className="vs-footnote">
            Video export: WebM · 30 FPS · Recording captures the live preview.
          </p>
        </section>
      </div>

      <style>{`
        .vs-root {
          color: #f4f0e8;
          padding: 28px;
          width: 100%;
          box-sizing: border-box;
          min-height: 100%;
          background: #0b0b0d;
        }
        .vs-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 25px;
        }
        .vs-eyebrow, .vs-preview-label {
          color: #d5ad65;
          font-size: 10px;
          letter-spacing: 2px;
          font-weight: 800;
        }
        .vs-heading h1 {
          font-size: clamp(25px, 4vw, 34px);
          margin: 8px 0;
        }
        .vs-heading p {
          color: #92929b;
          margin: 0;
          font-size: 13px;
        }
        .vs-status {
          border: 1px solid #34302a;
          color: #d6bd8e;
          padding: 9px 12px;
          border-radius: 30px;
          font-size: 10px;
          white-space: nowrap;
        }
        .vs-status-dot {
          display: inline-block;
          width: 7px;
          height: 7px;
          background: #56cf8a;
          border-radius: 50%;
          margin-right: 6px;
        }
        .vs-workspace {
          display: grid;
          grid-template-columns: minmax(240px, 0.8fr) minmax(0, 1.5fr);
          gap: 20px;
          align-items: start;
        }
        .vs-controls, .vs-preview-section {
          background: #141417;
          border: 1px solid #29292e;
          border-radius: 15px;
          padding: 18px;
          min-width: 0;
        }
        .vs-controls label {
          display: block;
          font-weight: 700;
          margin-bottom: 12px;
          font-size: 13px;
        }
        .vs-controls textarea {
          width: 100%;
          box-sizing: border-box;
          background: #09090b;
          border: 1px solid #35353b;
          border-radius: 10px;
          padding: 13px;
          color: white;
          font: inherit;
          font-size: 13px;
          resize: vertical;
          outline: none;
        }
        .vs-controls textarea:focus {
          border-color: #c59b55;
        }
        .vs-examples {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin: 12px 0 16px;
        }
        .vs-examples button {
          background: #222226;
          border: 1px solid #39393f;
          color: #c7c2b8;
          border-radius: 20px;
          padding: 7px 10px;
          font-size: 10px;
          cursor: pointer;
        }
        .vs-generate {
          width: 100%;
          border: 0;
          border-radius: 9px;
          padding: 13px;
          background: linear-gradient(100deg, #d6b16e, #a77b3d);
          color: #17120a;
          font-weight: 800;
          cursor: pointer;
        }
        .vs-generate:disabled {
          opacity: 0.6;
          cursor: wait;
        }
        .vs-error {
          color: #ff9292;
          font-size: 12px;
          margin-top: 12px;
        }
        .vs-note {
          margin-top: 22px;
          border-top: 1px solid #303036;
          padding-top: 15px;
        }
        .vs-note strong {
          font-size: 12px;
          color: #d8b574;
        }
        .vs-note p, .vs-footnote {
          color: #898992;
          font-size: 11px;
          line-height: 1.6;
        }
        .vs-preview-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          gap: 10px;
        }
        .vs-preview-top h3 {
          font-size: 14px;
          margin: 6px 0 0;
        }
        .vs-live {
          color: #65d59a;
          font-size: 10px;
        }
        .vs-canvas {
          width: 100%;
          height: clamp(270px, 42vw, 470px);
          position: relative;
          overflow: hidden;
          border-radius: 10px;
          background: #162333;
        }
        .vs-canvas canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .vs-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          pointer-events: none;
          background: linear-gradient(transparent, rgba(0,0,0,.15));
        }
        .vs-orb {
          font-size: 32px;
          color: #e5c17c;
        }
        .vs-overlay h3 {
          margin: 8px 0;
          font-size: 16px;
        }
        .vs-overlay p {
          font-size: 11px;
          color: #e0e0e0;
        }
        .vs-toolbar {
          display: flex;
          gap: 9px;
          margin-top: 13px;
          flex-wrap: wrap;
        }
        .vs-toolbar button {
          background: #25252a;
          border: 1px solid #414148;
          border-radius: 8px;
          color: white;
          padding: 10px 13px;
          cursor: pointer;
          font-size: 11px;
        }
        .vs-toolbar .vs-record {
          background: #4b2528;
          border-color: #824047;
        }
        .vs-toolbar .vs-stop {
          background: #8e3030;
          border-color: #b54c4c;
        }
        .vs-footnote {
          margin-bottom: 0;
        }
        @media (max-width: 850px) {
          .vs-workspace {
            grid-template-columns: 1fr;
          }
          .vs-root {
            padding: 16px;
          }
        }
        @media (max-width: 480px) {
          .vs-heading {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}
