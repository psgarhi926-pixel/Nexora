import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, AudioLines, Bell,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clapperboard,
  Clock3, Code2, Compass, Copy, Download, FileImage, Film, FolderOpen,
  Globe2, Image as ImageIcon, LayoutDashboard, Loader2, Menu, MessageCircle,
  MoreHorizontal, Paperclip, Plus, Search, Send, Settings, ShieldCheck,
  Sparkles, WandSparkles, X, Zap
} from "lucide-react";

const STORE = "nexora_ultra_workspace_v1";
const starter = [
  { id: "chat-" + Date.now(), title: "New conversation", messages: [], updated: Date.now() }
];

function ThreeBackdrop() {
  const mount = useRef(null);
  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let renderer, scene, camera, frame, knot, ring, particles;
    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(45, host.clientWidth / host.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 8);
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(host.clientWidth, host.clientHeight);
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      const gold = new THREE.MeshStandardMaterial({
        color: 0xc9a96e, metalness: 0.85, roughness: 0.24,
        emissive: 0x4a2d0c, emissiveIntensity: 0.22
      });
      knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.35, 0.035, 220, 12, 2, 5), gold);
      knot.position.set(2.25, 0.05, -1.5);
      knot.rotation.set(0.55, 0.25, 0);
      scene.add(knot);

      ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.05, 0.008, 8, 180),
        new THREE.MeshBasicMaterial({ color: 0x9b7845, transparent: true, opacity: 0.42 })
      );
      ring.position.copy(knot.position);
      ring.rotation.set(1.1, 0.4, 0.3);
      scene.add(ring);

      const count = 450;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      particles = new THREE.Points(geo, new THREE.PointsMaterial({
        color: 0xc7a36a, size: 0.018, transparent: true, opacity: 0.7
      }));
      scene.add(particles);

      scene.add(new THREE.AmbientLight(0xffffff, 0.7));
      const light = new THREE.PointLight(0xd5ad70, 5, 20);
      light.position.set(2, 3, 5);
      scene.add(light);

      const resize = () => {
        if (!host || !renderer) return;
        camera.aspect = host.clientWidth / Math.max(host.clientHeight, 1);
        camera.updateProjectionMatrix();
        renderer.setSize(host.clientWidth, host.clientHeight);
      };
      window.addEventListener("resize", resize);
      const animate = () => {
        frame = requestAnimationFrame(animate);
        knot.rotation.x += 0.0018;
        knot.rotation.y += 0.0025;
        ring.rotation.z += 0.0008;
        particles.rotation.y += 0.00012;
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", resize);
        geo.dispose(); particles.material.dispose(); gold.dispose();
        ring.geometry.dispose(); ring.material.dispose(); knot.geometry.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      };
    } catch (e) {
      console.warn("3D background unavailable:", e);
    }
  }, []);
  return <div className="nx-three" ref={mount} aria-hidden="true" />;
}

const initialChats = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "null");
    return Array.isArray(saved) && saved.length ? saved : starter;
  } catch { return starter; }
};

export default function App() {
  const [chats, setChats] = useState(initialChats);
  const [activeId, setActiveId] = useState(() => initialChats()[0]?.id);
  const [page, setPage] = useState("chat");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [imageStyle, setImageStyle] = useState("Cinematic");
  const [imageRatio, setImageRatio] = useState("1:1");
  const [videoMode, setVideoMode] = useState("Text to video");
  const [videoRatio, setVideoRatio] = useState("9:16");
  const [videoDuration, setVideoDuration] = useState("5 seconds");
  const [imagePrompt, setImagePrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [videoPrompt, setVideoPrompt] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const fileRef = useRef(null);
  const bottomRef = useRef(null);
  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const messages = activeChat?.messages || [];

  async function generateImage() {
    if (!imagePrompt.trim()) {
      setNotice("Please describe the image you want to create.");
      return;
    }
    setImageBusy(true);
    setGeneratedImage("");
    setNotice("");
    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${imagePrompt.trim()}. Visual style: ${imageStyle}.`
        })
      });
      const data = await response.json();
      if (!response.ok || !data.success || !data.image) {
        throw new Error(data.error || data.details || "Image generation failed.");
      }
      setGeneratedImage(data.image);
    } catch (error) {
      setNotice(error.message || "Could not generate image. Please try again.");
    } finally {
      setImageBusy(false);
    }
  }

  useEffect(() => {
    try { localStorage.setItem(STORE, JSON.stringify(chats)); } catch {
      setNotice("Chat storage is full. Remove large attachments to save more chats.");
    }
  }, [chats]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy, page]);

  const updateActive = (fn) => setChats(prev => prev.map(c => c.id === activeId ? fn(c) : c));
  const newChat = () => {
    const c = { id: "chat-" + Date.now(), title: "New conversation", messages: [], updated: Date.now() };
    setChats(prev => [c, ...prev]);
    setActiveId(c.id); setPage("chat"); setPrompt(""); setAttachment(null); setSidebarOpen(false);
  };
  const choosePage = (p) => { setPage(p); setSidebarOpen(false); setNotice(""); };

  const sendMessage = async () => {
    const text = prompt.trim();
    if ((!text && !attachment) || busy) return;
    const userMessage = { role: "user", content: text || "Please look at this image.", image: attachment?.data || null };
    const next = [...messages, userMessage];
    const title = text ? text.slice(0, 34) : "Image conversation";
    updateActive(c => ({ ...c, title: c.messages.length ? c.title : title, messages: next, updated: Date.now() }));
    setPrompt(""); setAttachment(null); setBusy(true);
    try {
      const payload = next.map(m => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: payload })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "The assistant could not respond.");
      updateActive(c => ({ ...c, messages: [...c.messages, { role: "assistant", content: data.reply || "I couldn't generate a response." }], updated: Date.now() }));
    } catch (err) {
      updateActive(c => ({ ...c, messages: [...c.messages, { role: "assistant", content: "I couldn't connect right now. " + err.message }], updated: Date.now() }));
    } finally { setBusy(false); }
  };

  const attachFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setNotice("Please choose an image file."); return; }
    if (file.size > 3 * 1024 * 1024) { setNotice("Please use an image smaller than 3 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setAttachment({ name: file.name, data: reader.result });
    reader.readAsDataURL(file);
  };

  const nav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
    { id: "chat", label: "Nexora Chat", icon: MessageCircle, group: "WORKSPACE" },
    { id: "image", label: "Image Studio", icon: ImageIcon, group: "CREATE" },
    { id: "video", label: "Video & Motion", icon: Clapperboard, group: "CREATE" },
    { id: "code", label: "Code Assistant", icon: Code2, group: "CREATE" }
  ];
  const pageTitles = { overview: "Your creative command center", chat: "Nexora Chat", image: "AI Image Studio", video: "Video & Motion Studio", code: "Code Assistant" };

  return (
    <div className="nx-app">
      <style>{styles}</style>
      <ThreeBackdrop />
      <div className="nx-grain" />
      <aside className={`nx-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="nx-brand">
          <div className="nx-brand-mark"><Sparkles size={20}/></div>
          <div><div className="nx-brand-name">NEXORA<span>AI</span></div><div className="nx-brand-sub">INTELLIGENCE, REIMAGINED</div></div>
          <button className="nx-icon-btn nx-close-side" onClick={() => setSidebarOpen(false)}><X size={18}/></button>
        </div>
        <button className="nx-new-chat" onClick={newChat}><Plus size={17}/> <span>New conversation</span><kbd>⌘ K</kbd></button>
        {["WORKSPACE", "CREATE"].map(group => <div className="nx-nav-group" key={group}>
          <div className="nx-nav-label">{group}</div>
          {nav.filter(n => n.group === group).map(n => {
            const Icon = n.icon;
            return <button key={n.id} className={`nx-nav-item ${page === n.id ? "active" : ""}`} onClick={() => choosePage(n.id)}>
              <Icon size={17}/><span>{n.label}</span>{n.id === "image" && <span className="nx-nav-dot"/>}
            </button>;
          })}
        </div>)}
        <div className="nx-side-divider"/>
        <div className="nx-nav-label nx-history-label">RECENT ACTIVITY</div>
        <div className="nx-history">
          {chats.slice(0, 8).map(c => <button key={c.id} className={`nx-history-item ${c.id === activeId && page === "chat" ? "selected" : ""}`} onClick={() => { setActiveId(c.id); choosePage("chat"); }}>
            <MessageCircle size={14}/><span>{c.title || "New conversation"}</span>
          </button>)}
        </div>
        <div className="nx-sidebar-bottom">
          <div className="nx-plan-card"><div className="nx-plan-icon"><Zap size={15}/></div><div><b>Creator workspace</b><span>Your ideas, amplified.</span></div><ChevronRight size={15}/></div>
          <button className="nx-nav-item" onClick={() => setShowProfile(!showProfile)}><Settings size={17}/><span>Settings</span></button>
          {showProfile && <div className="nx-settings-pop">Workspace settings are coming soon.</div>}
          <div className="nx-user"><div className="nx-avatar">N</div><div className="nx-user-info"><b>Nexora Creator</b><span>Free workspace</span></div><MoreHorizontal size={18}/></div>
        </div>
      </aside>

      <main className="nx-main">
        <header className="nx-topbar">
          <div className="nx-top-left">
            <button className="nx-icon-btn nx-menu-btn" onClick={() => setSidebarOpen(true)}><Menu size={19}/></button>
            <div className="nx-breadcrumb">Workspace <ChevronRight size={13}/> <span>{pageTitles[page]}</span></div>
          </div>
          <div className="nx-top-right">
            <div className="nx-status"><span/> All systems operational</div>
            <button className="nx-icon-btn" title="Help"><CircleHelp size={17}/></button>
            <button className="nx-icon-btn" title="Notifications"><Bell size={17}/></button>
            <div className="nx-top-avatar">N</div>
          </div>
        </header>

        <div className="nx-content">
          {page === "overview" && <section className="nx-overview">
            <div className="nx-hero">
              <div className="nx-eyebrow"><span/> THE NEXT GENERATION CREATIVE SUITE</div>
              <h1>Imagine beyond.<br/><em>Create without limits.</em></h1>
              <p>One intelligent workspace for conversations, visuals and motion. Turn your boldest ideas into something extraordinary.</p>
              <div className="nx-hero-actions"><button className="nx-primary" onClick={() => choosePage("chat")}>Start creating <ArrowUpRightIcon/></button><button className="nx-secondary" onClick={() => choosePage("image")}>Explore studios <ArrowRight size={16}/></button></div>
              <div className="nx-hero-foot"><span><ShieldCheck size={14}/> Your creative workspace</span><span><Sparkles size={14}/> Powered by AI</span></div>
            </div>
            <div className="nx-section-head"><div><div className="nx-eyebrow">YOUR CREATIVE TOOLS</div><h2>Choose your studio</h2></div><span className="nx-muted">Three ways to bring ideas to life</span></div>
            <div className="nx-studio-grid">
              <StudioCard number="01" icon={<MessageCircle/>} title="Nexora Chat" desc="Think, explore and solve ideas with your AI companion." tag="CONVERSATION" onClick={() => choosePage("chat")}/>
              <StudioCard number="02" icon={<ImageIcon/>} title="Image Studio" desc="Transform words into striking visual concepts and artwork." tag="IMAGE GENERATION" onClick={() => choosePage("image")}/>
              <StudioCard number="03" icon={<Film/>} title="Video & Motion" desc="Bring still ideas to life with cinematic motion workflows." tag="VIDEO CREATION" onClick={() => choosePage("video")}/>
            </div>
          </section>}

          {page === "chat" && <section className="nx-chat-page">
            <div className="nx-page-heading"><div><div className="nx-eyebrow">YOUR AI COMPANION</div><h1>Let's make something <em>brilliant.</em></h1><p>Ask anything. Explore every possibility.</p></div><button className="nx-secondary nx-new-inline" onClick={newChat}><Plus size={16}/> New chat</button></div>
            <div className={`nx-chat-area ${messages.length ? "has-messages" : ""}`}>
              {messages.length === 0 ? <div className="nx-chat-welcome">
                <div className="nx-orb"><div className="nx-orb-core"><Sparkles size={28}/></div></div>
                <div className="nx-welcome-label">NEXORA INTELLIGENCE</div><h2>What can I help you <em>create?</em></h2><p>From a quick question to your next big idea, let's get into it.</p>
                <div className="nx-suggestions">
                  {["Give me a fresh business idea","Write a captivating story","Explain a complex topic simply","Help me build a website"].map((s,i) => <button key={s} onClick={() => setPrompt(s)}><span>{["✦","↗","◈","⌘"][i]}</span>{s}<ArrowUpRightIcon/></button>)}
                </div>
              </div> : <div className="nx-messages">
                {messages.map((m,i) => <div className={`nx-message ${m.role}`} key={i}>
                  <div className="nx-message-avatar">{m.role === "user" ? "Y" : <Sparkles size={16}/>}</div>
                  <div className="nx-message-body"><div className="nx-message-name">{m.role === "user" ? "You" : "Nexora AI"}</div>
                    {m.image && <img className="nx-attached-image" src={m.image} alt="Attachment"/>}
                    <div className="nx-message-text">{m.content}</div>
                  </div>
                </div>)}
                {busy && <div className="nx-message assistant"><div className="nx-message-avatar"><Sparkles size={16}/></div><div className="nx-message-body"><div className="nx-message-name">Nexora AI</div><div className="nx-typing"><i/><i/><i/></div></div></div>}
                <div ref={bottomRef}/>
              </div>}
            </div>
            <div className="nx-composer-wrap">
              {attachment && <div className="nx-attachment-chip"><img src={attachment.data} alt="Preview"/><span>{attachment.name}</span><button onClick={() => setAttachment(null)}><X size={14}/></button></div>}
              <div className="nx-composer">
                <button className="nx-composer-tool" onClick={() => fileRef.current?.click()} title="Attach image"><Paperclip size={18}/></button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => attachFile(e.target.files?.[0])}/>
                <textarea value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Message Nexora AI..." rows={1}/>
                <span className="nx-composer-hint">↵</span>
                <button className="nx-send" onClick={sendMessage} disabled={busy || (!prompt.trim() && !attachment)}>{busy ? <Loader2 className="spin" size={17}/> : <ArrowUp size={18}/>}</button>
              </div>
              <div className="nx-composer-caption">Nexora can make mistakes. Verify important information. <span>Images are attached as previews; image understanding needs a vision API.</span></div>
            </div>
          </section>}

          {page === "image" && <section className="nx-tool-page">
            <div className="nx-page-heading"><div><div className="nx-eyebrow">VISUAL INTELLIGENCE / 01</div><h1>AI Image <em>Studio.</em></h1><p>Give your imagination a visual form.</p></div><div className="nx-beta-pill"><span/> CREATIVE WORKSPACE</div></div>
            <div className="nx-tool-layout">
              <div className="nx-tool-controls">
                <div className="nx-panel-title"><WandSparkles size={17}/> <b>Craft your image</b><span>01 / PROMPT</span></div>
                <label className="nx-field-label">Describe your vision</label>
                <textarea className="nx-tool-textarea" value={imagePrompt} onChange={e => setImagePrompt(e.target.value)} placeholder="A surreal architectural masterpiece floating above a quiet ocean at golden hour, cinematic lighting, intricate details..."/>
                <div className="nx-field-row"><label className="nx-field-label">Visual style</label><span className="nx-field-note">Choose a direction</span></div>
                <div className="nx-choice-grid">{["Cinematic","Photoreal","3D render","Anime","Minimal"].map(s => <button className={imageStyle === s ? "chosen" : ""} onClick={() => setImageStyle(s)} key={s}>{s}</button>)}</div>
                <label className="nx-field-label">Aspect ratio</label>
                <div className="nx-ratio-row">{["1:1","16:9","9:16","4:3"].map(r => <button className={imageRatio === r ? "chosen" : ""} onClick={() => setImageRatio(r)} key={r}><span className={`nx-ratio-shape r${r.replace(":","")}`}/>{r}</button>)}</div>
                <button className="nx-primary nx-generate" onClick={generateImage} disabled={imageBusy}><Sparkles size={17}/> {imageBusy ? "Generating..." : "Generate image"} <span>✦</span></button>
                <div className="nx-secure-note"><ShieldCheck size={14}/> Your prompts stay in this workspace.</div>
              </div>
              <div className="nx-preview-panel">
                <div className="nx-preview-top"><span>CANVAS PREVIEW</span><span><MoreHorizontal size={18}/></span></div>
                <div className="nx-image-canvas">{generatedImage ? <img src={generatedImage} alt="Generated artwork" style={{width:"100%",height:"100%",minHeight:360,objectFit:"contain",display:"block"}}/> : <><div className="nx-canvas-glow"/><div className="nx-canvas-art"><div className="nx-art-ring"/><div className="nx-art-sphere"/><div className="nx-art-line"/></div><div className="nx-canvas-copy"><Sparkles size={18}/><b>{imageBusy ? "Creating your image..." : "Your next visual masterpiece"}</b><span>{imageBusy ? "This may take a little while." : "Your generated image will appear here."}</span></div></>}</div>
                <div className="nx-preview-bottom"><span><span className="nx-live-dot"/> {imageBusy ? "GENERATING" : generatedImage ? "IMAGE READY" : "READY TO CREATE"}</span><span>{imageRatio} · {imageStyle}</span></div>
                {generatedImage && <a href={generatedImage} download="nexora-generated-image.png" className="nx-primary" style={{marginTop:12,textDecoration:"none",display:"flex",justifyContent:"center",alignItems:"center",gap:8,padding:12}}><Download size={16}/> Download image</a>}
              </div>
            </div>
            <div className="nx-history-strip"><div><Clock3 size={16}/> <b>Recent creations</b><span>Your visual history will appear here.</span></div><button onClick={() => setNotice("No generated images yet.")}>View all <ArrowRight size={14}/></button></div>
          </section>}

          {page === "video" && <section className="nx-tool-page">
            <div className="nx-page-heading"><div><div className="nx-eyebrow">MOTION INTELLIGENCE / 02</div><h1>Video & Motion <em>Studio.</em></h1><p>Turn a single idea into a moving world.</p></div><div className="nx-beta-pill"><span/> CREATIVE WORKSPACE</div></div>
            <div className="nx-video-tabs">{["Text to video","Image to video"].map(t => <button className={videoMode === t ? "active" : ""} onClick={() => setVideoMode(t)} key={t}>{t === "Text to video" ? <WandSparkles size={16}/> : <FileImage size={16}/>} {t}</button>)}</div>
            <div className="nx-tool-layout video-layout">
              <div className="nx-tool-controls">
                <div className="nx-panel-title"><Clapperboard size={17}/> <b>Motion direction</b><span>02 / PROMPT</span></div>
                <label className="nx-field-label">{videoMode === "Text to video" ? "Describe your scene" : "Describe the movement"}</label>
                <textarea className="nx-tool-textarea video-prompt" value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)} placeholder={videoMode === "Text to video" ? "A lone astronaut walks across a vast golden desert, camera slowly tracks forward, cinematic dust in the air..." : "The subject slowly turns toward the camera, fabric moves gently in the wind, camera makes a smooth cinematic push-in..."}/>
                {videoMode === "Image to video" && <button className="nx-upload-box" onClick={() => setNotice("Image upload for video will be enabled when a video generation provider is connected.")}><Plus size={18}/> Add a reference image <span>PNG or JPG</span></button>}
                <label className="nx-field-label">Video format</label>
                <div className="nx-ratio-row">{["9:16","16:9","1:1"].map(r => <button className={videoRatio === r ? "chosen" : ""} onClick={() => setVideoRatio(r)} key={r}><span className={`nx-ratio-shape r${r.replace(":","")}`}/>{r}</button>)}</div>
                <label className="nx-field-label">Duration</label>
                <div className="nx-choice-grid">{["5 seconds","10 seconds","15 seconds"].map(d => <button className={videoDuration === d ? "chosen" : ""} onClick={() => setVideoDuration(d)} key={d}>{d}</button>)}</div>
                <button className="nx-primary nx-generate" onClick={() => setNotice("Video generation is not connected yet. Connect a video-generation API to enable this action.")}><Film size={17}/> Generate video <span>✦</span></button>
                <div className="nx-secure-note"><ShieldCheck size={14}/> Motion controls are ready for provider integration.</div>
              </div>
              <div className="nx-preview-panel">
                <div className="nx-preview-top"><span>MOTION PREVIEW</span><span><MoreHorizontal size={18}/></span></div>
                <div className="nx-video-canvas"><div className="nx-video-orbit o1"/><div className="nx-video-orbit o2"/><div className="nx-video-core"><Film size={32}/></div><div className="nx-video-center-copy"><b>Every frame begins with an idea.</b><span>Your video preview will appear here.</span></div><div className="nx-video-play"><ArrowRight size={17}/></div></div>
                <div className="nx-preview-bottom"><span><span className="nx-live-dot"/> STUDIO READY</span><span>{videoRatio} · {videoDuration}</span></div>
              </div>
            </div>
          </section>}

          {page === "code" && <section className="nx-coming"><div className="nx-coming-icon"><Code2 size={27}/></div><div className="nx-eyebrow">DEVELOPMENT INTELLIGENCE / 03</div><h1>Build something <em>remarkable.</em></h1><p>Code Assistant is part of the Nexora creative suite. Its dedicated coding workspace is coming next.</p><button className="nx-primary" onClick={() => choosePage("chat")}>Ask Nexora Chat <ArrowRight size={16}/></button></section>}
        </div>
        <footer className="nx-footer"><span>© 2026 NEXORA AI</span><span><span className="nx-live-dot"/> BUILT FOR WHAT'S NEXT</span><span>CREATIVITY, AMPLIFIED.</span></footer>
      </main>
      {sidebarOpen && <button className="nx-mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu"/>}
      {notice && <div className="nx-toast"><span>{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}
    </div>
  );
}

function ArrowUpRightIcon() { return <ArrowUp size={16} style={{ transform: "rotate(45deg)" }}/>; }
function StudioCard({ number, icon, title, desc, tag, onClick }) {
  return <button className="nx-studio-card" onClick={onClick}><div className="nx-card-top"><span>{number}</span><span className="nx-card-icon">{icon}</span><ArrowUpRightIcon/></div><div className="nx-card-copy"><div className="nx-card-tag">{tag}</div><h3>{title}</h3><p>{desc}</p></div><div className="nx-card-bottom"><span>Open workspace</span><ArrowRight size={15}/></div></button>;
}

const styles = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
:root{--bg:#08090b;--panel:#101114;--panel2:#141519;--line:rgba(255,255,255,.075);--muted:#777981;--text:#f2f0eb;--gold:#c9a873;--gold2:#e2c894;--font:'DM Sans',sans-serif;--display:'Manrope',sans-serif}
*{box-sizing:border-box}html,body,#root{margin:0;min-height:100%;background:var(--bg)}body{font-family:var(--font);color:var(--text);-webkit-font-smoothing:antialiased}.nx-app{min-height:100vh;background:radial-gradient(ellipse at 75% 5%,rgba(132,96,45,.10),transparent 34%),#08090b;position:relative;overflow:hidden}.nx-three{position:fixed;inset:0 0 0 250px;pointer-events:none;opacity:.42;z-index:0}.nx-three canvas{width:100%;height:100%;display:block}.nx-grain{position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.035;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")}
.nx-sidebar{width:250px;position:fixed;z-index:20;inset:0 auto 0 0;background:rgba(11,12,14,.94);border-right:1px solid var(--line);backdrop-filter:blur(24px);padding:25px 17px 16px;display:flex;flex-direction:column}.nx-brand{display:flex;align-items:center;gap:11px;padding:0 8px 29px}.nx-brand-mark{width:36px;height:36px;border:1px solid rgba(201,168,115,.45);border-radius:12px;display:grid;place-items:center;color:var(--gold2);background:linear-gradient(145deg,rgba(201,168,115,.19),rgba(201,168,115,.025));box-shadow:0 0 25px #c9a87318}.nx-brand-name{font:800 18px var(--display);letter-spacing:2px}.nx-brand-name span{color:var(--gold)}.nx-brand-sub{font-size:7px;letter-spacing:1.5px;color:#777;margin-top:3px}.nx-close-side{display:none!important}.nx-new-chat{height:43px;border:1px solid rgba(201,168,115,.3);background:linear-gradient(100deg,rgba(201,168,115,.13),rgba(201,168,115,.035));border-radius:9px;color:#ead7b5;display:flex;align-items:center;gap:10px;padding:0 12px;font:600 12px var(--font);cursor:pointer}.nx-new-chat kbd{margin-left:auto;color:#93866f;font-size:9px;border:1px solid #ffffff1b;border-radius:4px;padding:3px 5px}.nx-nav-group{margin-top:29px}.nx-nav-label{font-size:9px;letter-spacing:1.65px;color:#666971;font-weight:700;padding:0 10px 10px}.nx-nav-item{height:40px;width:100%;border:0;background:transparent;color:#96979d;display:flex;align-items:center;gap:11px;padding:0 11px;border-radius:8px;font:500 12px var(--font);cursor:pointer;text-align:left;transition:.2s}.nx-nav-item:hover,.nx-history-item:hover{background:#ffffff08;color:#eee}.nx-nav-item.active{background:linear-gradient(90deg,#c9a87320,#c9a87307);color:#e8d2ad;border:1px solid #c9a87320}.nx-nav-item.active svg{color:var(--gold)}.nx-nav-dot{width:5px;height:5px;border-radius:50%;background:var(--gold);margin-left:auto;box-shadow:0 0 8px var(--gold)}.nx-side-divider{height:1px;background:var(--line);margin:24px 4px 20px}.nx-history-label{padding-bottom:9px}.nx-history{display:flex;flex-direction:column;gap:3px;overflow:auto}.nx-history-item{display:flex;align-items:center;gap:9px;height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:#85868c;font:400 11px var(--font);text-align:left;cursor:pointer}.nx-history-item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nx-history-item.selected{color:#d8c09a;background:#c9a87312}.nx-sidebar-bottom{margin-top:auto}.nx-plan-card{border:1px solid #c9a87320;background:linear-gradient(120deg,#c9a87312,#ffffff03);padding:12px 10px;border-radius:10px;display:flex;align-items:center;gap:9px;margin:0 0 15px}.nx-plan-icon{width:28px;height:28px;border-radius:8px;background:#c9a87320;color:var(--gold);display:grid;place-items:center}.nx-plan-card div:nth-child(2){display:flex;flex-direction:column;gap:3px;flex:1}.nx-plan-card b{font-size:10px}.nx-plan-card span{font-size:9px;color:#85858a}.nx-plan-card>svg{color:#8a806e}.nx-user{display:flex;align-items:center;gap:9px;padding:13px 4px 0;border-top:1px solid var(--line);margin-top:10px}.nx-avatar,.nx-top-avatar{width:29px;height:29px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(145deg,#c8a46b,#74552e);color:#17130d;font:800 12px var(--display)}.nx-user-info{display:flex;flex-direction:column;gap:3px;flex:1}.nx-user-info b{font-size:10px}.nx-user-info span{font-size:9px;color:#777}.nx-user>svg{color:#777}
.nx-main{position:relative;z-index:1;margin-left:250px;min-height:100vh;display:flex;flex-direction:column}.nx-topbar{height:66px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 38px;background:#090a0c99;backdrop-filter:blur(18px);position:sticky;top:0;z-index:10}.nx-top-left,.nx-top-right,.nx-breadcrumb{display:flex;align-items:center}.nx-breadcrumb{gap:9px;color:#777981;font-size:11px}.nx-breadcrumb span{color:#d2d0cb}.nx-top-right{gap:17px}.nx-status{display:flex;align-items:center;gap:7px;color:#85878b;font-size:10px}.nx-status>span,.nx-live-dot{width:6px;height:6px;background:#83b89a;border-radius:50%;box-shadow:0 0 9px #83b89a88}.nx-icon-btn{width:31px;height:31px;border:1px solid transparent;background:transparent;color:#85868c;border-radius:8px;display:grid;place-items:center;cursor:pointer}.nx-icon-btn:hover{border-color:var(--line);background:#ffffff08;color:#eee}.nx-top-avatar{width:27px;height:27px;border-radius:50%;font-size:10px}.nx-menu-btn{display:none}.nx-content{width:min(1220px,100%);margin:0 auto;padding:38px 48px 55px;flex:1}.nx-footer{height:48px;border-top:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 38px;color:#65666b;font-size:8px;letter-spacing:1.3px}.nx-footer span:nth-child(2){display:flex;align-items:center;gap:8px}.nx-footer .nx-live-dot{width:5px;height:5px}
.nx-hero{min-height:350px;display:flex;flex-direction:column;justify-content:center;padding:22px 0 35px;position:relative}.nx-eyebrow{font-size:9px;letter-spacing:2px;font-weight:700;color:var(--gold);display:flex;align-items:center;gap:9px}.nx-eyebrow>span{width:6px;height:6px;border-radius:50%;background:var(--gold);box-shadow:0 0 10px #c9a873}.nx-hero h1,.nx-page-heading h1,.nx-coming h1{font:600 clamp(34px,4.4vw,57px)/1.13 var(--display);letter-spacing:-2.3px;margin:20px 0 13px;color:#f1eee8}.nx-hero h1 em,.nx-page-heading h1 em,.nx-coming h1 em{font-style:normal;color:var(--gold2)}.nx-hero>p{max-width:470px;color:#96969b;font-size:13px;line-height:1.8;margin:0}.nx-hero-actions{display:flex;gap:11px;margin-top:25px}.nx-primary,.nx-secondary{height:43px;border-radius:8px;padding:0 17px;display:inline-flex;align-items:center;justify-content:center;gap:10px;font:600 11px var(--font);cursor:pointer;transition:.2s}.nx-primary{background:linear-gradient(110deg,#d7bb8c,#b48a51);color:#17120b;border:1px solid #e1c99e;box-shadow:0 5px 25px #c9a87320}.nx-primary:hover{filter:brightness(1.09);transform:translateY(-1px)}.nx-secondary{background:#ffffff06;border:1px solid #ffffff19;color:#d1d0cc}.nx-secondary:hover{border-color:#c9a87366;background:#c9a8730c}.nx-hero-foot{display:flex;gap:22px;margin-top:28px;color:#777981;font-size:9px}.nx-hero-foot span{display:flex;align-items:center;gap:7px}.nx-hero-foot svg{color:var(--gold)}
.nx-section-head{display:flex;justify-content:space-between;align-items:end;margin:12px 0 17px}.nx-section-head h2{font:600 22px var(--display);margin:7px 0 0;letter-spacing:-.5px}.nx-muted{font-size:10px;color:#777}.nx-studio-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.nx-studio-card{min-height:218px;border:1px solid #ffffff12;border-radius:13px;background:linear-gradient(145deg,#151619eF,#0e0f11f5);padding:17px;text-align:left;color:var(--text);cursor:pointer;position:relative;overflow:hidden;transition:.25s}.nx-studio-card:after{content:"";position:absolute;width:180px;height:180px;border-radius:50%;background:#c9a8730b;filter:blur(35px);right:-100px;top:-80px}.nx-studio-card:hover{transform:translateY(-4px);border-color:#c9a87355;box-shadow:0 15px 45px #0008}.nx-card-top{display:flex;align-items:center;gap:10px;color:#777;font-size:10px}.nx-card-icon{width:35px;height:35px;border-radius:10px;border:1px solid #c9a8732c;background:#c9a87312;color:var(--gold2);display:grid;place-items:center;margin-left:0}.nx-card-icon svg{width:17px}.nx-card-top>svg:last-child{margin-left:auto;color:#aaa}.nx-card-copy{margin-top:27px}.nx-card-tag{font-size:8px;letter-spacing:1.5px;color:var(--gold)}.nx-card-copy h3{font:600 17px var(--display);margin:8px 0}.nx-card-copy p{font-size:10px;line-height:1.7;color:#898a90;max-width:240px;margin:0}.nx-card-bottom{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);margin-top:18px;padding-top:12px;color:#c9b18b;font-size:9px}
.nx-page-heading{display:flex;align-items:center;justify-content:space-between;margin:6px 0 30px}.nx-page-heading h1{font-size:39px;margin:13px 0 7px;letter-spacing:-1.5px}.nx-page-heading p{font-size:12px;color:#929399;margin:0}.nx-new-inline{height:37px}.nx-chat-page{min-height:calc(100vh - 150px);display:flex;flex-direction:column}.nx-chat-page .nx-page-heading{margin-bottom:8px}.nx-chat-area{flex:1;min-height:390px;display:flex;align-items:center;justify-content:center}.nx-chat-welcome{width:min(610px,100%);text-align:center;padding:18px 0 22px}.nx-orb{width:68px;height:68px;margin:0 auto 20px;border-radius:50%;padding:1px;background:conic-gradient(from 40deg,#4b3924,#e0c28e,#5a4529,#c29c62,#4b3924);box-shadow:0 0 45px #c9a87322;animation:orbturn 18s linear infinite}.nx-orb-core{height:100%;width:100%;border-radius:50%;display:grid;place-items:center;color:#e5c58f;background:radial-gradient(circle at 40% 30%,#3d3020,#14110e 65%)}@keyframes orbturn{to{transform:rotate(360deg)}}.nx-welcome-label{font-size:8px;letter-spacing:2.4px;color:var(--gold)}.nx-chat-welcome h2{font:600 28px var(--display);letter-spacing:-1px;margin:12px 0 7px}.nx-chat-welcome h2 em{font-style:normal;color:var(--gold2)}.nx-chat-welcome>p{font-size:11px;color:#898a90;margin:0 0 24px}.nx-suggestions{display:grid;grid-template-columns:1fr 1fr;gap:9px;text-align:left}.nx-suggestions button{height:47px;border:1px solid #ffffff12;border-radius:9px;background:#ffffff05;color:#b9b8b3;padding:0 12px;display:flex;align-items:center;gap:10px;font:400 10px var(--font);cursor:pointer}.nx-suggestions button:hover{border-color:#c9a87355;background:#c9a8730a}.nx-suggestions button span{color:var(--gold);font-size:14px}.nx-suggestions button svg{margin-left:auto;color:#777;width:14px}.nx-messages{width:min(760px,100%);margin:auto;padding:24px 0;align-self:stretch}.nx-message{display:flex;gap:12px;margin:0 0 25px}.nx-message-avatar{width:29px;height:29px;flex:0 0 29px;border-radius:9px;display:grid;place-items:center;background:#c9a87317;color:var(--gold);border:1px solid #c9a87325;font-size:10px}.nx-message.user .nx-message-avatar{background:#24252a;color:#ddd;border-color:#ffffff12}.nx-message-body{flex:1;min-width:0}.nx-message-name{font-size:10px;font-weight:700;color:#d9d5cc;margin:2px 0 8px}.nx-message-text{font-size:12px;line-height:1.8;color:#b8b8ba;white-space:pre-wrap;overflow-wrap:anywhere}.nx-attached-image{max-width:220px;max-height:180px;object-fit:contain;border-radius:9px;display:block;margin-bottom:10px}.nx-typing{display:flex;gap:4px;padding:5px 0}.nx-typing i{width:5px;height:5px;background:var(--gold);border-radius:50%;animation:pulse 1s infinite}.nx-typing i:nth-child(2){animation-delay:.15s}.nx-typing i:nth-child(3){animation-delay:.3s}@keyframes pulse{50%{opacity:.25;transform:translateY(-3px)}}.nx-composer-wrap{width:min(760px,100%);margin:0 auto 12px}.nx-composer{min-height:57px;border:1px solid #ffffff20;border-radius:12px;background:#141518ed;box-shadow:0 15px 45px #0005;display:flex;align-items:center;gap:10px;padding:8px 9px 8px 13px}.nx-composer:focus-within{border-color:#c9a87375;box-shadow:0 0 0 3px #c9a8730d}.nx-composer-tool{border:0;background:transparent;color:#8c8d92;cursor:pointer;display:grid;place-items:center}.nx-composer textarea{flex:1;resize:none;max-height:120px;border:0;outline:0;background:transparent;color:#eee;font:12px/1.5 var(--font);padding:8px 0}.nx-composer textarea::placeholder{color:#73747a}.nx-composer-hint{font-size:9px;color:#777}.nx-send{width:36px;height:36px;border:0;border-radius:9px;background:linear-gradient(140deg,#dfc18e,#b48a51);color:#17120b;display:grid;place-items:center;cursor:pointer}.nx-send:disabled{opacity:.45;cursor:not-allowed}.nx-composer-caption{text-align:center;font-size:8px;color:#686970;margin-top:10px}.nx-composer-caption span{color:#927f61}.nx-attachment-chip{display:flex;align-items:center;gap:8px;width:max-content;max-width:100%;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:#141518;margin-bottom:8px;font-size:10px;color:#aaa}.nx-attachment-chip img{width:28px;height:28px;object-fit:cover;border-radius:5px}.nx-attachment-chip button{border:0;background:transparent;color:#aaa;cursor:pointer}
.nx-beta-pill{font-size:8px;letter-spacing:1px;border:1px solid #c9a87335;border-radius:30px;padding:8px 11px;color:#c7ad83;display:flex;align-items:center;gap:7px}.nx-beta-pill span{width:5px;height:5px;border-radius:50%;background:var(--gold)}.nx-tool-layout{display:grid;grid-template-columns:minmax(300px,.82fr) minmax(350px,1.18fr);gap:15px}.nx-tool-controls,.nx-preview-panel{border:1px solid #ffffff12;border-radius:13px;background:linear-gradient(145deg,#141518ed,#0e0f11ed);padding:20px}.nx-panel-title{display:flex;align-items:center;gap:9px;padding-bottom:17px;border-bottom:1px solid var(--line);margin-bottom:19px;color:var(--gold)}.nx-panel-title b{font:600 12px var(--display);color:#e5e1d8}.nx-panel-title span{margin-left:auto;font-size:8px;letter-spacing:1.3px;color:#74757b}.nx-field-label{display:block;font-size:10px;font-weight:600;color:#c6c4bf;margin:16px 0 9px}.nx-field-row{display:flex;align-items:center;justify-content:space-between}.nx-field-note{font-size:9px;color:#74757a}.nx-tool-textarea{width:100%;min-height:120px;resize:vertical;border:1px solid #ffffff17;border-radius:9px;background:#090a0c;color:#e8e5df;padding:12px;font:11px/1.7 var(--font);outline:none}.nx-tool-textarea:focus{border-color:#c9a87370}.nx-tool-textarea::placeholder{color:#66686d}.nx-choice-grid{display:flex;flex-wrap:wrap;gap:7px}.nx-choice-grid button,.nx-ratio-row button{border:1px solid #ffffff15;background:#ffffff04;color:#96979b;border-radius:7px;padding:9px 11px;font:10px var(--font);cursor:pointer}.nx-choice-grid button.chosen,.nx-ratio-row button.chosen{border-color:#c9a87380;background:#c9a87316;color:#e7d2ae}.nx-ratio-row{display:flex;gap:8px}.nx-ratio-row button{display:flex;align-items:center;gap:8px}.nx-ratio-shape{display:inline-block;border:1px solid #c5a574;width:13px;height:13px;border-radius:2px}.nx-ratio-shape.r169{width:17px;height:10px}.nx-ratio-shape.r916{width:9px;height:16px}.nx-ratio-shape.r43{width:15px;height:12px}.nx-generate{width:100%;margin-top:22px}.nx-generate span{margin-left:auto}.nx-secure-note{display:flex;align-items:center;justify-content:center;gap:6px;color:#777a7e;font-size:9px;margin-top:13px}.nx-secure-note svg{color:#a68d66}.nx-preview-panel{display:flex;flex-direction:column;min-height:460px}.nx-preview-top,.nx-preview-bottom{display:flex;justify-content:space-between;align-items:center;color:#7e7f84;font-size:8px;letter-spacing:1.2px}.nx-image-canvas,.nx-video-canvas{position:relative;flex:1;min-height:360px;border:1px solid #ffffff0b;border-radius:9px;margin:14px 0;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,#40301d55,transparent 45%),linear-gradient(145deg,#111216,#08090b)}.nx-canvas-glow{position:absolute;width:230px;height:230px;border-radius:50%;background:#b88a4c18;filter:blur(65px);left:50%;top:45%;transform:translate(-50%,-50%)}.nx-canvas-art{position:absolute;inset:0;display:grid;place-items:center;opacity:.75}.nx-art-sphere{width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 32% 27%,#f0d7a3,#a87b3f 24%,#322518 68%,#090a0c 78%);box-shadow:inset -20px -20px 35px #000b,0 0 65px #c9a87333;animation:float 6s ease-in-out infinite}.nx-art-ring{position:absolute;width:245px;height:83px;border:1px solid #d1ad735e;border-radius:50%;transform:rotate(-27deg);box-shadow:0 0 18px #c9a87320}.nx-art-line{position:absolute;width:1px;height:220px;background:linear-gradient(transparent,#d6b77b77,transparent);transform:rotate(42deg)}@keyframes float{50%{transform:translateY(-12px)}}.nx-canvas-copy{position:absolute;bottom:24px;left:0;right:0;display:flex;align-items:center;flex-direction:column;gap:7px;color:#bba27b}.nx-canvas-copy b{font:600 12px var(--display);color:#ddd4c5}.nx-canvas-copy span{font-size:9px;color:#777}.nx-preview-bottom{font-size:8px}.nx-preview-bottom>span:first-child{display:flex;align-items:center;gap:7px}.nx-preview-bottom .nx-live-dot{width:5px;height:5px}.nx-history-strip{margin-top:18px;border-top:1px solid var(--line);padding:17px 2px 0;display:flex;justify-content:space-between;align-items:center}.nx-history-strip>div{display:flex;align-items:center;gap:9px;color:#aaa;font-size:10px}.nx-history-strip>div svg{color:var(--gold)}.nx-history-strip>div span{color:#73747a;font-size:9px;margin-left:5px}.nx-history-strip button{border:0;background:transparent;color:#c9ad7d;font:10px var(--font);display:flex;align-items:center;gap:7px;cursor:pointer}.nx-video-tabs{display:flex;gap:7px;margin:-10px 0 17px}.nx-video-tabs button{height:36px;padding:0 13px;display:flex;align-items:center;gap:8px;border:1px solid #ffffff13;background:#ffffff05;border-radius:8px;color:#999;font:10px var(--font);cursor:pointer}.nx-video-tabs button.active{color:#e2c797;border-color:#c9a87360;background:#c9a87312}.nx-video-canvas{display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,#57412644,transparent 58%),linear-gradient(140deg,#111216,#08090b)}.nx-video-orbit{position:absolute;border:1px solid #c9a87345;border-radius:50%;width:220px;height:220px;transform:rotateX(65deg) rotateZ(30deg);animation:orbit 14s linear infinite}.nx-video-orbit.o2{width:290px;height:290px;transform:rotateX(65deg) rotateZ(-30deg);animation-direction:reverse;opacity:.5}.nx-video-core{width:90px;height:90px;border-radius:25px;border:1px solid #c9a87355;background:linear-gradient(145deg,#b18b5430,#17130e);display:grid;place-items:center;color:#dfbd82;box-shadow:0 0 55px #c9a87320;z-index:1}.nx-video-center-copy{position:absolute;bottom:30px;display:flex;flex-direction:column;align-items:center;gap:7px}.nx-video-center-copy b{font:600 12px var(--display);color:#ddd4c5}.nx-video-center-copy span{font-size:9px;color:#777}.nx-video-play{position:absolute;right:16px;bottom:16px;width:31px;height:31px;border-radius:50%;border:1px solid #ffffff20;display:grid;place-items:center;color:#bba27b;transform:rotate(-45deg)}@keyframes orbit{to{transform:rotateX(65deg) rotateZ(390deg)}}.video-prompt{min-height:140px}.nx-upload-box{width:100%;height:55px;margin-top:12px;border:1px dashed #c9a87355;border-radius:8px;background:#c9a87308;color:#c9ad7d;display:flex;align-items:center;justify-content:center;gap:8px;font:10px var(--font);cursor:pointer}.nx-upload-box span{color:#777;font-size:9px}.nx-coming{min-height:65vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.nx-coming-icon{width:58px;height:58px;border:1px solid #c9a87344;border-radius:17px;display:grid;place-items:center;color:var(--gold);background:#c9a87312;margin-bottom:25px}.nx-coming h1{font-size:38px}.nx-coming p{max-width:420px;color:#929399;font-size:12px;line-height:1.8;margin:0 0 23px}.nx-toast{position:fixed;z-index:50;bottom:24px;left:50%;transform:translateX(-50%);max-width:min(500px,90vw);background:#1b1b1d;border:1px solid #c9a87355;border-radius:9px;padding:12px 14px;display:flex;align-items:center;gap:14px;box-shadow:0 12px 40px #0009;color:#e6d6bb;font-size:11px}.nx-toast button{border:0;background:transparent;color:#aaa;cursor:pointer}.nx-settings-pop{font-size:10px;color:#c9ad7d;padding:8px 10px}
.nx-mobile-scrim{display:none}
@media(max-width:1050px){.nx-content{padding:30px 28px 45px}.nx-studio-grid{gap:9px}.nx-studio-card{padding:14px}.nx-tool-layout{grid-template-columns:minmax(280px,.9fr) minmax(300px,1.1fr)}}
@media(max-width:760px){.nx-sidebar{transform:translateX(-105%);transition:transform .25s;width:270px;box-shadow:20px 0 50px #0008}.nx-sidebar.open{transform:translateX(0)}.nx-close-side{display:grid!important;margin-left:auto}.nx-main{margin-left:0}.nx-three{inset:0}.nx-menu-btn{display:grid}.nx-topbar{height:58px;padding:0 15px}.nx-top-right{gap:7px}.nx-status{display:none}.nx-content{padding:26px 17px 38px}.nx-footer{padding:0 15px;font-size:7px}.nx-footer span:last-child{display:none}.nx-hero{min-height:340px}.nx-hero h1{font-size:39px}.nx-studio-grid{grid-template-columns:1fr}.nx-studio-card{min-height:190px}.nx-section-head{align-items:start;gap:10px;flex-direction:column}.nx-muted{font-size:9px}.nx-page-heading{align-items:flex-start;gap:12px}.nx-page-heading h1{font-size:32px}.nx-beta-pill{display:none}.nx-tool-layout{grid-template-columns:1fr}.nx-preview-panel{min-height:390px}.nx-image-canvas,.nx-video-canvas{min-height:300px}.nx-chat-area{min-height:420px}.nx-chat-welcome h2{font-size:24px}.nx-suggestions{grid-template-columns:1fr}.nx-chat-page .nx-page-heading{align-items:center}.nx-new-inline{padding:0 10px;font-size:9px}.nx-mobile-scrim{display:block;position:fixed;inset:0;background:#0009;border:0;z-index:15}.nx-breadcrumb{font-size:10px}.nx-hero-foot{gap:12px}.nx-history-strip>div span{display:none}}
@media(max-width:390px){.nx-content{padding-left:13px;padding-right:13px}.nx-top-right{gap:2px}.nx-page-heading h1{font-size:29px}.nx-ratio-row{gap:5px}.nx-ratio-row button{padding:8px}.nx-hero h1{font-size:34px}}
.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
`;

