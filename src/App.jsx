
import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import {
  Sparkles, Plus, Menu, X, Send, Paperclip,
  Image as ImageIcon, MessageSquare, Trash2,
  Copy, Check, ArrowDown, PanelLeftClose
} from "lucide-react";

const STORAGE = "nexora_premium_chats";

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

*{box-sizing:border-box}
body{margin:0;background:#08090d;color:#f5f3ef;font-family:'DM Sans',sans-serif}
button,textarea{font:inherit}
button{cursor:pointer}
.app{height:100dvh;display:flex;overflow:hidden;background:#08090d}
.sidebar{width:265px;flex-shrink:0;background:#0b0d12;border-right:1px solid #ffffff12;padding:19px 13px;display:flex;flex-direction:column;z-index:5}
.logo{display:flex;align-items:center;gap:11px;padding:4px 9px 27px;font-family:'Space Grotesk';font-size:21px;font-weight:700;letter-spacing:2px}
.logo-icon{width:35px;height:35px;border-radius:12px;background:linear-gradient(140deg,#e4c990,#9f7842);display:grid;place-items:center;color:#111}
.newbtn{display:flex;align-items:center;gap:11px;width:100%;padding:13px;background:#17191f;color:#eee;border:1px solid #ffffff1c;border-radius:12px;text-align:left;font-size:13px}
.newbtn:hover{border-color:#b89a66;background:#1c1d22}
.section{font-size:10px;color:#777b85;letter-spacing:1.7px;padding:27px 9px 12px}
.history{overflow:auto;flex:1}
.history-item{display:flex;align-items:center;gap:9px;padding:11px 9px;border-radius:9px;color:#aeb0b8;font-size:12px;cursor:pointer}
.history-item:hover,.history-item.active{background:#1a1c23;color:white}
.history-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.del{border:0;background:none;color:#777;padding:3px}
.sidefoot{border-top:1px solid #ffffff12;padding:16px 9px 2px;color:#777b85;font-size:11px}
.main{flex:1;min-width:0;position:relative;display:flex;flex-direction:column;overflow:hidden}
.scene{position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.72}
.scene:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#08090d 0%,#08090d44 50%,#08090d 100%),linear-gradient(0deg,#08090d 0%,transparent 70%);pointer-events:none}
.topbar{height:61px;flex-shrink:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:0 24px;border-bottom:1px solid #ffffff10;background:#08090d99;backdrop-filter:blur(16px)}
.topleft{display:flex;align-items:center;gap:13px}
.iconbtn{background:transparent;color:#c4c4c9;border:0;padding:7px;border-radius:9px;display:grid;place-items:center}
.iconbtn:hover{background:#ffffff12}
.model{font-size:13px;font-weight:600;letter-spacing:.4px}
.status{font-size:10px;color:#c4a66e;margin-left:8px}
.status:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#bba16b;margin-right:6px}
.scroll{z-index:1;flex:1;overflow-y:auto;scroll-behavior:smooth;padding:35px 20px 30px}
.inner{width:100%;max-width:820px;margin:auto}
.welcome{min-height:68vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:20px}
.orb{width:74px;height:74px;border:1px solid #b99a664d;border-radius:25px;display:grid;place-items:center;background:linear-gradient(145deg,#c8a96b30,#17151a);box-shadow:0 0 65px #c8a96b19;color:#e2c58f;margin-bottom:25px}
.welcome h1{font-family:'Space Grotesk';font-size:clamp(28px,5vw,43px);letter-spacing:-1.7px;margin:0}
.welcome h1 span{background:linear-gradient(90deg,#f5ead4,#b99862);background-clip:text;color:transparent}
.welcome p{max-width:430px;color:#989aa4;font-size:13px;line-height:1.8;margin:13px 0 26px}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:570px}
.suggestion{border:1px solid #ffffff19;background:#111319b8;color:#d5d3cf;border-radius:13px;text-align:left;padding:15px;font-size:12px;line-height:1.6;transition:.2s}
.suggestion:hover{border-color:#c3a36d;background:#1a1b20}
.suggestion b{display:block;color:#e5c994;font-size:12px;margin-bottom:4px}
.message{display:flex;gap:13px;margin:0 0 30px;align-items:flex-start}
.message.user{justify-content:flex-end}
.avatar{width:31px;height:31px;border-radius:11px;flex-shrink:0;display:grid;place-items:center;background:#c6a66e;color:#111}
.avatar.ai{background:#191a20;border:1px solid #b99a6655;color:#dfc28c}
.content{max-width:85%;min-width:0}
.bubble{white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px;line-height:1.8}
.userbubble{background:#202128;border:1px solid #ffffff17;border-radius:17px 17px 4px 17px;padding:11px 15px}
.aitext{padding:2px 0;color:#e7e5e0}
.msgimage{max-width:220px;max-height:190px;object-fit:cover;border-radius:12px;margin-top:9px;display:block}
.actions{display:flex;gap:12px;margin-top:8px}
.actions button{display:flex;align-items:center;gap:5px;background:none;border:0;color:#858892;font-size:11px;padding:4px}
.actions button:hover{color:#dfc28c}
.typing{font-size:12px;color:#bda475;padding:8px;animation:pulse 1.3s infinite}
@keyframes pulse{50%{opacity:.4}}
.composer-area{z-index:2;padding:12px 20px 17px;background:linear-gradient(transparent,#08090d 24%)}
.composer{max-width:820px;margin:auto;border:1px solid #ffffff24;background:#15171deF;border-radius:19px;padding:12px 13px;box-shadow:0 10px 50px #0008;backdrop-filter:blur(20px)}
.composer:focus-within{border-color:#b99a6680}
.preview{display:flex;align-items:center;gap:9px;padding:5px 5px 12px}
.preview img{width:62px;height:62px;object-fit:cover;border-radius:9px;border:1px solid #b99a6655}
.preview button{border:0;background:#282a30;color:#eee;border-radius:50%;width:25px;height:25px}
.composer textarea{width:100%;resize:none;max-height:150px;min-height:29px;background:none;border:0;outline:0;color:#f4f2ed;font-size:14px;line-height:1.6}
.composer textarea::placeholder{color:#7d808a}
.composerbottom{display:flex;align-items:center;justify-content:space-between;margin-top:7px}
.tools{display:flex;align-items:center;gap:10px}
.upload{color:#a9abb4;display:flex;align-items:center;gap:6px;font-size:11px;cursor:pointer;padding:7px;border-radius:8px}
.upload:hover{background:#ffffff10;color:#e0c28d}
.upload input{display:none}
.hint{font-size:10px;color:#777a84}
.send{width:37px;height:37px;border:0;border-radius:11px;background:linear-gradient(135deg,#e1c58e,#ad8953);color:#14110b;display:grid;place-items:center}
.send:disabled{opacity:.35;cursor:not-allowed}
.disclaimer{text-align:center;color:#686b75;font-size:10px;padding-top:10px}
.overlay{display:none}
@media(max-width:700px){
.sidebar{position:fixed;top:0;bottom:0;left:0;width:280px;transform:translateX(-110%);transition:.25s;box-shadow:15px 0 50px #0009}
.sidebar.open{transform:translateX(0)}
.overlay.show{display:block;position:fixed;inset:0;background:#0009;z-index:4}
.topbar{padding:0 12px}
.scroll{padding:22px 13px}
.composer-area{padding:8px 10px 12px}
.cards{grid-template-columns:1fr}
.content{max-width:88%}
.welcome{min-height:60vh}
}
`;

function ThreeBackground() {
  const mount = useRef(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;

    let renderer, scene, camera, frame;
    let geometry, material;
    let resize;

    try {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(
        45, el.clientWidth / el.clientHeight, 0.1, 100
      );
      camera.position.z = 7;

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(el.clientWidth, el.clientHeight);
      renderer.setClearColor(0x08090d, 0);
      el.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 1.1));

      const light = new THREE.PointLight(0xd7b778, 3, 20);
      light.position.set(2, 3, 4);
      scene.add(light);

      const blueLight = new THREE.PointLight(0x61508f, 2, 20);
      blueLight.position.set(-4, -2, 3);
      scene.add(blueLight);

      const group = new THREE.Group();
      scene.add(group);

      geometry = new THREE.TorusKnotGeometry(1.35, 0.035, 220, 12, 2, 3);
      material = new THREE.MeshStandardMaterial({
        color: 0xc5a66f,
        metalness: 0.9,
        roughness: 0.24,
        transparent: true,
        opacity: 0.85
      });

      const knot = new THREE.Mesh(geometry, material);
      knot.position.set(2.3, 0.15, -1);
      group.add(knot);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.0, 0.008, 8, 150),
        new THREE.MeshBasicMaterial({
          color: 0xbca06c,
          transparent: true,
          opacity: 0.35
        })
      );
      ring.position.copy(knot.position);
      ring.rotation.x = 1.1;
      group.add(ring);

      const particlesGeometry = new THREE.BufferGeometry();
      const count = 400;
      const positions = new Float32Array(count * 3);

      for (let i = 0; i < count * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 15;
      }

      particlesGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3)
      );

      const particles = new THREE.Points(
        particlesGeometry,
        new THREE.PointsMaterial({
          color: 0xcdb47e,
          size: 0.018,
          transparent: true,
          opacity: 0.55
        })
      );
      scene.add(particles);

      resize = () => {
        if (!el.clientWidth || !el.clientHeight) return;
        camera.aspect = el.clientWidth / el.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(el.clientWidth, el.clientHeight);
      };

      window.addEventListener("resize", resize);

      const animate = () => {
        frame = requestAnimationFrame(animate);
        group.rotation.y += 0.0018;
        knot.rotation.x += 0.002;
        ring.rotation.z -= 0.001;
        particles.rotation.y += 0.00015;
        renderer.render(scene, camera);
      };

      animate();
    } catch (error) {
      console.error("3D background error:", error);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      geometry?.dispose();
      material?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return <div className="scene" ref={mount} />;
}

function makeChat() {
  return {
    id: Date.now().toString(),
    title: "New conversation",
    messages: [],
    updated: Date.now()
  };
}

export default function App() {
  const [chats, setChats] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE));
      return Array.isArray(saved) && saved.length ? saved : [makeChat()];
    } catch {
      return [makeChat()];
    }
  });

  const [activeId, setActiveId] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE));
      return saved?.[0]?.id || null;
    } catch {
      return null;
    }
  });

  const [input, setInput] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebar, setSidebar] = useState(false);
  const [copied, setCopied] = useState(null);

  const bottom = useRef(null);
  const textArea = useRef(null);
  const fileInput = useRef(null);

  const activeChat = chats.find(c => c.id === activeId) || chats[0];
  const messages = activeChat?.messages || [];

  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    if (!activeId && chats[0]) setActiveId(chats[0].id);
  }, [activeId, chats]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function updateChat(id, fn) {
    setChats(prev => prev.map(c => c.id === id ? fn(c) : c));
  }

  function newChat() {
    const c = makeChat();
    setChats(prev => [c, ...prev]);
    setActiveId(c.id);
    setInput("");
    setImage(null);
    setSidebar(false);
  }

  function deleteChat(id, e) {
    e.stopPropagation();
    const remaining = chats.filter(c => c.id !== id);
    const next = remaining.length ? remaining : [makeChat()];
    setChats(next);
    if (id === activeId) setActiveId(next[0].id);
  }

  function chooseImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please choose an image smaller than 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImage({
        name: file.name,
        preview: reader.result
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function sendMessage() {
    const text = input.trim();
    if ((!text && !image) || loading || !activeChat) return;

    const chatId = activeChat.id;
    const userMsg = {
      id: Date.now(),
      role: "user",
      text: text || "Please look at this image.",
      image: image?.preview || null
    };

    const nextMessages = [...activeChat.messages, userMsg];

    updateChat(chatId, c => ({
      ...c,
      title: c.messages.length === 0
        ? (text || "Image conversation").slice(0, 42)
        : c.title,
      messages: nextMessages,
      updated: Date.now()
    }));

    setInput("");
    setImage(null);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(m => ({
            role: m.role,
            content: m.text
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (!data.reply) throw new Error("Empty AI response.");

      updateChat(chatId, c => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: Date.now() + 1,
            role: "assistant",
            text: data.reply
          }
        ],
        updated: Date.now()
      }));

    } catch (error) {
      updateChat(chatId, c => ({
        ...c,
        messages: [
          ...c.messages,
          {
            id: Date.now() + 2,
            role: "assistant",
            text: "Sorry, something went wrong: " + error.message,
            error: true
          }
        ]
      }));
    } finally {
      setLoading(false);
      textArea.current?.focus();
    }
  }

  function copyText(message) {
    navigator.clipboard?.writeText(message.text);
    setCopied(message.id);
    setTimeout(() => setCopied(null), 1400);
  }

  return (
    <>
      <style>{css}</style>

      <div className="app">
        <div
          className={`overlay ${sidebar ? "show" : ""}`}
          onClick={() => setSidebar(false)}
        />

        <aside className={`sidebar ${sidebar ? "open" : ""}`}>
          <div className="logo">
            <div className="logo-icon"><Sparkles size={19} /></div>
            NEXORA
          </div>

          <button className="newbtn" onClick={newChat}>
            <Plus size={17} /> New chat
          </button>

          <div className="section">RECENT CONVERSATIONS</div>

          <div className="history">
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`history-item ${activeId === chat.id ? "active" : ""}`}
                onClick={() => {
                  setActiveId(chat.id);
                  setSidebar(false);
                }}
              >
                <MessageSquare size={14} />
                <span className="history-name">{chat.title}</span>
                <button
                  className="del"
                  onClick={e => deleteChat(chat.id, e)}
                  title="Delete conversation"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          <div className="sidefoot">
            <Sparkles size={13} style={{ display:"inline", marginRight:7 }} />
            NEXORA AI · Create without limits
          </div>
        </aside>

        <main className="main">
          <ThreeBackground />

          <header className="topbar">
            <div className="topleft">
              <button className="iconbtn" onClick={() => setSidebar(true)}>
                <Menu size={20} />
              </button>
              <div>
                <span className="model">NEXORA AI</span>
                <span className="status">Online</span>
              </div>
            </div>

            <button className="iconbtn" onClick={newChat}>
              <Plus size={20} />
            </button>
          </header>

          <section className="scroll">
            <div className="inner">
              {messages.length === 0 ? (
                <div className="welcome">
                  <div className="orb"><Sparkles size={31} /></div>
                  <h1>Ideas become <span>reality.</span></h1>
                  <p>
                    Your creative space for thinking, exploring,
                    building and bringing ideas to life.
                  </p>

                  <div className="cards">
                    <button className="suggestion" onClick={() => setInput("Help me brainstorm a creative idea.")}>
                      <b>✦ Creative thinking</b>
                      Explore a new idea with me.
                    </button>
                    <button className="suggestion" onClick={() => setInput("Explain a difficult topic in simple words.")}>
                      <b>◈ Learn something</b>
                      Make complex topics simple.
                    </button>
                    <button className="suggestion" onClick={() => setInput("Help me plan a new business.")}>
                      <b>⌘ Build something</b>
                      Turn a concept into a plan.
                    </button>
                    <button className="suggestion" onClick={() => setInput("Tell me an interesting story.")}>
                      <b>✧ Get inspired</b>
                      Discover something unexpected.
                    </button>
                  </div>
                </div>
              ) : (
                messages.map(m => (
                  <div className={`message ${m.role === "user" ? "user" : ""}`} key={m.id}>
                    {m.role === "assistant" && (
                      <div className="avatar ai"><Sparkles size={15} /></div>
                    )}

                    <div className="content">
                      {m.role === "user" ? (
                        <div className="bubble userbubble">
                          {m.text}
                          {m.image && (
                            <img className="msgimage" src={m.image} alt="Uploaded image" />
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="bubble aitext">{m.text}</div>
                          <div className="actions">
                            <button onClick={() => copyText(m)}>
                              {copied === m.id ? <Check size={13} /> : <Copy size={13} />}
                              {copied === m.id ? "Copied" : "Copy"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {m.role === "user" && <div className="avatar">U</div>}
                  </div>
                ))
              )}

              {loading && (
                <div className="message">
                  <div className="avatar ai"><Sparkles size={15} /></div>
                  <div className="typing">NEXORA is thinking...</div>
                </div>
              )}

              <div ref={bottom} />
            </div>
          </section>

          <footer className="composer-area">
            <div className="composer">
              {image && (
                <div className="preview">
                  <img src={image.preview} alt="Selected image" />
                  <div style={{fontSize:11,color:"#aaa"}}>{image.name}</div>
                  <button onClick={() => setImage(null)}><X size={13}/></button>
                </div>
              )}

              <textarea
                ref={textArea}
                rows={1}
                placeholder="Message NEXORA..."
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = Math.min(e.target.scrollHeight,150) + "px";
                }}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />

              <div className="composerbottom">
                <div className="tools">
                  <label className="upload">
                    <Paperclip size={16}/>
                    <span>Upload image</span>
                    <input
                      ref={fileInput}
                      type="file"
                      accept="image/*"
                      onChange={chooseImage}
                    />
                  </label>
                  <span className="hint">Max 5 MB</span>
                </div>

                <button
                  className="send"
                  onClick={sendMessage}
                  disabled={(!input.trim() && !image) || loading}
                >
                  <Send size={17}/>
                </button>
              </div>
            </div>

            <div className="disclaimer">
              NEXORA AI can make mistakes. Verify important information.
            </div>
          </footer>
        </main>
      </div>
    </>
  );
}
