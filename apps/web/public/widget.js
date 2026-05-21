"use strict";var SupportAIWidget=(()=>{function X(){return"http://localhost:4000"}var R={cache:"no-store",credentials:"omit"};function b(){let n=X();if(!n)throw new Error("API_URL_NOT_CONFIGURED");return n}async function v(n){let r={};try{r=await n.json()}catch{}return r.code??"REQUEST_FAILED"}async function ee(n){let r=await fetch(`${b()}/v1/chat/widget/${encodeURIComponent(n)}`,R);if(!r.ok)throw new Error(await v(r));return await r.json()}async function te(n,r){let a=await fetch(`${b()}/v1/chat/visitor/${encodeURIComponent(n)}/${encodeURIComponent(r)}/conversations`,R);if(!a.ok)throw new Error(await v(a));return(await a.json()).conversations??[]}async function ae(n,r){let a=await fetch(`${b()}/v1/chat/conversations`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r})});if(!a.ok)throw new Error(await v(a));return(await a.json()).conversationId}async function ne(n,r,a){let i=new URL(`${b()}/v1/chat/conversation/${encodeURIComponent(n)}/${encodeURIComponent(a)}`);i.searchParams.set("sessionId",r);let s=await fetch(i.toString(),R);if(!s.ok)throw new Error(await v(s));return(await s.json()).messages??[]}async function je(n,r,a,i){let s=await fetch(`${b()}/v1/chat/upload/presign`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r,conversationId:a,fileName:i.name,mimeType:i.type||"application/octet-stream",fileSize:i.size})});if(!s.ok)throw new Error(await v(s));return await s.json()}async function Ze(n,r,a){if(!(await fetch(n,{method:"PUT",headers:{"Content-Type":a},body:r})).ok)throw new Error("UPLOAD_FAILED")}async function re(n,r,a,i){let s=await je(n,r,a,i);return await Ze(s.uploadUrl,i,s.mimeType),{storageKey:s.storageKey,fileName:s.fileName,mimeType:s.mimeType,fileSize:s.fileSize}}async function oe(n,r,a){let i=new URL(`${b()}/v1/chat/conversation/${encodeURIComponent(n)}/${encodeURIComponent(a)}/transcript`);i.searchParams.set("sessionId",r);let s=await fetch(i.toString(),R);if(!s.ok)throw new Error(await v(s));let t=await s.blob(),u="conversation.txt",c=s.headers.get("Content-Disposition");if(c){let m=/filename="?([^";\n]+)"?/i.exec(c);m?.[1]&&(u=m[1].trim())}let h=URL.createObjectURL(t),g=document.createElement("a");g.href=h,g.download=u,g.rel="noopener",document.body.appendChild(g),g.click(),g.remove(),URL.revokeObjectURL(h)}async function ie(n,r,a,i){let s=await fetch(`${b()}/v1/chat/message`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r,conversationId:a,message:i.message,attachments:i.attachments,pageUrl:typeof window<"u"?window.location.href:void 0})});if(!s.ok)throw new Error(await v(s));let t=await s.json();return{id:t.messageId,role:t.role,content:t.content,createdAt:t.createdAt}}var se='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"/></svg>';var le='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M144,104V64a8,8,0,0,1,16,0V84.69l42.34-42.35a8,8,0,0,1,11.32,11.32L171.31,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm-40,40H64a8,8,0,0,0,0,16H84.69L42.34,202.34a8,8,0,0,0,11.32,11.32L96,171.31V192a8,8,0,0,0,16,0V152A8,8,0,0,0,104,144Zm67.31,16H192a8,8,0,0,0,0-16H152a8,8,0,0,0-8,8v40a8,8,0,0,0,16,0V171.31l42.34,42.35a8,8,0,0,0,11.32-11.32ZM104,56a8,8,0,0,0-8,8V84.69L53.66,42.34A8,8,0,0,0,42.34,53.66L84.69,96H64a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V64A8,8,0,0,0,104,56Z"/></svg>';var de='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32ZM208,152a8,8,0,0,0-8,8v28.69l-42.34-42.35a8,8,0,0,0-11.32,11.32L188.69,200H160a8,8,0,0,0,0,16h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152ZM67.31,56H96a8,8,0,0,0,0-16H48a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31l42.34,42.35a8,8,0,0,0,11.32-11.32Z"/></svg>';var ce='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>';var pe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>';var me='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>';var ue='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z"/></svg>';var ge='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/></svg>';var fe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/></svg>';var he='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z"/></svg>';var be='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/></svg>';var ve='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16Zm-52-56H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Z"/></svg>';var xe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.07,48c-10.29,17.79-27.4,28-46.93,28s-36.63-10.2-46.92-28a8,8,0,1,1,13.84-8c7.47,12.91,19.21,20,33.08,20s25.61-7.1,33.07-20a8,8,0,0,1,13.86,8Z"/></svg>';var we='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>';var it={x:we,home:fe,messages:ue,chat:me,back:se,send:be,"arrow-up":ce,attach:he,smile:xe,more:ge,bot:ve,"arrows-out":de,"arrows-in":le,download:pe},st=new DOMParser;function F(n,r=20){let a=it[n];if(!a)return document.createElementNS("http://www.w3.org/2000/svg","svg");let s=st.parseFromString(a,"image/svg+xml").documentElement;return s.setAttribute("width",String(r)),s.setAttribute("height",String(r)),s.setAttribute("class","phosphor"),s.setAttribute("aria-hidden","true"),document.importNode(s,!0)}function W(n,r,a){let i=a??(Number(n.getAttribute("data-size"))||20);n.replaceChildren(F(r,i))}function ye(n){n.querySelectorAll("[data-icon]").forEach(r=>{let a=r.getAttribute("data-icon");a&&W(r,a)})}function lt(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var dt=/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]}]/g;function Ee(n){return lt(n).replace(dt,a=>`<a href="${a.replace(/"/g,"%22")}" target="_blank" rel="noopener noreferrer">${a}</a>`).replace(/`([^`\n]+)`/g,(a,i)=>`<code>${i}</code>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,"$1<em>$2</em>")}var ct="support-ai:visitor",Se="support-ai:open";function Le(){return typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,10)}`}function Me(n){let r=`${ct}:${n}`;try{let a=localStorage.getItem(r);if(a)return a;let i=Le();return localStorage.setItem(r,i),i}catch{return Le()}}function Te(n){try{return localStorage.getItem(`${Se}:${n}`)==="1"}catch{return!1}}function ke(n,r){try{localStorage.setItem(`${Se}:${n}`,r?"1":"0")}catch{}}function He(n){let r=new Date(n).getTime(),a=Date.now(),i=Math.max(0,a-r),s=Math.floor(i/6e4);if(s<1)return"Just now";if(s<60)return`${s}m ago`;let t=Math.floor(s/60);if(t<24)return`${t}h ago`;let u=Math.floor(t/24);return u<7?`${u}d ago`:new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric"})}function G(n){let r=Ce(n,"#0c1222",.78),a=Ce(n,"#f0fdf9",.22),i=`linear-gradient(145deg, color-mix(in srgb, ${n} 22%, #f7fee7) 0%, color-mix(in srgb, ${n} 38%, #ecfccb) 42%, #fafaf9 100%)`;return`
:host {
  --sai-brand: ${n};
  --sai-brand-dark: ${r};
  --sai-brand-soft: ${a};
  --sai-home-gradient: ${i};
  --sai-bg: #fafafa;
  --sai-surface: #ffffff;
  --sai-fg: #0c1222;
  --sai-fg-muted: #64748b;
  --sai-border: rgba(15, 23, 42, 0.08);
  --sai-bubble-bot: #f1f5f9;
  --sai-shadow: 0 32px 64px -16px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(15, 23, 42, 0.04);
  --sai-radius-xl: 28px;
  --sai-radius-lg: 20px;
  --sai-radius-md: 14px;
  --sai-radius-sm: 10px;
  --sai-font: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  all: initial;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  -webkit-font-smoothing: antialiased;
}

* { box-sizing: border-box; font-family: var(--sai-font); }

.phosphor {
  display: block;
  flex-shrink: 0;
  fill: currentColor;
}

.root {
  position: fixed;
  z-index: 2147483000;
  bottom: max(20px, env(safe-area-inset-bottom));
}
.root[data-position="bottom-right"] { right: max(20px, env(safe-area-inset-right)); left: auto; }
.root[data-position="bottom-left"]  { left:  max(20px, env(safe-area-inset-left));  right: auto; }

.bubble {
  width: 60px;
  height: 60px;
  border-radius: 9999px;
  background: linear-gradient(135deg, var(--sai-brand-dark) 0%, color-mix(in srgb, var(--sai-brand) 70%, #000) 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 0;
  cursor: pointer;
  box-shadow:
    0 20px 40px -12px color-mix(in srgb, var(--sai-brand-dark) 55%, transparent),
    0 0 0 1px rgba(255,255,255,0.12) inset;
  transition: transform 200ms cubic-bezier(0.34, 1.4, 0.64, 1), box-shadow 200ms ease;
  position: relative;
}
.bubble:hover {
  transform: scale(1.06) translateY(-2px);
  box-shadow:
    0 28px 48px -12px color-mix(in srgb, var(--sai-brand-dark) 50%, transparent),
    0 0 0 1px rgba(255,255,255,0.15) inset;
}
.bubble:active { transform: scale(0.96); }
.bubble .i { display: flex; color: #fff; }
.bubble .icon-open,
.bubble .icon-close {
  position: absolute;
  display: flex;
  transition: opacity 180ms ease, transform 200ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.bubble .icon-close { opacity: 0; transform: scale(0.5) rotate(-90deg); }
.root[data-open="true"] .icon-open  { opacity: 0; transform: scale(0.5) rotate(90deg); }
.root[data-open="true"] .icon-close { opacity: 1; transform: scale(1) rotate(0); }

.badge {
  position: absolute;
  top: -2px;
  right: -2px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 9999px;
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: none;
  align-items: center;
  justify-content: center;
  border: 2.5px solid #fff;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.45);
}
.root[data-unread="true"] .badge { display: inline-flex; }

.panel {
  position: absolute;
  bottom: 76px;
  width: min(400px, calc(100vw - 32px));
  height: min(min(720px, 82vh), calc(100vh - 100px));
  max-height: min(720px, calc(100vh - 100px));
  background: var(--sai-surface);
  border-radius: var(--sai-radius-xl);
  box-shadow: var(--sai-shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  opacity: 0;
  transform: translateY(16px) scale(0.96);
  pointer-events: none;
  transition:
    opacity 220ms ease,
    transform 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    width 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    top 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    bottom 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    left 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    right 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    height 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    max-height 320ms cubic-bezier(0.34, 1.32, 0.64, 1),
    border-radius 280ms ease;
  border: 1px solid var(--sai-border);
}
.root[data-position="bottom-right"] .panel { right: 0; transform-origin: bottom right; }
.root[data-position="bottom-left"]  .panel { left: 0;  transform-origin: bottom left;  }
.root[data-open="true"] .panel {
  opacity: 1;
  transform: translateY(0) scale(1);
  pointer-events: auto;
}

.root[data-open="true"] .panel[data-expanded="true"] {
  width: min(720px, calc(100vw - 64px));
  height: calc(
    100vh - 48px - 76px - max(20px, env(safe-area-inset-bottom))
  );
  max-height: calc(
    100vh - 48px - 76px - max(20px, env(safe-area-inset-bottom))
  );
}

.shell {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--sai-bg);
}

.screen {
  display: none;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.shell[data-screen="home"] .screen[data-view="home"],
.shell[data-screen="messages"] .screen[data-view="messages"],
.shell[data-screen="chat"] .screen[data-view="chat"] {
  display: flex;
}

/* Home */
.home-hero {
  background: var(--sai-home-gradient);
  padding: 24px 22px 32px;
  border-radius: 0 0 var(--sai-radius-lg) var(--sai-radius-lg);
  flex-shrink: 0;
}
.home-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}
.home-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.home-logo {
  width: 42px;
  height: 42px;
  border-radius: var(--sai-radius-md);
  background: var(--sai-surface);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0 4px 14px rgba(15, 23, 42, 0.08);
  flex-shrink: 0;
  color: var(--sai-brand-dark);
}
.home-logo img { width: 100%; height: 100%; object-fit: cover; }
.home-name {
  font-weight: 700;
  font-size: 18px;
  letter-spacing: -0.02em;
  color: var(--sai-fg);
}
.icon-btn {
  width: 40px;
  height: 40px;
  border: 0;
  background: rgba(255,255,255,0.55);
  backdrop-filter: blur(8px);
  color: var(--sai-fg);
  cursor: pointer;
  border-radius: var(--sai-radius-sm);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 120ms ease, transform 120ms ease;
}
.icon-btn:hover {
  background: rgba(255,255,255,0.9);
  transform: scale(1.04);
}
.icon-btn .i { display: flex; }

.home-greeting {
  font-size: 15px;
  font-weight: 500;
  color: var(--sai-fg-muted);
  margin: 0 0 6px;
}
.home-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  margin: 0;
  color: var(--sai-fg);
}

.home-body {
  padding: 20px 18px 12px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
}

.action-card {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-lg);
  padding: 18px 20px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  transition: transform 140ms ease, box-shadow 140ms ease, border-color 140ms ease;
}
.action-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);
  border-color: color-mix(in srgb, var(--sai-brand) 25%, transparent);
}
.action-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.action-card h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.action-card p {
  margin: 0;
  font-size: 13px;
  color: var(--sai-fg-muted);
}
.action-card .chevron {
  width: 44px;
  height: 44px;
  border-radius: 9999px;
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.promo-card {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-lg);
  padding: 20px;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}
.promo-card p {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--sai-fg-muted);
}
.btn-primary {
  width: 100%;
  border: 0;
  border-radius: 9999px;
  padding: 15px 22px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.01em;
  background: var(--sai-brand-dark);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--sai-brand-dark) 35%, transparent);
  transition: transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease;
}
.btn-primary:hover {
  opacity: 0.95;
  transform: translateY(-1px);
}
.btn-primary:active { transform: scale(0.98); }

/* Messages */
.screen-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 52px;
  background: var(--sai-surface);
  border-bottom: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.screen-header h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.02em;
}
.screen-header .icon-btn {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  background: var(--sai-bubble-bot);
}

.conv-list {
  flex: 1;
  overflow-y: auto;
  min-height: 0;
  background: var(--sai-bg);
}
.conv-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  border: 0;
  background: transparent;
  width: 100%;
  cursor: pointer;
  text-align: left;
  border-bottom: 1px solid var(--sai-border);
  transition: background 100ms ease;
}
.conv-item:hover { background: var(--sai-surface); }
.conv-av {
  width: 48px;
  height: 48px;
  border-radius: var(--sai-radius-md);
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.conv-av img { width: 100%; height: 100%; object-fit: cover; }
.conv-meta { flex: 1; min-width: 0; }
.conv-top {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 3px;
}
.conv-name {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.01em;
}
.conv-time { font-size: 12px; color: var(--sai-fg-muted); flex-shrink: 0; }
.conv-preview {
  font-size: 13px;
  color: var(--sai-fg-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.conv-empty {
  padding: 48px 28px;
  text-align: center;
  color: var(--sai-fg-muted);
  font-size: 14px;
  line-height: 1.55;
}

.messages-footer-cta {
  padding: 16px 20px 12px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  border: 0;
  border-radius: 9999px;
  padding: 15px 24px;
  font-size: 15px;
  font-weight: 700;
  background: var(--sai-brand-dark);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 8px 24px color-mix(in srgb, var(--sai-brand-dark) 30%, transparent);
  transition: transform 120ms ease;
}
.btn-pill:hover { transform: translateY(-1px); }
.btn-pill .i { display: flex; }

/* Chat */
.chat-header {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 14px;
  background: var(--sai-surface);
  border-bottom: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.chat-header .back {
  width: 40px;
  height: 40px;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  cursor: pointer;
  color: var(--sai-fg);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 100ms ease;
}
.chat-header .back:hover { background: var(--sai-bubble-bot); }
.chat-header-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.chat-header-av {
  width: 40px;
  height: 40px;
  border-radius: var(--sai-radius-md);
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.chat-header-av img { width: 100%; height: 100%; object-fit: cover; }
.chat-header-title {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.01em;
  margin: 0;
}
.chat-header-sub {
  font-size: 12px;
  color: var(--sai-fg-muted);
  margin: 2px 0 0;
}
.chat-header-actions {
  display: flex;
  gap: 4px;
  align-items: center;
}
.header-menu-wrap {
  position: relative;
}
.header-menu-wrap .icon-btn[data-menu-open="true"] {
  background: var(--sai-bubble-bot);
}
.header-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 220px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: var(--sai-radius-md);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12);
  padding: 6px;
  z-index: 20;
  display: none;
  flex-direction: column;
}
.header-menu[data-open="true"] { display: flex; }
.header-menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  padding: 11px 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--sai-fg);
  cursor: pointer;
  text-align: left;
  transition: background 100ms ease;
}
.header-menu-item:hover:not(:disabled) { background: var(--sai-bubble-bot); }
.header-menu-item:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.header-menu-item .i {
  display: flex;
  color: var(--sai-fg-muted);
  flex-shrink: 0;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  scroll-behavior: smooth;
  background: var(--sai-bg);
}
.chat-hint {
  text-align: center;
  font-size: 13px;
  color: var(--sai-fg-muted);
  margin: 4px 0 12px;
  padding: 0 12px;
}

.row { display: flex; gap: 10px; align-items: flex-end; }
.row.user { justify-content: flex-end; }
.row .av {
  width: 30px;
  height: 30px;
  border-radius: var(--sai-radius-sm);
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex-shrink: 0;
}
.row .av img { width: 100%; height: 100%; object-fit: cover; }
.row.user .av { display: none; }

.msg {
  max-width: 84%;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
.row.bot .msg {
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-bottom-left-radius: 6px;
}
.row.user .msg {
  background: var(--sai-brand-dark);
  color: #fff;
  border-bottom-right-radius: 6px;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--sai-brand-dark) 25%, transparent);
}

.status-pill {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  color: var(--sai-fg-muted);
  padding: 12px 0 8px;
}
.status-pill .av {
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: var(--sai-brand-soft);
  color: var(--sai-brand-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.attachments { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.attachments img {
  max-width: 100%;
  max-height: 200px;
  border-radius: var(--sai-radius-md);
  object-fit: cover;
  cursor: pointer;
}
.file-card {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: var(--sai-radius-sm);
  background: rgba(0,0,0,0.05);
  font-size: 12px;
  text-decoration: none;
  color: inherit;
}
.row.user .file-card { background: rgba(255,255,255,0.15); }

.typing {
  display: inline-flex;
  gap: 5px;
  padding: 14px 16px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  border-radius: 18px;
  border-bottom-left-radius: 6px;
}
.typing span {
  width: 7px;
  height: 7px;
  border-radius: 9999px;
  background: var(--sai-fg-muted);
  opacity: 0.45;
  animation: sai-dot 1.2s infinite;
}
.typing span:nth-child(2) { animation-delay: 0.15s; }
.typing span:nth-child(3) { animation-delay: 0.3s; }
@keyframes sai-dot {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.35; }
  30% { transform: translateY(-4px); opacity: 1; }
}

.error {
  margin: 0 14px 8px;
  padding: 12px 14px;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: var(--sai-radius-md);
  font-size: 13px;
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: 1px solid #fecaca;
}
.error[data-visible="true"] { display: flex; }
.error button {
  border: 0;
  background: transparent;
  color: #b91c1c;
  font-weight: 700;
  cursor: pointer;
  font-size: 13px;
}

.composer {
  padding: 12px 14px 16px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.composer-box {
  border: 2px solid color-mix(in srgb, var(--sai-brand-dark) 85%, transparent);
  border-radius: var(--sai-radius-lg);
  background: var(--sai-surface);
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
}
.composer-input {
  width: 100%;
  border: 0;
  outline: 0;
  resize: none;
  padding: 14px 16px 8px;
  font-size: 15px;
  line-height: 1.45;
  min-height: 48px;
  max-height: 120px;
  font-family: var(--sai-font);
  color: var(--sai-fg);
  background: transparent;
}
.composer-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 10px 10px;
}
.composer-tools { display: flex; gap: 2px; }
.tool-btn {
  width: 36px;
  height: 36px;
  border: 0;
  background: transparent;
  border-radius: var(--sai-radius-sm);
  cursor: pointer;
  color: var(--sai-fg-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 100ms ease, color 100ms ease;
}
.tool-btn:hover:not(:disabled) {
  background: var(--sai-bubble-bot);
  color: var(--sai-fg);
}
.tool-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.composer-send {
  width: 42px;
  height: 42px;
  border-radius: 9999px;
  border: 0;
  background: var(--sai-bubble-bot);
  color: var(--sai-fg-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 140ms ease;
}
.composer-send:not(:disabled) {
  background: var(--sai-brand-dark);
  color: #fff;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--sai-brand-dark) 35%, transparent);
}
.composer-send:not(:disabled):hover { transform: scale(1.05); }

.pending {
  display: none;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0 14px 10px;
  background: var(--sai-bg);
}
.pending[data-visible="true"] { display: flex; }
.pending-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  background: var(--sai-surface);
  border: 1px solid var(--sai-border);
  font-size: 12px;
  color: var(--sai-fg-muted);
}
.pending-chip button {
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: var(--sai-fg-muted);
}

.tabbar {
  display: flex;
  padding: 8px 12px 12px;
  gap: 8px;
  background: var(--sai-surface);
  border-top: 1px solid var(--sai-border);
  flex-shrink: 0;
}
.shell[data-screen="chat"] .tabbar { display: none; }
.tab-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border: 0;
  border-radius: var(--sai-radius-md);
  background: transparent;
  cursor: pointer;
  color: var(--sai-fg-muted);
  font-size: 11px;
  font-weight: 500;
  transition: color 150ms ease;
}
.tab-btn .i { display: flex; color: inherit; }
.tab-btn[data-active="true"] {
  color: var(--sai-brand-dark);
  font-weight: 600;
}

.file-input { display: none; }

@media (max-width: 520px) {
  .root[data-open="true"] .panel {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
    bottom: 0;
  }
  .root[data-open="true"] .bubble { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
`}function Ce(n,r,a){let i=h=>{let g=/^#?([0-9a-f]{6})$/i.exec(h.trim());if(!g)return[12,18,34];let m=g[1];return[parseInt(m.slice(0,2),16),parseInt(m.slice(2,4),16),parseInt(m.slice(4,6),16)]},s=i(n),t=i(r),u=Math.min(1,Math.max(0,a)),c=h=>Math.round(s[h]*(1-u)+t[h]*u).toString(16).padStart(2,"0");return`#${c(0)}${c(1)}${c(2)}`}var Ae="support-ai-widget-host",Ie=3,pt="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";function _e(n){if(document.getElementById(Ae))return;let r=document.createElement("div");r.id=Ae,r.style.all="initial",document.body.appendChild(r);let a=r.attachShadow({mode:"open"}),i=document.createElement("link");i.rel="stylesheet",i.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",a.appendChild(i);let s=document.createElement("style");a.appendChild(s);let t=mt(a);ye(a),s.textContent=G("#0066FF");let u=Me(n),c=null,h="home",g=[],m=null,U="home",M=!1,T=0,Y=!0,_=null,x=!1,O=!1,f=[];function k(){x=!1,t.headerMenu.dataset.open="false",t.menuToggle.dataset.menuOpen="false",t.menuToggle.setAttribute("aria-expanded","false")}function Pe(e){e.stopPropagation(),x=!x,t.headerMenu.dataset.open=x?"true":"false",t.menuToggle.dataset.menuOpen=x?"true":"false",t.menuToggle.setAttribute("aria-expanded",String(x))}function $(){let e=O&&h==="chat"&&t.root.dataset.open==="true";t.panel.dataset.expanded=e?"true":"false"}function ze(e){O=e,t.menuExpandLabel.textContent=e?"Collapse window":"Expand window";let o=e?"arrows-in":"arrows-out";t.menuExpandIcon.setAttribute("data-icon",o),W(t.menuExpandIcon,o,18),$()}function D(){t.menuDownload.disabled=!m}async function Ne(){if(k(),!m){y("Start a conversation before downloading a transcript.");return}H();try{await oe(n,u,m)}catch(e){y(I(e instanceof Error?e.message:"REQUEST_FAILED"))}}function w(e){e!=="chat"&&k(),h=e,t.shell.dataset.screen=e,t.tabHome.dataset.active=e==="home"?"true":"false",t.tabMessages.dataset.active=e==="messages"?"true":"false",e==="messages"&&B(),$(),e==="chat"&&requestAnimationFrame(()=>{t.input.focus(),E(!0)})}function P(e){t.root.dataset.open=e?"true":"false",ke(n,e),e||k(),$(),e&&(T=0,Q(),m||w("home"))}function Re(){P(t.root.dataset.open!=="true")}function Q(){t.root.dataset.unread=T>0?"true":"false",t.badge.textContent=T>9?"9+":String(T)}function y(e,o){t.errorText.textContent=e,t.errorWrap.dataset.visible="true",_=o??null;let l=t.errorWrap.querySelector("[data-retry]");l.style.display=o?"inline":"none"}function H(){t.errorWrap.dataset.visible="false",_=null}function E(e=!1){(e||Y)&&(t.chatMessages.scrollTop=t.chatMessages.scrollHeight)}function L(){let e=!M&&(t.input.value.trim().length>0||f.length>0);t.sendBtn.disabled=!e,t.attachBtn.disabled=M||f.length>=Ie}function Ue(e){c=e,s.textContent=G(e.brandColor),t.root.dataset.position=e.position,t.homeName.textContent=e.botName||e.companyName,t.chatTitle.textContent=e.botName||"Support",t.chatSubtitle.textContent="The team can also help",C(t.homeLogo,e),C(t.chatAvatar,e),t.input.placeholder=e.placeholder||"Message\u2026",t.promoText.textContent=`Get answers from ${e.companyName} using your docs and catalog.`}function C(e,o){if(e.replaceChildren(),o.botAvatarUrl){let l=document.createElement("img");l.src=o.botAvatarUrl,l.alt="",e.appendChild(l)}else e.appendChild(F("bot",22))}async function B(){if(c)try{g=await te(n,u),J()}catch{g=[],J()}}function J(){if(t.convList.innerHTML="",g.length===0){let e=document.createElement("div");e.className="conv-empty",e.textContent="No messages yet. Start a conversation below.",t.convList.appendChild(e);return}for(let e of g){let o=document.createElement("button");o.type="button",o.className="conv-item",o.innerHTML=`
        <div class="conv-av"></div>
        <div class="conv-meta">
          <div class="conv-top">
            <span class="conv-name"></span>
            <span class="conv-time"></span>
          </div>
          <div class="conv-preview"></div>
        </div>
      `;let l=o.querySelector(".conv-av");c&&C(l,c),o.querySelector(".conv-name").textContent=c?.botName??"Support",o.querySelector(".conv-time").textContent=He(e.lastMessageAt),o.querySelector(".conv-preview").textContent=e.preview,o.addEventListener("click",()=>{Oe(e.id,"messages")}),t.convList.appendChild(o)}}function q(e){if(c){if(m=null,U=e,H(),t.chatMessages.replaceChildren(),t.statusPill.style.display="none",c.welcomeMessage){let o=document.createElement("div");o.className="chat-hint",o.textContent="Ask us anything, or share your feedback.",t.chatMessages.appendChild(o),A({id:"welcome",role:"assistant",content:c.welcomeMessage,createdAt:new Date().toISOString()})}w("chat"),D(),E(!0)}}async function Oe(e,o){if(c){m=e,U=o,t.chatMessages.replaceChildren(),t.statusPill.style.display="none",H();try{let l=await ne(n,u,e);if(l.length===0&&c.welcomeMessage){let d=document.createElement("div");d.className="chat-hint",d.textContent="Ask us anything, or share your feedback.",t.chatMessages.appendChild(d),A({id:"welcome",role:"assistant",content:c.welcomeMessage,createdAt:new Date().toISOString()})}else for(let d of l)A(d)}catch(l){y(I(l instanceof Error?l.message:"REQUEST_FAILED"))}w("chat"),D(),E(!0)}}async function $e(){if(m)return m;try{let e=await ae(n,u);return m=e,D(),e}catch(e){return y(I(e instanceof Error?e.message:"REQUEST_FAILED")),null}}function z(){t.pending.innerHTML="",t.pending.dataset.visible=f.length>0?"true":"false";for(let e of f){let o=document.createElement("span");o.className="pending-chip";let l=document.createElement("span");l.textContent=e.file.name;let d=document.createElement("button");d.type="button",d.textContent="\xD7",d.addEventListener("click",()=>{let p=f.findIndex(N=>N.id===e.id);p>=0&&f.splice(p,1),z(),L()}),o.append(l,d),t.pending.appendChild(o)}L()}function Be(e,o){if(o.length===0)return;let l=document.createElement("div");l.className="attachments";for(let d of o)if(d.kind==="image"){let p=document.createElement("img");p.src=d.url,p.alt=d.fileName,p.loading="lazy",p.addEventListener("click",()=>window.open(d.url,"_blank")),l.appendChild(p)}else{let p=document.createElement("a");p.className="file-card",p.href=d.url,p.target="_blank",p.rel="noopener noreferrer",p.textContent=`\u{1F4CE} ${d.fileName}`,l.appendChild(p)}e.appendChild(l)}function A(e){if(e.role==="system")return;let o=document.createElement("div");if(o.className=`row ${e.role==="user"?"user":"bot"}`,e.role!=="user"){let d=document.createElement("div");d.className="av",c&&C(d,c),o.appendChild(d)}let l=document.createElement("div");l.className="msg",e.content&&!e.content.startsWith("[Shared")&&(l.innerHTML=Ee(e.content)),e.attachments?.length&&Be(l,e.attachments),o.appendChild(l),t.chatMessages.appendChild(o),e.role==="assistant"&&t.root.dataset.open!=="true"&&e.id!=="welcome"&&(T+=1,Q()),E()}function qe(){let e=document.createElement("div");e.className="row bot",e.dataset.typing="true";let o=document.createElement("div");o.className="av",c&&C(o,c);let l=document.createElement("div");return l.className="typing",l.innerHTML="<span></span><span></span><span></span>",e.append(o,l),t.chatMessages.appendChild(e),E(),e}function Ve(){t.statusPill.style.display="flex",t.chatMessages.contains(t.statusPill)||t.chatMessages.appendChild(t.statusPill),E(!0)}async function V(){if(!c||M)return;let e=t.input.value.trim(),o=[...f];if(!e&&o.length===0)return;H();let l=await $e();if(!l)return;let d=e,p=o.map(S=>S.file);t.input.value="",f.length=0,z(),K(),M=!0,L(),A({id:`local-${Date.now().toString(36)}`,role:"user",content:e||`[Sending ${p.length} file(s)\u2026]`,createdAt:new Date().toISOString()});let N=qe();try{let S=await Promise.all(p.map(Z=>re(n,u,l,Z))),j=await ie(n,u,l,{message:d||void 0,attachments:S});N.remove(),A(j),Ve(),B()}catch(S){N.remove();let j=S instanceof Error?S.message:"REQUEST_FAILED";y(I(j),()=>{t.input.value=d;for(let Z of p)f.push({id:`r-${Date.now()}`,file:Z});z(),V()})}finally{M=!1,L(),t.input.focus()}}function I(e){switch(e){case"RATE_LIMITED":return"Sending too fast. Please slow down.";case"ORIGIN_NOT_ALLOWED":return"This widget isn't allowed on this site.";case"WIDGET_INACTIVE":case"WIDGET_NOT_FOUND":return"The widget is unavailable right now.";case"CONVERSATION_NOT_FOUND":return"This conversation could not be found.";case"STORAGE_NOT_CONFIGURED":return"File uploads are not enabled yet.";case"FILE_TOO_LARGE":return"That file is too large.";case"FILE_TYPE_NOT_ALLOWED":return"That file type is not supported.";case"UPLOAD_FAILED":return"Could not upload the file.";default:return"Something went wrong. Please try again."}}function K(){t.input.style.height="auto",t.input.style.height=`${Math.min(t.input.scrollHeight,120)}px`}t.bubble.addEventListener("click",()=>Re()),t.panel.querySelectorAll("[data-close]").forEach(e=>{e.addEventListener("click",()=>P(!1))}),t.panel.querySelector("[data-new-chat]")?.addEventListener("click",()=>q("home")),t.panel.querySelector("[data-new-chat-home]")?.addEventListener("click",()=>q("home")),t.panel.querySelector("[data-new-chat-list]")?.addEventListener("click",()=>q("messages")),t.panel.querySelector("[data-back]")?.addEventListener("click",()=>{m=null,D(),w(U)}),t.menuToggle.addEventListener("click",Pe),t.menuExpand.addEventListener("click",()=>{k(),ze(!O)}),t.menuDownload.addEventListener("click",()=>{Ne()}),a.addEventListener("click",e=>{t.menuWrap.contains(e.target)||k()}),t.tabHome.addEventListener("click",()=>w("home")),t.tabMessages.addEventListener("click",()=>w("messages")),t.attachBtn.addEventListener("click",()=>t.fileInput.click()),t.fileInput.addEventListener("change",()=>{let e=t.fileInput.files;if(e){for(let o of Array.from(e)){if(f.length>=Ie)break;f.push({id:`p-${Date.now()}`,file:o})}t.fileInput.value="",z()}}),t.chatMessages.addEventListener("scroll",()=>{let{scrollTop:e,scrollHeight:o,clientHeight:l}=t.chatMessages;Y=o-(e+l)<40}),t.input.addEventListener("input",()=>{K(),L()}),t.input.addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),V()),e.key==="Escape"&&P(!1)}),t.sendBtn.addEventListener("click",()=>{V()}),t.errorWrap.querySelector("[data-retry]").addEventListener("click",()=>{_&&_(),H()}),(async()=>{try{let e=await ee(n);Ue(e),await B(),Te(n)&&P(!0),L()}catch(e){let o=e instanceof Error?e.message:"WIDGET_NOT_FOUND";y(I(o)),t.input.disabled=!0}})()}function mt(n){let r=document.createElement("div");r.className="root",r.dataset.position="bottom-right",r.dataset.open="false",r.dataset.unread="false";let a=document.createElement("div");a.className="panel",a.dataset.expanded="false",a.setAttribute("role","dialog"),a.setAttribute("aria-label","Support chat"),a.innerHTML=`
    <div class="shell" data-screen="home">
      <section class="screen" data-view="home">
        <div class="home-hero">
          <div class="home-top">
            <div class="home-brand">
              <div class="home-logo"></div>
              <span class="home-name"></span>
            </div>
            <button type="button" class="icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
          <p class="home-greeting">Hi there \u{1F44B}</p>
          <h1 class="home-title">Help is on the way!</h1>
        </div>
        <div class="home-body">
          <button type="button" class="action-card" data-new-chat-home>
            <div class="action-card-row">
              <div>
                <h3>Send us a message</h3>
                <p>We will reply as soon as we can</p>
              </div>
              <span class="chevron"><span class="i" data-icon="send" data-size="22"></span></span>
            </div>
          </button>
          <div class="promo-card">
            <p></p>
            <button type="button" class="btn-primary" data-new-chat>Start chatting</button>
          </div>
        </div>
      </section>

      <section class="screen" data-view="messages">
        <div class="screen-header">
          <h2>Messages</h2>
          <button type="button" class="icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
        </div>
        <div class="conv-list"></div>
        <div class="messages-footer-cta">
          <button type="button" class="btn-pill" data-new-chat-list>
            Send us a message
            <span class="i" data-icon="send" data-size="18"></span>
          </button>
        </div>
      </section>

      <section class="screen" data-view="chat">
        <div class="chat-header">
          <button type="button" class="back" data-back aria-label="Back"><span class="i" data-icon="back" data-size="22"></span></button>
          <div class="chat-header-info">
            <div class="chat-header-av"></div>
            <div>
              <h3 class="chat-header-title"></h3>
              <p class="chat-header-sub"></p>
            </div>
          </div>
          <div class="chat-header-actions">
            <div class="header-menu-wrap">
              <button type="button" class="icon-btn" data-menu-toggle aria-label="More options" aria-expanded="false" aria-haspopup="true"><span class="i" data-icon="more" data-size="20"></span></button>
              <div class="header-menu" data-open="false" role="menu">
                <button type="button" class="header-menu-item" data-menu-expand role="menuitem">
                  <span class="i menu-expand-icon" data-icon="arrows-out" data-size="18"></span>
                  <span class="menu-expand-label">Expand window</span>
                </button>
                <button type="button" class="header-menu-item" data-menu-download role="menuitem" disabled>
                  <span class="i" data-icon="download" data-size="18"></span>
                  <span>Download transcript</span>
                </button>
              </div>
            </div>
            <button type="button" class="icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
        </div>
        <div class="error" data-visible="false">
          <span></span>
          <button type="button" data-retry>Retry</button>
        </div>
        <div class="chat-messages" role="log" aria-live="polite"></div>
        <div class="status-pill" style="display:none">
          <div class="av"></div>
          <span>Waiting for a reply</span>
        </div>
        <div class="pending" data-visible="false"></div>
        <div class="composer">
          <div class="composer-box">
            <textarea class="composer-input" rows="1" autocomplete="off"></textarea>
            <div class="composer-toolbar">
              <div class="composer-tools">
                <button type="button" class="tool-btn attach" aria-label="Attach"><span class="i" data-icon="attach" data-size="20"></span></button>
                <button type="button" class="tool-btn" aria-label="Emoji"><span class="i" data-icon="smile" data-size="20"></span></button>
              </div>
              <button type="button" class="composer-send" aria-label="Send" disabled><span class="i" data-icon="arrow-up" data-size="20"></span></button>
            </div>
          </div>
        </div>
        <input class="file-input" type="file" multiple accept="${pt}" />
      </section>

      <nav class="tabbar">
        <button type="button" class="tab-btn" data-tab="home" data-active="true">
          <span class="i" data-icon="home" data-size="22"></span>
          <span>Home</span>
        </button>
        <button type="button" class="tab-btn" data-tab="messages" data-active="false">
          <span class="i" data-icon="messages" data-size="22"></span>
          <span>Messages</span>
        </button>
      </nav>
    </div>
  `;let i=document.createElement("button");i.className="bubble",i.type="button",i.setAttribute("aria-label","Open chat"),i.innerHTML=`
    <span class="icon-open"><span class="i" data-icon="chat" data-size="26"></span></span>
    <span class="icon-close"><span class="i" data-icon="x" data-size="26"></span></span>
    <span class="badge" aria-hidden="true"></span>
  `,r.append(a,i),n.appendChild(r);let s=a.querySelector(".shell"),t=a.querySelector(".promo-card p");return{root:r,bubble:i,panel:a,shell:s,styleEl:n.querySelector("style"),convList:a.querySelector(".conv-list"),chatMessages:a.querySelector(".chat-messages"),errorWrap:a.querySelector(".error"),errorText:a.querySelector(".error span"),pending:a.querySelector(".pending"),fileInput:a.querySelector(".file-input"),input:a.querySelector(".composer-input"),sendBtn:a.querySelector(".composer-send"),attachBtn:a.querySelector(".attach"),badge:i.querySelector(".badge"),tabHome:a.querySelector('[data-tab="home"]'),tabMessages:a.querySelector('[data-tab="messages"]'),homeName:a.querySelector(".home-name"),homeLogo:a.querySelector(".home-logo"),chatTitle:a.querySelector(".chat-header-title"),chatSubtitle:a.querySelector(".chat-header-sub"),chatAvatar:a.querySelector(".chat-header-av"),statusPill:a.querySelector(".status-pill"),promoText:t,menuWrap:a.querySelector(".header-menu-wrap"),menuToggle:a.querySelector("[data-menu-toggle]"),headerMenu:a.querySelector(".header-menu"),menuExpand:a.querySelector("[data-menu-expand]"),menuExpandIcon:a.querySelector(".menu-expand-icon"),menuExpandLabel:a.querySelector(".menu-expand-label"),menuDownload:a.querySelector("[data-menu-download]")}}function ut(){let r=document.currentScript?.getAttribute("data-widget-id");return r||(document.querySelector("script[data-widget-id]")?.getAttribute("data-widget-id")??null)}function De(){let n=ut();!n||n==="WIDGET_PUBLIC_KEY_HERE"||_e(n)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",De,{once:!0}):De();})();
