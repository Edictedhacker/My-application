// pages/index.js
import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [name, setName] = useState("");
  const [entered, setEntered] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "system", text: "Ultron AI — Professional Intelligence. Ask anything." }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef(null);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (textArg) => {
    const text = (textArg ?? input).trim();
    if (!text) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text })
      });
      const j = await res.json();
      const reply = j?.reply ?? (j?.error ? `Error: ${j.error}` : "No reply");
      setMessages((m) => [...m, { role: "ultron", text: reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "ultron", text: "Network error — could not contact server." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main">
      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="logo"><img src="/ultron_logo.png" alt="Ultron" onError={(e)=>{e.target.style.display='none'}} style={{width:40,height:40}}/></div>
          <div>
            <h1>ULTRON AI</h1>
            <p>Professional Intelligence Suite</p>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{fontSize:13,color:'#6b7280'}}>{entered ? `User: ${name||'Guest'}` : 'Not signed in'}</div>
        </div>
      </header>

      {!entered ? (
        <div style={{maxWidth:440, margin:'40px auto', textAlign:'center'}}>
          <div style={{fontSize:18,fontWeight:700, marginBottom:8}}>Welcome to Ultron</div>
          <div style={{color:'#6b7280', marginBottom:16}}>Enter your display name to start a secure session</div>
          <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Your name (optional)" className="simple-input" />
          <div style={{height:12}} />
          <button className="btn" onClick={()=>setEntered(true)}>Continue</button>
        </div>
      ) : (
        <div className="panel">
          <div className="chat-col">
            <div ref={messagesRef} className="messages" aria-live="polite">
              {messages.map((m,i)=>(
                <div key={i} className={`msg ${m.role==="user" ? "user" : m.role==="ultron" ? "ultron" : "system"}`}>
                  <div style={{whiteSpace:'pre-wrap'}}>{m.text}</div>
                </div>
              ))}
              {loading && <div className="msg system">Ultron is processing…</div>}
            </div>

            <div className="input-row">
              <input
                value={input}
                onChange={(e)=>setInput(e.target.value)}
                onKeyDown={(e)=>{ if(e.key==='Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Type your command..."
                className="input"
                aria-label="Message input"
              />
              <button className="btn" onClick={()=>send()}>Send</button>
            </div>
          </div>

          <aside className="info-col">
            <h3>About</h3>
            <p>Ultron is connected to a server-backed LLM. Responses are generated securely on server side.</p>
            <h3 style={{marginTop:12}}>Status</h3>
            <p className="muted">Stable • Server-backed model</p>
            <div style={{marginTop:12}}>
              <h3>Tips</h3>
              <ul className="muted" style={{paddingLeft:18}}>
                <li>Use clear, step-oriented prompts for best results</li>
                <li>Press Enter to send (Shift+Enter for newline)</li>
              </ul>
            </div>
            <div style={{marginTop:'auto', fontSize:12, color:'#6b7280'}}>Powered by Ultron Core</div>
          </aside>
        </div>
      )}
    </div>
  );
}