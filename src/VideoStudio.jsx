
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function VideoStudio() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("Photorealistic");
  const [ratio, setRatio] = useState("9:16");
  const [resolution, setResolution] = useState("720p");
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [sceneTitle, setSceneTitle] = useState("Your 3D world");
  const [generated, setGenerated] = useState(false);

  const ratioSizes = {
    "9:16": [9, 16],
    "16:9": [16, 9],
    "1:1": [1, 1]
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9aa9b4");
    scene.fog = new THREE.Fog("#9aa9b4", 45, 180);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 500);
    camera.position.set(0, 8, 25);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.HemisphereLight(0xc8d9e8, 0x49372b, 1.7);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffe0b0, 3.2);
    sun.position.set(-15, 25, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -50;
    sun.shadow.camera.right = 50;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -50;
    scene.add(sun);

    const fillLight = new THREE.DirectionalLight(0x9bcaff, 0.7);
    fillLight.position.set(15, 8, -15);
    scene.add(fillLight);

    const world = new THREE.Group();
    scene.add(world);

    let dragon = null;
    let wingLeft = null;
    let wingRight = null;
    let animationId;
    let running = true;
    let elapsed = 0;

    function mat(color, roughness = 0.75, metalness = 0) {
      return new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness
      });
    }

    function mesh(parent, geometry, material, position, scale) {
      const obj = new THREE.Mesh(geometry, material);
      obj.position.set(...position);
      if (scale) obj.scale.set(...scale);
      obj.castShadow = true;
      obj.receiveShadow = true;
      parent.add(obj);
      return obj;
    }

    function clearWorld() {
      while (world.children.length) {
        const child = world.children[0];
        world.remove(child);
        child.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const materials = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            materials.forEach(m => m.dispose());
          }
        });
      }
      dragon = null;
      wingLeft = null;
      wingRight = null;
    }

    function createGround(color) {
      const ground = mesh(
        world,
        new THREE.PlaneGeometry(260, 260),
        mat(color, 0.95),
        [0, -1.5, 0]
      );
      ground.rotation.x = -Math.PI / 2;
    }

    function createCity(realistic) {
      createGround(realistic ? "#353b42" : "#394653");

      const road = mesh(
        world,
        new THREE.PlaneGeometry(18, 190),
        mat("#20252b", 0.9),
        [0, -1.43, -25]
      );
      road.rotation.x = -Math.PI / 2;

      const colors = realistic
        ? ["#68727c", "#777d82", "#3d4b59", "#82786d"]
        : ["#536477", "#8c9aa5", "#374c65", "#746a64"];

      const buildingMaterials = colors.map(c => mat(c, realistic ? 0.92 : 0.65, 0.08));
      const windowMaterial = new THREE.MeshStandardMaterial({
        color: "#ffcc83",
        emissive: "#c47a26",
        emissiveIntensity: 0.5,
        roughness: 0.4
      });

      for (let i = 0; i < 75; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (12 + Math.random() * 34);
        const z = -75 + Math.random() * 140;
        const h = 6 + Math.random() * 25;
        const w = 3 + Math.random() * 7;
        const d = 3 + Math.random() * 7;

        mesh(
          world,
          new THREE.BoxGeometry(w, h, d),
          buildingMaterials[i % buildingMaterials.length],
          [x, h / 2 - 1.5, z]
        );

        if (i < 40) {
          for (let y = 0; y < Math.min(6, Math.floor(h / 3)); y++) {
            for (let j = 0; j < 2; j++) {
              mesh(
                world,
                new THREE.BoxGeometry(0.65, 0.8, 0.08),
                windowMaterial,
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
    }

    function createForest(realistic) {
      createGround("#31503a");

      const trunkMat = mat("#59402c", 0.98);
      const leafMats = [
        mat("#1e4a31", 0.95),
        mat("#285b36", 0.95),
        mat("#173c29", 0.95)
      ];

      for (let i = 0; i < 85; i++) {
        const x = (Math.random() - 0.5) * 110;
        const z = (Math.random() - 0.5) * 130;
        const h = 4 + Math.random() * 7;
        const radius = realistic ? 2.1 : 1.6;

        mesh(
          world,
          new THREE.CylinderGeometry(0.25, 0.5, h, 10),
          trunkMat,
          [x, h / 2 - 1.5, z]
        );

        mesh(
          world,
          new THREE.SphereGeometry(radius, 12, 10),
          leafMats[i % leafMats.length],
          [x, h * 0.75 - 0.3, z],
          [1, 1.25, 1]
        );
      }
    }

    function createDragon(realistic) {
      const group = new THREE.Group();

      const skin = mat(
        realistic ? "#244b3d" : "#176d50",
        realistic ? 0.88 : 0.55,
        realistic ? 0 : 0.15
      );
      const belly = mat("#9a9271", 0.9);
      const hornMat = mat("#c8b99a", 0.8);
      const wingMat = new THREE.MeshStandardMaterial({
        color: realistic ? "#19382e" : "#123f38",
        roughness: 0.95,
        side: THREE.DoubleSide
      });

      mesh(
        group,
        new THREE.SphereGeometry(1, 40, 32),
        skin,
        [0, 0, 0],
        [2.2, 1, 1]
      );

      mesh(
        group,
        new THREE.SphereGeometry(1, 32, 24),
        belly,
        [0, -0.35, 0.2],
        [1.8, 0.55, 0.85]
      );

      const neck = mesh(
        group,
        new THREE.CylinderGeometry(0.38, 0.75, 2.3, 24),
        skin,
        [1.7, 0.65, 0]
      );
      neck.rotation.z = -0.8;

      mesh(
        group,
        new THREE.SphereGeometry(0.72, 32, 24),
        skin,
        [2.7, 1.45, 0],
        [1.05, 0.72, 0.72]
      );

      mesh(
        group,
        new THREE.SphereGeometry(0.42, 24, 20),
        skin,
        [3.25, 1.2, 0],
        [1.1, 0.45, 0.55]
      );

      const eyeMat = new THREE.MeshStandardMaterial({
        color: "#ffcf38",
        emissive: "#9d5100",
        emissiveIntensity: 0.55
      });

      [-1, 1].forEach(side => {
        mesh(
          group,
          new THREE.SphereGeometry(0.13, 20, 16),
          eyeMat,
          [2.95, 1.72, side * 0.58]
        );

        const horn = mesh(
          group,
          new THREE.ConeGeometry(0.22, 0.85, 12),
          hornMat,
          [2.35, 2.05, side * 0.4]
        );
        horn.rotation.z = -0.35;
        horn.rotation.x = side * 0.2;
      });

      for (let i = 0; i < 12; i++) {
        const radius = 0.55 * (1 - i / 13);
        const segment = mesh(
          group,
          new THREE.SphereGeometry(1, 20, 16),
          skin,
          [-2.1 - i * 0.48, -0.1 - i * 0.025, 0],
          [0.65, radius, radius]
        );
        segment.rotation.z = -0.08 * i;
      }

      [-1, 1].forEach(side => {
        [-1.25, 1.2].forEach(x => {
          const leg = mesh(
            group,
            new THREE.CylinderGeometry(0.22, 0.32, 1.1, 16),
            skin,
            [x, -0.85, side * 0.65]
          );
          leg.rotation.z = x < 0 ? -0.15 : 0.2;

          mesh(
            group,
            new THREE.SphereGeometry(0.28, 20, 16),
            skin,
            [x + 0.08, -1.35, side * 0.65],
            [0.65, 0.35, 0.55]
          );
        });
      });

      function makeWing(side) {
        const pivot = new THREE.Group();
        pivot.position.set(0.1, 0.65, side * 0.65);
        group.add(pivot);

        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(-0.3, 3.8);
        shape.lineTo(1.4, 3.1);
        shape.lineTo(2.9, 1.1);
        shape.lineTo(1.4, 1.7);
        shape.closePath();

        const wing = new THREE.Mesh(
          new THREE.ShapeGeometry(shape, 16),
          wingMat
        );
        wing.scale.set(1, 1, 0.12);
        wing.position.z = side * 0.15;
        wing.castShadow = true;
        pivot.add(wing);

        const boneMat = mat("#35634f", 0.9);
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
            new THREE.CylinderGeometry(0.045, 0.07, a.distanceTo(b), 10),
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
      group.scale.setScalar(realistic ? 1.35 : 1.15);
      world.add(group);
      dragon = group;
    }

    function buildScene(spec = {}) {
      clearWorld();

      const description = String(spec.environment || "city").toLowerCase();
      const time = String(spec.timeOfDay || "sunset").toLowerCase();

      const forest = description.includes("forest") ||
        description.includes("jungle");

      if (forest) createForest(true);
      else createCity(true);

      createDragon(true);

      if (time.includes("night")) {
        scene.background = new THREE.Color("#071426");
        scene.fog.color.set("#071426");
        sun.intensity = 0.45;
        ambient.intensity = 0.65;
      } else if (time.includes("sunrise") || time.includes("sunset")) {
        scene.background = new THREE.Color("#c58b70");
        scene.fog.color.set("#c58b70");
        sun.color.set("#ffb36b");
        sun.intensity = 3.1;
        ambient.intensity = 1.2;
      } else {
        scene.background = new THREE.Color("#82b9dc");
        scene.fog.color.set("#82b9dc");
        sun.color.set("#fff1d0");
        sun.intensity = 3;
        ambient.intensity = 1.8;
      }

      camera.position.set(0, 8, 25);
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
      renderer.setSize(width, height, false);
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

          if (wingLeft) {
            wingLeft.rotation.x = -0.25 + Math.sin(elapsed * 5) * 0.65;
          }
          if (wingRight) {
            wingRight.rotation.x = 0.25 - Math.sin(elapsed * 5) * 0.65;
          }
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

  useEffect(() => {
    if (engineRef.current) {
      const renderer = engineRef.current.renderer;
      const container = mountRef.current;

      if (container) {
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width && height) {
          renderer.setSize(width, height, false);
        }
      }
    }
  }, [ratio]);

  async function generateScene() {
    if (!prompt.trim()) {
      setError("Please enter a scene prompt first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const fullPrompt = `
Create a ${style} 3D video scene.
Aspect ratio: ${ratio}.
Resolution preference: ${resolution}.
User scene: ${prompt}.
Visual requirements: detailed environment, natural lighting, realistic shadows,
cinematic camera, believable materials, natural movement.
Avoid childish cartoon appearance unless Cartoon style is selected.
      `.trim();

      const response = await fetch("/api/scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: fullPrompt })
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
      setError(err.message || "Something went wrong.");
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

    if (!renderer.domElement.captureStream || !window.MediaRecorder) {
      setError("Video recording is not supported in this browser.");
      return;
    }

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

      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `nexora-${ratio.replace(":", "x")}-${resolution}.webm`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      };

      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
      setError("");
    } catch {
      setError("Recording could not start in this browser.");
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
          <p>Create animated 3D scenes from your imagination.</p>
        </div>
        <div className="vs-status">● 3D ENGINE</div>
      </div>

      <div className="vs-workspace">
        <section className="vs-controls">
          <label>Describe your video</label>
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="A huge realistic dragon flying above a modern city at sunset, cinematic camera following the dragon..."
            rows={5}
          />

          <label className="vs-label">Visual style</label>
          <select value={style} onChange={e => setStyle(e.target.value)}>
            <option>Photorealistic</option>
            <option>Cinematic 3D</option>
            <option>Cartoon</option>
          </select>

          <label className="vs-label">Video aspect ratio</label>
          <div className="vs-ratios">
            {["9:16", "16:9", "1:1"].map(value => (
              <button
                key={value}
                className={ratio === value ? "selected" : ""}
                onClick={() => setRatio(value)}
              >
                <span className={`ratio-icon ratio-${value.replace(":", "-")}`} />
                {value}
                {value === "9:16" && <small>Reels</small>}
                {value === "16:9" && <small>YouTube</small>}
                {value === "1:1" && <small>Square</small>}
              </button>
            ))}
          </div>

          <label className="vs-label">Resolution</label>
          <select
            value={resolution}
            onChange={e => setResolution(e.target.value)}
          >
            <option>720p</option>
            <option>1080p</option>
          </select>

          <div className="vs-examples">
            <button onClick={() => setPrompt("A gigantic dragon flying above a modern city at sunset, cinematic aerial camera")}>
              Dragon over city
            </button>
            <button onClick={() => setPrompt("A realistic dragon flying above a dense tropical jungle at sunrise")}>
              Dragon in jungle
            </button>
            <button onClick={() => setPrompt("A dragon flying through a futuristic city at night, glowing skyscrapers")}>
              Night flight
            </button>
          </div>

          <button
            className="vs-generate"
            onClick={generateScene}
            disabled={loading}
          >
            {loading ? "Creating your scene..." : "✦ Generate 3D Scene"}
          </button>

          {error && <div className="vs-error">{error}</div>}

          <div className="vs-note">
            <strong>Rendering information</strong>
            <p>
              Groq interprets your prompt. Three.js renders and animates the
              procedural 3D scene in your browser. The selected style guides
              the scene instructions; it does not load a separate AI video model.
            </p>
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

          <div
            className="vs-canvas"
            ref={mountRef}
            style={{
              aspectRatio: ratioSizes[ratio].join(" / ")
            }}
          >
            {!generated && (
              <div className="vs-overlay">
                <div className="vs-orb">✦</div>
                <h3>Your 3D world starts here</h3>
                <p>Choose a style and ratio, then generate a scene.</p>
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
            Selected: {ratio} · {resolution} · {style} · WebM recording
          </p>
        </section>
      </div>

      <style>{`
        .vs-root {
          color: #f4f0e8;
          padding: 25px;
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
        .vs-workspace {
          display: grid;
          grid-template-columns: minmax(240px, .8fr) minmax(0, 1.5fr);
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
          margin-bottom: 10px;
          font-size: 13px;
        }
        .vs-controls .vs-label {
          margin-top: 18px;
        }
        .vs-controls textarea, .vs-controls select {
          width: 100%;
          box-sizing: border-box;
          background: #09090b;
          border: 1px solid #35353b;
          border-radius: 10px;
          padding: 13px;
          color: white;
          font: inherit;
          font-size: 13px;
          outline: none;
        }
        .vs-controls textarea {
          resize: vertical;
        }
        .vs-controls textarea:focus, .vs-controls select:focus {
          border-color: #c59b55;
        }
        .vs-ratios {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 7px;
        }
        .vs-ratios button {
          display: flex;
          align-items: center;
          flex-direction: column;
          gap: 6px;
          padding: 10px 4px;
          border: 1px solid #39393f;
          border-radius: 9px;
          background: #202024;
          color: #c7c2b8;
          font-size: 12px;
        }
        .vs-ratios button.selected {
          border-color: #d4ae69;
          background: #c9a45d18;
          color: #f0d18e;
        }
        .vs-ratios small {
          color: #999;
          font-size: 9px;
        }
        .ratio-icon {
          display: block;
          border: 2px solid currentColor;
          border-radius: 3px;
        }
        .ratio-9-16 { width: 13px; height: 23px; }
        .ratio-16-9 { width: 25px; height: 14px; }
        .ratio-1-1 { width: 19px; height: 19px; }
        .vs-examples {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin: 15px 0;
        }
        .vs-examples button {
          background: #222226;
          border: 1px solid #39393f;
          color: #c7c2b8;
          border-radius: 20px;
          padding: 7px 10px;
          font-size: 10px;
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
        .vs-generate:disabled { opacity: .6; }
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
          max-height: 620px;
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
        .vs-orb { font-size: 32px; color: #e5c17c; }
        .vs-overlay h3 { margin: 8px 0; font-size: 16px; }
        .vs-overlay p { font-size: 11px; color: #e0e0e0; }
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
        .vs-footnote { margin-bottom: 0; }
        @media (max-width: 850px) {
          .vs-workspace { grid-template-columns: 1fr; }
          .vs-root { padding: 15px; }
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
