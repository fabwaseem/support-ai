"use strict";var SupportAIWidget=(()=>{function R(){return"http://localhost:4000"}var $={cache:"no-store",credentials:"omit"};function S(){let r=R();if(!r)throw new Error("API_URL_NOT_CONFIGURED");return r}async function _(r){let a={};try{a=await r.json()}catch{}return a.code??"REQUEST_FAILED"}async function B(r){let a=await fetch(`${S()}/v1/chat/widget/${encodeURIComponent(r)}`,$);if(!a.ok)throw new Error(await _(a));return await a.json()}async function F(r,a){try{let n=await fetch(`${S()}/v1/chat/session/${encodeURIComponent(r)}/${encodeURIComponent(a)}`,$);return n.ok?await n.json():{messages:[]}}catch{return{messages:[]}}}async function ie(r,a,n){let o=await fetch(`${S()}/v1/chat/upload/presign`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:r,sessionId:a,fileName:n.name,mimeType:n.type||"application/octet-stream",fileSize:n.size})});if(!o.ok)throw new Error(await _(o));return await o.json()}async function se(r,a,n){if(!(await fetch(r,{method:"PUT",headers:{"Content-Type":n},body:a})).ok)throw new Error("UPLOAD_FAILED")}async function z(r,a,n){let o=await ie(r,a,n);return await se(o.uploadUrl,n,o.mimeType),{storageKey:o.storageKey,fileName:o.fileName,mimeType:o.mimeType,fileSize:o.fileSize}}async function j(r,a,n){let o=await fetch(`${S()}/v1/chat/message`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:r,sessionId:a,message:n.message,attachments:n.attachments,pageUrl:typeof window<"u"?window.location.href:void 0})});if(!o.ok)throw new Error(await _(o));let t=await o.json();return{id:t.messageId,role:t.role,content:t.content,createdAt:t.createdAt}}var q='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',I='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',W='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4 20-7z"/></svg>',Y='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',k='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 16h.01M16 16h.01"/></svg>';function le(r){return r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var de=/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]}]/g;function G(r){return le(r).replace(de,n=>`<a href="${n.replace(/"/g,"%22")}" target="_blank" rel="noopener noreferrer">${n}</a>`).replace(/`([^`\n]+)`/g,(n,o)=>`<code>${o}</code>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,"$1<em>$2</em>")}var ce="support-ai:session",J="support-ai:open";function K(){return typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,10)}`}function Q(r){let a=`${ce}:${r}`;try{let n=localStorage.getItem(a);if(n)return n;let o=K();return localStorage.setItem(a,o),o}catch{return K()}}function V(r){try{return localStorage.getItem(`${J}:${r}`)==="1"}catch{return!1}}function X(r,a){try{localStorage.setItem(`${J}:${r}`,a?"1":"0")}catch{}}function A(r){return`
:host {
  --sai-brand: ${r};
  --sai-brand-contrast: ${pe(r)};
  --sai-bg: #ffffff;
  --sai-fg: #0f172a;
  --sai-fg-muted: #64748b;
  --sai-border: #e2e8f0;
  --sai-bubble-bot: #f1f5f9;
  --sai-shadow: 0 24px 64px -12px rgba(15, 23, 42, 0.25), 0 0 1px rgba(15, 23, 42, 0.06);
  --sai-radius: 16px;
  --sai-radius-msg: 14px;
  --sai-font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  all: initial;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  -webkit-font-smoothing: antialiased;
}

@media (prefers-color-scheme: dark) {
  :host {
    --sai-bg: #0b1220;
    --sai-fg: #f1f5f9;
    --sai-fg-muted: #94a3b8;
    --sai-border: #1e293b;
    --sai-bubble-bot: #1e293b;
    --sai-shadow: 0 24px 64px -12px rgba(0, 0, 0, 0.55), 0 0 1px rgba(0, 0, 0, 0.6);
  }
}

* { box-sizing: border-box; font-family: var(--sai-font); }

.root {
  position: fixed;
  z-index: 2147483000;
  bottom: max(16px, env(safe-area-inset-bottom));
}
.root[data-position="bottom-right"] { right: max(16px, env(safe-area-inset-right)); left: auto; }
.root[data-position="bottom-left"]  { left:  max(16px, env(safe-area-inset-left));  right: auto; }

/* Bubble */
.bubble {
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  cursor: pointer;
  box-shadow: 0 12px 28px -8px rgba(15, 23, 42, 0.35), 0 4px 12px -4px rgba(15, 23, 42, 0.2);
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease;
  position: relative;
}
.bubble:hover { transform: scale(1.06); }
.bubble:active { transform: scale(0.96); }
.bubble:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--sai-brand) 50%, transparent);
  outline-offset: 3px;
}
.bubble svg { width: 26px; height: 26px; }
.bubble .icon-open  { transition: transform 200ms ease, opacity 150ms ease; }
.bubble .icon-close { position: absolute; transition: transform 200ms ease, opacity 150ms ease; opacity: 0; transform: rotate(-45deg) scale(0.6); }
.root[data-open="true"] .icon-open  { opacity: 0; transform: rotate(45deg) scale(0.6); }
.root[data-open="true"] .icon-close { opacity: 1; transform: rotate(0) scale(1); }

.badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9999px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  display: none;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--sai-bg);
}
.root[data-unread="true"] .badge { display: inline-flex; }

/* Panel */
.panel {
  position: absolute;
  bottom: 72px;
  width: min(380px, calc(100vw - 24px));
  max-height: min(640px, calc(100vh - 96px));
  background: var(--sai-bg);
  border-radius: var(--sai-radius);
  box-shadow: var(--sai-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  transform: translateY(12px) scale(0.97);
  transform-origin: bottom right;
  pointer-events: none;
  transition: opacity 200ms ease, transform 200ms cubic-bezier(0.34, 1.32, 0.64, 1);
  border: 1px solid var(--sai-border);
}
.root[data-position="bottom-right"] .panel { right: 0; left: auto; transform-origin: bottom right; }
.root[data-position="bottom-left"]  .panel { left: 0; right: auto; transform-origin: bottom left;  }
.root[data-open="true"] .panel {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

/* Header */
.header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
}
.header .avatar {
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.15);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.header .avatar img { width: 100%; height: 100%; object-fit: cover; }
.header .title { font-weight: 600; font-size: 15px; line-height: 1.2; }
.header .subtitle {
  font-size: 12px;
  opacity: 0.85;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}
.header .dot {
  width: 8px; height: 8px; border-radius: 9999px;
  background: #4ade80;
  box-shadow: 0 0 0 0 rgba(74, 222, 128, 0.6);
  animation: sai-pulse 2s infinite;
}
@keyframes sai-pulse {
  0%   { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0.6); }
  70%  { box-shadow: 0 0 0 8px rgba(74, 222, 128, 0);   }
  100% { box-shadow: 0 0 0 0   rgba(74, 222, 128, 0);   }
}
.header .meta { flex: 1; min-width: 0; }
.header .close {
  background: transparent;
  border: 0;
  color: var(--sai-brand-contrast);
  cursor: pointer;
  padding: 4px;
  border-radius: 8px;
  opacity: 0.85;
  display: inline-flex;
}
.header .close:hover { opacity: 1; background: rgba(255, 255, 255, 0.1); }

/* Messages */
.messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  scroll-behavior: smooth;
}
.messages::-webkit-scrollbar { width: 8px; }
.messages::-webkit-scrollbar-thumb { background: var(--sai-border); border-radius: 999px; }

.row { display: flex; gap: 8px; align-items: flex-end; }
.row.user { justify-content: flex-end; }
.row .av {
  width: 26px; height: 26px; border-radius: 9999px;
  background: var(--sai-bubble-bot);
  display: inline-flex; align-items: center; justify-content: center;
  overflow: hidden; flex-shrink: 0;
  color: var(--sai-fg-muted);
}
.row .av img { width: 100%; height: 100%; object-fit: cover; }
.row.user .av { display: none; }

.msg {
  max-width: 78%;
  padding: 9px 13px;
  border-radius: var(--sai-radius-msg);
  font-size: 14px;
  line-height: 1.45;
  word-break: break-word;
  white-space: pre-wrap;
  animation: sai-msg-in 220ms cubic-bezier(0.34, 1.32, 0.64, 1);
}
@keyframes sai-msg-in {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: translateY(0);   }
}
.row.bot  .msg { background: var(--sai-bubble-bot); color: var(--sai-fg); border-bottom-left-radius: 4px; }
.row.user .msg { background: var(--sai-brand); color: var(--sai-brand-contrast); border-bottom-right-radius: 4px; }
.msg a { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.msg code {
  background: rgba(15, 23, 42, 0.08);
  padding: 1px 5px;
  border-radius: 4px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 12.5px;
}
.row.user .msg code { background: rgba(255, 255, 255, 0.22); }

.attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}
.attachments img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 10px;
  object-fit: cover;
  cursor: pointer;
}
.file-card {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.06);
  font-size: 12px;
  text-decoration: none;
  color: inherit;
}
.row.user .file-card { background: rgba(255, 255, 255, 0.15); }
.file-card:hover { text-decoration: underline; }

.pending {
  display: none;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 12px 8px;
}
.pending[data-visible="true"] { display: flex; }
.pending-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  padding: 4px 8px 4px 10px;
  border-radius: 9999px;
  background: var(--sai-bubble-bot);
  font-size: 11px;
  color: var(--sai-fg-muted);
}
.pending-chip button {
  border: 0;
  background: transparent;
  color: var(--sai-fg-muted);
  cursor: pointer;
  padding: 0;
  line-height: 1;
  font-size: 14px;
}
.pending-chip button:hover { color: var(--sai-fg); }

.typing {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  background: var(--sai-bubble-bot);
  color: var(--sai-fg-muted);
  border-radius: var(--sai-radius-msg);
  border-bottom-left-radius: 4px;
}
.typing span {
  width: 6px; height: 6px; border-radius: 9999px;
  background: currentColor;
  opacity: 0.4;
  animation: sai-dot 1.2s infinite;
}
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes sai-dot {
  0%, 60%, 100% { transform: translateY(0);   opacity: 0.35; }
  30%           { transform: translateY(-3px); opacity: 1;    }
}

.error {
  margin: 0 14px 8px;
  padding: 8px 12px;
  background: color-mix(in srgb, #ef4444 12%, transparent);
  color: #b91c1c;
  border: 1px solid color-mix(in srgb, #ef4444 30%, transparent);
  border-radius: 10px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.error button {
  background: transparent;
  border: 0;
  color: #b91c1c;
  font-weight: 600;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
}
.error button:hover { background: rgba(185, 28, 28, 0.1); }

/* Form */
.form {
  padding: 10px 12px 12px;
  border-top: 1px solid var(--sai-border);
  background: var(--sai-bg);
  display: flex;
  gap: 6px;
  align-items: flex-end;
}
.attach {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 1px solid var(--sai-border);
  background: var(--sai-bg);
  color: var(--sai-fg-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: color 150ms ease, border-color 150ms ease;
}
.attach:hover:not(:disabled) {
  color: var(--sai-brand);
  border-color: var(--sai-brand);
}
.attach:disabled { opacity: 0.45; cursor: not-allowed; }
.attach svg { width: 18px; height: 18px; }
.file-input { display: none; }
.input-wrap {
  flex: 1;
  background: var(--sai-bubble-bot);
  border: 1px solid transparent;
  border-radius: 12px;
  padding: 8px 12px;
  transition: border-color 150ms ease, background 150ms ease;
}
.input-wrap:focus-within {
  border-color: var(--sai-brand);
  background: var(--sai-bg);
}
.input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  line-height: 1.45;
  resize: none;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  max-height: 120px;
  overflow-y: auto;
  padding: 2px 0;
}
.input::placeholder { color: var(--sai-fg-muted); }
.send {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: 0;
  background: var(--sai-brand);
  color: var(--sai-brand-contrast);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 120ms ease, opacity 120ms ease;
  flex-shrink: 0;
}
.send:hover:not(:disabled) { transform: translateY(-1px); }
.send:disabled { opacity: 0.45; cursor: not-allowed; }
.send svg { width: 18px; height: 18px; }

.footer {
  text-align: center;
  font-size: 11px;
  color: var(--sai-fg-muted);
  padding: 0 0 10px;
}
.footer a { color: inherit; text-decoration: none; }
.footer a:hover { color: var(--sai-fg); }

/* Mobile full-screen */
@media (max-width: 520px) {
  .root { right: 12px !important; left: 12px !important; bottom: 12px; }
  .root[data-open="true"] .panel {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    border: 0;
    transform: none;
  }
  .root[data-open="true"] .bubble { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
}
`}function pe(r){let a=/^#?([0-9a-f]{3,8})$/i.exec(r.trim());if(!a)return"#ffffff";let n=a[1]??"";if(n.length===3&&(n=n.split("").map(f=>f+f).join("")),n.length<6)return"#ffffff";let o=parseInt(n.slice(0,2),16),t=parseInt(n.slice(2,4),16),g=parseInt(n.slice(4,6),16);return(.299*o+.587*t+.114*g)/255>.6?"#0f172a":"#ffffff"}var Z="support-ai-widget-host",ee=3,ue="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";function te(r){if(document.getElementById(Z))return;let a=document.createElement("div");a.id=Z,a.style.all="initial",document.body.appendChild(a);let n=a.attachShadow({mode:"open"}),o=document.createElement("style");n.appendChild(o);let t=ge(n);o.textContent=A("#0066FF");let g=Q(r),m=null,f=!1,v=null,M=!0,b=0,u=[];function y(e){t.root.dataset.open=e?"true":"false",X(r,e),e&&(b=0,O(),requestAnimationFrame(()=>{t.input.focus(),w()}))}function re(){y(t.root.dataset.open!=="true")}function O(){b>0?(t.root.dataset.unread="true",t.badge.textContent=b>9?"9+":String(b)):(t.root.dataset.unread="false",t.badge.textContent="")}function H(e,i){t.errorText.textContent=e,t.errorWrap.style.display="flex",v=i??null,t.errorWrap.querySelector("button").style.display=i?"inline-flex":"none"}function N(){t.errorWrap.style.display="none",t.errorText.textContent="",v=null}function w(e=!1){(e||M)&&(t.messages.scrollTop=t.messages.scrollHeight)}function h(){let e=!f&&(t.input.value.trim().length>0||u.length>0);t.send.disabled=!e,t.attachBtn.disabled=f||u.length>=ee}function E(){t.pending.innerHTML="",t.pending.dataset.visible=u.length>0?"true":"false";for(let e of u){let i=document.createElement("span");i.className="pending-chip";let s=document.createElement("span");s.textContent=e.file.name;let l=document.createElement("button");l.type="button",l.setAttribute("aria-label","Remove file"),l.textContent="\xD7",l.addEventListener("click",()=>{let c=u.findIndex(d=>d.id===e.id);c>=0&&u.splice(c,1),E(),h()}),i.appendChild(s),i.appendChild(l),t.pending.appendChild(i)}h()}function ae(e,i,s){if(i.length===0)return;let l=document.createElement("div");l.className="attachments";for(let c of i)if(c.kind==="image"){let d=document.createElement("img");d.src=c.url,d.alt=c.fileName,d.loading="lazy",d.addEventListener("click",()=>window.open(c.url,"_blank")),l.appendChild(d)}else{let d=document.createElement("a");d.className="file-card",d.href=c.url,d.target="_blank",d.rel="noopener noreferrer",d.textContent=`\u{1F4CE} ${c.fileName}`,l.appendChild(d)}e.appendChild(l)}function T(e){if(e.role==="system")return;let i=document.createElement("div");if(i.className=`row ${e.role==="user"?"user":"bot"}`,e.role!=="user"){let l=document.createElement("div");if(l.className="av",m?.botAvatarUrl){let c=document.createElement("img");c.src=m.botAvatarUrl,c.alt="",l.appendChild(c)}else l.innerHTML=k;i.appendChild(l)}let s=document.createElement("div");s.className="msg",e.content&&!e.content.startsWith("[Shared")&&(s.innerHTML=G(e.content)),e.attachments?.length&&ae(s,e.attachments,e.role==="user"),i.appendChild(s),t.messages.appendChild(i),e.role==="assistant"&&t.root.dataset.open!=="true"&&e.id!=="welcome"&&(b+=1,O()),w()}function oe(){let e=document.createElement("div");e.className="row bot",e.dataset.typing="true";let i=document.createElement("div");i.className="av",i.innerHTML=k;let s=document.createElement("div");return s.className="typing",s.innerHTML="<span></span><span></span><span></span>",e.appendChild(i),e.appendChild(s),t.messages.appendChild(e),w(),e}function U(e){f=e,h()}async function L(){if(!m||f)return;let e=t.input.value.trim(),i=[...u];if(!e&&i.length===0)return;N();let s=e,l=i.map(p=>p.file);t.input.value="",u.length=0,E(),D(),U(!0);let c={id:`local-${Date.now().toString(36)}`,role:"user",content:e||`[Sending ${l.length} file(s)\u2026]`,createdAt:new Date().toISOString(),attachments:l.map((p,x)=>({id:`local-a-${x.toString()}`,kind:p.type.startsWith("image/")?"image":"document",mimeType:p.type,fileName:p.name,fileSize:p.size,url:p.type.startsWith("image/")?URL.createObjectURL(p):"#"}))};T(c);let d=oe();try{let p=await Promise.all(l.map(C=>z(m.publicKey,g,C))),x=await j(m.publicKey,g,{message:s||void 0,attachments:p});d.remove(),T(x)}catch(p){d.remove();let x=p instanceof Error?p.message:"REQUEST_FAILED";H(P(x),()=>{t.input.value=s;for(let C of l)u.push({id:`retry-${Date.now().toString(36)}`,file:C});E(),L()})}finally{U(!1),t.input.focus()}}function P(e){switch(e){case"RATE_LIMITED":return"Sending too fast. Please slow down.";case"ORIGIN_NOT_ALLOWED":return"This widget isn't allowed on this site.";case"WIDGET_INACTIVE":case"WIDGET_NOT_FOUND":return"The widget is unavailable right now.";case"STORAGE_NOT_CONFIGURED":return"File uploads are not enabled on the server yet.";case"FILE_TOO_LARGE":return"That file is too large.";case"FILE_TYPE_NOT_ALLOWED":return"That file type is not supported.";case"UPLOAD_FAILED":return"Could not upload the file. Check storage configuration.";case"FILE_NOT_UPLOADED":return"Upload did not complete. Please try again.";case"OPENAI_UNAVAILABLE":case"OPENAI_TIMEOUT":return"Assistant is taking a moment. Try again.";default:return"Something went wrong. Please try again."}}function D(){t.input.style.height="auto",t.input.style.height=`${Math.min(t.input.scrollHeight,120)}px`}t.bubble.addEventListener("click",()=>re()),t.closeBtn.addEventListener("click",()=>y(!1)),t.attachBtn.addEventListener("click",()=>t.fileInput.click()),t.fileInput.addEventListener("change",()=>{let e=t.fileInput.files;if(e){for(let i of Array.from(e)){if(u.length>=ee)break;u.push({id:`p-${Date.now().toString(36)}`,file:i})}t.fileInput.value="",E()}}),t.messages.addEventListener("scroll",()=>{let{scrollTop:e,scrollHeight:i,clientHeight:s}=t.messages;M=i-(e+s)<32}),t.input.addEventListener("input",()=>{D(),h()}),t.input.addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),L()),e.key==="Escape"&&y(!1)}),t.send.addEventListener("click",()=>{L()}),t.errorWrap.querySelector("button").addEventListener("click",()=>{v&&v(),N()}),(async()=>{try{let e=await B(r);if(m=e,o.textContent=A(e.brandColor),t.root.dataset.position=e.position,t.headerTitle.textContent=e.botName||"Support",t.headerSubtitle.innerHTML=`<span class="dot"></span><span>Online \xB7 ${me(e.companyName)}</span>`,t.headerAvatar.innerHTML="",e.botAvatarUrl){let s=document.createElement("img");s.src=e.botAvatarUrl,s.alt="",t.headerAvatar.appendChild(s)}else t.headerAvatar.innerHTML=k;t.input.placeholder=e.placeholder||"Type a message\u2026";let i=await F(r,g);if(i.messages.length>0)for(let s of i.messages)T(s);else e.welcomeMessage&&T({id:"welcome",role:"assistant",content:e.welcomeMessage,createdAt:new Date().toISOString()});w(!0),V(r)&&y(!0),h()}catch(e){let i=e instanceof Error?e.message:"WIDGET_NOT_FOUND";t.headerTitle.textContent="Support",t.input.placeholder="Unavailable",t.input.disabled=!0,t.send.disabled=!0,t.attachBtn.disabled=!0,H(P(i))}})()}function ge(r){let a=document.createElement("div");a.className="root",a.dataset.position="bottom-right",a.dataset.open="false",a.dataset.unread="false";let n=document.createElement("div");n.className="panel",n.setAttribute("role","dialog"),n.setAttribute("aria-label","Support chat"),n.innerHTML=`
    <div class="header">
      <div class="avatar"></div>
      <div class="meta">
        <div class="title"><span></span></div>
        <div class="subtitle"></div>
      </div>
      <button class="close" type="button" aria-label="Close chat">${I}</button>
    </div>
    <div class="messages" role="log" aria-live="polite"></div>
    <div class="error" style="display:none">
      <span></span>
      <button type="button">Retry</button>
    </div>
    <div class="pending" data-visible="false"></div>
    <form class="form" novalidate>
      <input class="file-input" type="file" multiple accept="${ue}" />
      <button class="attach" type="button" aria-label="Attach file">${Y}</button>
      <div class="input-wrap">
        <textarea class="input" rows="1" autocomplete="off" spellcheck="true"></textarea>
      </div>
      <button class="send" type="submit" aria-label="Send" disabled>${W}</button>
    </form>
    <div class="footer"><a href="https://support-ai.com" target="_blank" rel="noopener noreferrer">Powered by Support AI</a></div>
  `;let o=document.createElement("button");return o.className="bubble",o.type="button",o.setAttribute("aria-label","Open chat"),o.innerHTML=`
    <span class="icon-open">${q}</span>
    <span class="icon-close">${I}</span>
    <span class="badge" aria-hidden="true"></span>
  `,a.appendChild(n),a.appendChild(o),r.appendChild(a),n.querySelector(".form").addEventListener("submit",g=>{g.preventDefault()}),{root:a,bubble:o,panel:n,headerTitle:n.querySelector(".header .title span"),headerSubtitle:n.querySelector(".header .subtitle"),headerAvatar:n.querySelector(".header .avatar"),closeBtn:n.querySelector(".header .close"),messages:n.querySelector(".messages"),errorWrap:n.querySelector(".error"),errorText:n.querySelector(".error span"),pending:n.querySelector(".pending"),fileInput:n.querySelector(".file-input"),attachBtn:n.querySelector(".attach"),input:n.querySelector(".input"),send:n.querySelector(".send"),badge:o.querySelector(".badge")}}function me(r){return r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function fe(){let a=document.currentScript?.getAttribute("data-widget-id");return a||(document.querySelector("script[data-widget-id]")?.getAttribute("data-widget-id")??null)}function ne(){let r=fe();!r||r==="WIDGET_PUBLIC_KEY_HERE"||te(r)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ne,{once:!0}):ne();})();
