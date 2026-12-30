"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type SavedItem = { id: string; title: string; content: string; created_at: string };

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin"|"signup">("signup");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("Outfit ideas");
  const [prompt, setPrompt] = useState("");
  const [extra, setExtra] = useState("");
  const [result, setResult] = useState("");
  const [items, setItems] = useState<SavedItem[]>([]);
  const [file, setFile] = useState<File|null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({data}) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session?.user) loadSaved(); }, [session]);

  async function loadSaved() {
    const { data, error } = await supabase.from("saved_items").select("*").order("created_at", {ascending:false}).limit(30);
    if (!error && data) setItems(data as SavedItem[]);
  }

  async function authenticate() {
    setBusy(true); setMessage("");
const action = mode === "signup"
  ? supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "https://thread-and-tone-xi.vercel.app/"
      }
    })
  : supabase.auth.signInWithPassword({email,password});    const {data,error} = await action;
    if (error) setMessage(error.message);
    else if (mode === "signup" && !data.session) setMessage("Check your email to confirm your account, then sign in.");
    else setSession(data.session);
    setBusy(false);
  }

  async function runAI() {
    if (!session) return;
    setBusy(true); setMessage(""); setResult("");
    try {
      const headers = { "Content-Type":"application/json", "Authorization":`Bearer ${session.access_token}` };
      const payload: any = { action: tab, prompt, extra };
      const response = await fetch("/api/ai", {method:"POST", headers, body:JSON.stringify(payload)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      setResult(data.result);
    } catch (e:any) { setMessage(e.message); }
    setBusy(false);
  }

  async function uploadAndAnalyze() {
    if (!file || !session) return;
    setBusy(true); setMessage(""); setResult("");
    try {
      const form = new FormData(); form.append("file", file); form.append("action", tab); form.append("prompt", prompt); form.append("extra", extra);
      const response = await fetch("/api/document", {method:"POST", headers:{"Authorization":`Bearer ${session.access_token}`}, body:form});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      setResult(data.result);
    } catch(e:any) { setMessage(e.message); }
    setBusy(false);
  }

  async function saveResult() {
    if (!result) return;
    const title = prompt.trim().slice(0,80) || "Saved result";
    const {error} = await supabase.from("saved_items").insert({title, content:result, owner_id:session.user.id});
    if (error) setMessage(error.message); else { setMessage("Saved to your library."); loadSaved(); }
  }

  if (!session) return <main className="shell" style={{"--accent":"#9b5d69","--soft":"#f7e9ec","--hero":"#f4e8e8"} as React.CSSProperties}>
    <div className="topbar"><div className="brand">THREAD & TONE<span>.</span></div><span className="muted">Your personal workspace</span></div>
    <section className="auth">
      <div className="eyebrow">WELCOME TO THREAD & TONE</div><h2>{mode==="signup"?"Create your account":"Welcome back"}</h2>
      <p className="muted">Sign in to save your work and access your personal AI tools.</p>
      <label className="label">Email</label><input className="field" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
      <label className="label">Password</label><input className="field" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/>
      {message && <div className="notice">{message}</div>}
      <button className="btn" style={{width:"100%",marginTop:18}} disabled={busy||!email||password.length<8} onClick={authenticate}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"}</button>
      <p className="muted" style={{marginTop:18,fontSize:13}}>{mode==="signup"?"Already registered?":"New here?"} <button className="ghost" onClick={()=>setMode(mode==="signup"?"signin":"signup")}>{mode==="signup"?"Sign in":"Create an account"}</button></p>
    </section><div className="footer">Secure account access · Your work stays in your account</div>
  </main>;

  return <main className="shell" style={{"--accent":"#9b5d69","--soft":"#f7e9ec","--hero":"#f4e8e8"} as React.CSSProperties}>
    <header className="topbar"><div className="brand">THREAD & TONE<span>.</span></div><div className="row"><span className="muted">{session.user.email}</span><button className="btn secondary" onClick={()=>supabase.auth.signOut()}>Sign out</button></div></header>
    <div className="main">
      <section className="hero"><div><div className="eyebrow">YOUR AI-POWERED WORKSPACE</div><h1>Thread & Tone — AI Fashion Stylist</h1><p className="muted">A personal styling studio for thoughtful outfits, colour combinations and everyday confidence.</p></div><div style={{fontSize:64}}>#f4e8e8_ICON</div></section>
      <div className="tabs">{["Outfit ideas","Occasion styling","Colour matching","Style advice"].map(t=><button key={t} className={"tab "+(tab===t?"active":"")} onClick={()=>{setTab(t);setResult("");}}>{t}</button>)}</div>
      <section className="card">
        <div className="eyebrow">AI WORKSPACE</div><h2>Create an outfit</h2><p className="muted">Tell the stylist what you are dressing for, what pieces you own, your preferred colours and your comfort requirements. You can also request a capsule wardrobe or packing list.</p>
        <label className="label">Describe what you need</label>
        <textarea className="field" rows={4} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Write your request here…"/>
        <label className="label">Additional details (optional)</label>
        <input className="field" value={extra} onChange={e=>setExtra(e.target.value)} placeholder="Add preferences, context or constraints"/>
        {<div className="notice">Tip: describe the clothes you own, colours, fit preferences and occasion for better recommendations.</div>}
        {message && <div className="notice">{message}</div>}
        <div className="row" style={{marginTop:18}}><button className="btn" disabled={busy||(!prompt.trim()&&!file)} onClick={runAI}>{busy?"Working…":"Generate with AI"}</button><button className="btn secondary" onClick={()=>{setPrompt("");setExtra("");setResult("");setMessage("");}}>Clear</button></div>
      </section>
      {result && <section style={{marginTop:24}}><div className="row" style={{justifyContent:"space-between"}}><h2>Your result</h2><button className="btn secondary" onClick={saveResult}>Save to library</button></div><div className="result">{result}</div></section>}
      <section style={{marginTop:34}}><div className="row" style={{justifyContent:"space-between"}}><h2>Your saved library</h2><span className="muted">{items.length} saved</span></div>
        {items.length===0?<p className="muted">Your saved work will appear here.</p>:<div className="grid">{items.map(item=><article className="card" key={item.id}><div className="eyebrow">{new Date(item.created_at).toLocaleDateString()}</div><h3>{item.title}</h3><p className="muted" style={{whiteSpace:"pre-wrap"}}>{item.content.slice(0,180)}{item.content.length>180?"…":""}</p></article>)}</div>}
      </section>
    </div><div className="footer">THREAD & TONE · Thoughtful tools, powered by AI</div>
  </main>;
}
