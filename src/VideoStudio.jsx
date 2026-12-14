
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function VideoStudio() {
  const mountRef = useRef(null);
  const engineRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [action, setAction] = useState("walk");
  const [environment, setEnvironment] = useState("city");
  const [playing, setPlaying] = useState(true);
  const [recording, setRecording] = useState(false);
  const [caption, setCaption] = useState("THE ADVENTURE BEGINS");

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9bc7df");
    scene.fog = new THREE.Fog("#9bc7df", 18, 55);

    const camera = new THREE.PerspectiveCamera(
      45, 1, 0.1, 100
    );
    camera.position.set(0, 3.5, 10);
    camera.lookAt(0, 1.3, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#ffffff", "#667788", 2));

    const sun = new THREE.DirectionalLight("#ffffff", 2.5);
    sun.position.set(-5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const character = new THREE.Group();
    scene.add(character);

    const skin = new THREE.MeshStandardMaterial({ color: "#e8ad82" });
    const shirt = new THREE.MeshStandardMaterial({ color: "#e7a52f" });
    const pants = new THREE.MeshStandardMaterial({ color: "#273b61" });
    const shoes = new THREE.MeshStandardMaterial({ color: "#292929" });
    const white = new THREE.MeshStandardMaterial({ color: "#ffffff" });
    const black = new THREE.MeshStandardMaterial({ color: "#171717" });

    function sphere(parent, x, y, z, sx, sy, sz, material) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, 20, 16), material
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function limb(parent, material, length, radius) {
      const pivot = new THREE.Group();
      parent.add(pivot);

      const mesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(radius, length, 4, 8),
        material
      );
      mesh.position.y = -length / 2;
      mesh.castShadow = true;
      pivot.add(mesh);

      return pivot;
    }

    // Body
    sphere(character, 0, 1.55, 0, 0.48, 0.65, 0.3, shirt);
    sphere(character, 0, 2.48, 0, 0.39, 0.42, 0.34, skin);

    // Hair
    sphere(character, 0, 2.76, -0.015, 0.4, 0.2, 0.36, black);

    // Eyes
    sphere(character, -0.14, 2.52, 0.3, 0.055, 0.07, 0.035, white);
    sphere(character, 0.14, 2.52, 0.3, 0.055, 0.07, 0.035, white);
    sphere(character, -0.14, 2.52, 0.333, 0.023, 0.035, 0.015, black);
    sphere(character, 0.14, 2.52, 0.333, 0.023, 0.035, 0.015, black);

    // Nose and smile
    sphere(character, 0, 2.42, 0.34, 0.045, 0.055, 0.05, skin);

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.095, 0.012, 8, 20, Math.PI),
      black
    );
    smile.position.set(0, 2.36, 0.32);
    smile.rotation.z = Math.PI;
    character.add(smile);

    // Arms
    const leftArm = limb(character, skin, 0.62, 0.13);
    leftArm.position.set(-0.57, 1.95, 0);

    const rightArm = limb(character, skin, 0.62, 0.13);
    rightArm.position.set(0.57, 1.95, 0);

    // Legs
    const leftLeg = limb(character, pants, 0.72, 0.17);
    leftLeg.position.set(-0.23, 1.05, 0);

    const rightLeg = limb(character, pants, 0.72, 0.17);
    rightLeg.position.set(0.23, 1.05, 0);

    sphere(character, -0.23, 0.12, 0.13, 0.19, 0.12, 0.3, shoes);
    sphere(character, 0.23, 0.12, 0.13, 0.19, 0.12, 0.3, shoes);

    // Ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({ color: "#668b55" })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    scene.add(ground);

    const world = new THREE.Group();
    scene.add(world);

    // Trees
    function makeTree(x, z) {
      const tree = new THREE.Group();
      tree.position.set(x, 0, z);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.18, 1.5, 8),
        new THREE.MeshStandardMaterial({ color: "#68432a" })
      );
      trunk.position.y = 0.75;
      trunk.castShadow = true;
      tree.add(trunk);

      const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#397b45" })
      );
      leaves.position.y = 1.9;
      leaves.castShadow = true;
      tree.add(leaves);

      world.add(tree);
    }

    // Buildings
    function makeBuilding(x, z, height, color) {
      const building = new THREE.Mesh(
        new THREE.BoxGeometry(2, height, 1.8),
        new THREE.MeshStandardMaterial({ color })
      );
      building.position.set(x, height / 2, z);
      building.castShadow = true;
      world.add(building);

      for (let y = 0.8; y < height - 0.3; y += 1) {
        for (let wx of [-0.5, 0.5]) {
          const windowMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.35, 0.035),
            new THREE.MeshStandardMaterial({
              color: "#f7d78b",
              emissive: "#8b642b",
              emissiveIntensity: 0.15
            })
          );
          windowMesh.position.set(x + wx, y, z + 0.92);
          world.add(windowMesh);
        }
      }
    }

    function rebuildWorld(type) {
      while (world.children.length) {
        const child = world.children[0];
        world.remove(child);
        child.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
      }

      if (type === "city") {
        scene.background.set("#91bddd");
        scene.fog.color.set("#91bddd");

        makeBuilding(-5, -5, 5, "#b77e65");
        makeBuilding(-2.5, -7, 7, "#8496a9");
        makeBuilding(3, -6, 6, "#c9a17b");
        makeBuilding(6, -8, 8, "#8193a7");
        makeTree(-7, 2);
        makeTree(7, 1);
      } else {
        scene.background.set("#a5d5ee");
        scene.fog.color.set("#a5d5ee");

        makeTree(-4, -3);
        makeTree(-2, -5);
        makeTree(4, -4);
        makeTree(7, -2);
        makeBuilding(-7, -7, 3, "#d2a36c");
        makeBuilding(6, -8, 3, "#d2a36c");
      }
    }

    rebuildWorld("city");

    const clock = new THREE.Clock();
    let frameId;
    let elapsed = 0;

    function animate() {
      frameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.05);
      if (engineRef.current?.playing) elapsed += delta;

      const t = elapsed;
      const speed = action === "run" ? 10 : 6;
      const moving = action !== "idle";

      if (engineRef.current?.playing) {
        const swing = moving ? Math.sin(t * speed) : 0;

        leftLeg.rotation.x = swing * (action === "run" ? 0.85 : 0.55);
        rightLeg.rotation.x = -swing * (action === "run" ? 0.85 : 0.55);

        leftArm.rotation.x = -swing * 0.55;
        rightArm.rotation.x = swing * 0.55;

        character.position.y = moving
          ? Math.abs(Math.sin(t * speed * 2)) * 0.07
          : 0;

        character.rotation.y = Math.sin(t * 0.5) * 0.06;
      }

      renderer.render(scene, camera);
    }

    engineRef.current = {
      renderer,
      scene,
      camera,
      playing: true,
      rebuildWorld
    };

    animate();

    function resize() {
      if (!container.clientWidth || !container.clientHeight) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();

      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }

      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach(m => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, [action]);

  useEffect(() => {
    engineRef.current?.rebuildWorld?.(environment);
  }, [environment]);

  function togglePlay() {
    const next = !playing;
    setPlaying(next);
    if (engineRef.current) engineRef.current.playing = next;
  }

  function startRecording() {
    const renderer = engineRef.current?.renderer;
    if (!renderer) return;

    if (!renderer.domElement.captureStream || !window.MediaRecorder) {
      alert("Is browser mein video recording supported nahi hai. Chrome ka latest version try karo.");
      return;
    }

    try {
      const stream = renderer.domElement.captureStream(30);
      const options = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? { mimeType: "video/webm;codecs=vp9" }
        : { mimeType: "video/webm" };

      const recorder = new MediaRecorder(stream, options);
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "nexora-3d-animation.webm";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        setRecording(false);
      };

      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (error) {
      alert("Recording start nahi ho paayi: " + error.message);
    }
  }

  function stopRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
  }

  const buttonStyle = {
    background: "#242424",
    color: "white",
    border: "1px solid #444",
    borderRadius: 9,
    padding: "11px 14px",
    fontSize: 14
  };

  return (
    <div style={{
      background: "#090909",
      color: "white",
      minHeight: "100vh",
      padding: 16,
      fontFamily: "Arial, sans-serif"
    }}>
      <h2 style={{ color: "#e8bd72", margin: "4px 0" }}>
        NEXORA 3D STUDIO
      </h2>
      <p style={{ color: "#999", fontSize: 13 }}>
        Create your own 3D cartoon animations
      </p>

      <div style={{
        height: "min(58vh, 490px)",
        minHeight: 280,
        border: "1px solid #70552e",
        borderRadius: 14,
        overflow: "hidden",
        position: "relative",
        background: "#91bddd"
      }}>
        <div
          ref={mountRef}
          style={{ width: "100%", height: "100%" }}
        />

        <div style={{
          position: "absolute",
          bottom: 12,
          left: 8,
          right: 8,
          textAlign: "center",
          color: "white",
          fontWeight: "bold",
          fontSize: 17,
          textShadow: "0 2px 5px black",
          pointerEvents: "none"
        }}>
          {caption}
        </div>
      </div>

      <div style={{ marginTop: 18, display: "grid", gap: 13 }}>
        <label style={{ color: "#e8bd72" }}>Animation</label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["idle", "walk", "run"].map(item => (
            <button key={item} onClick={() => setAction(item)}
              style={{
                ...buttonStyle,
                background: action === item ? "#8c642c" : "#242424"
              }}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>

        <label style={{ color: "#e8bd72" }}>3D Environment</label>
        <div style={{ display: "flex", gap: 8 }}>
          {["city", "village"].map(item => (
            <button key={item} onClick={() => setEnvironment(item)}
              style={{
                ...buttonStyle,
                background: environment === item ? "#8c642c" : "#242424"
              }}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>

        <label style={{ color: "#e8bd72" }}>Scene Caption</label>
        <input
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="Enter your scene caption"
          style={{
            padding: 12,
            borderRadius: 8,
            background: "#1b1b1b",
            color: "white",
            border: "1px solid #444"
          }}
        />

        <div style={{ display: "flex", gap: 9, flexWrap: "wrap" }}>
          <button onClick={togglePlay} style={buttonStyle}>
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>

          {!recording ? (
            <button onClick={startRecording}
              style={{
                ...buttonStyle,
                background: "#9d3030",
                border: "none"
              }}>
              ● Record Video
            </button>
          ) : (
            <button onClick={stopRecording}
              style={{
                ...buttonStyle,
                background: "#b52d2d",
                border: "none"
              }}>
              ■ Stop & Export
            </button>
          )}
        </div>

        <p style={{ color: "#888", fontSize: 12, lineHeight: 1.5 }}>
          Video WebM format mein export hoga. Recording ke dauran
          preview ko open rakho. Android par performance device ke
          GPU aur memory par depend karegi.
        </p>
      </div>
    </div>
  );
}
