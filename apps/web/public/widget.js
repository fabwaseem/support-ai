"use strict";var SupportAIWidget=(()=>{var J=Object.defineProperty;var ot=Object.getOwnPropertyDescriptor;var it=Object.getOwnPropertyNames;var st=Object.prototype.hasOwnProperty;var lt=(n,r)=>{for(var a in r)J(n,a,{get:r[a],enumerable:!0})},dt=(n,r,a,s)=>{if(r&&typeof r=="object"||typeof r=="function")for(let o of it(r))!st.call(n,o)&&o!==a&&J(n,o,{get:()=>r[o],enumerable:!(s=ot(r,o))||s.enumerable});return n};var ct=n=>dt(J({},"__esModule",{value:!0}),n);var Rt={};lt(Rt,{mountPreview:()=>ne});function de(){return"http://localhost:4000"}var F={cache:"no-store",credentials:"omit"};function x(){let n=de();if(!n)throw new Error("API_URL_NOT_CONFIGURED");return n}async function w(n){let r={};try{r=await n.json()}catch{}return r.code??"REQUEST_FAILED"}async function ce(n){let r=await fetch(`${x()}/v1/chat/widget/${encodeURIComponent(n)}`,F);if(!r.ok)throw new Error(await w(r));return await r.json()}async function pe(n,r){let a=await fetch(`${x()}/v1/chat/visitor/${encodeURIComponent(n)}/${encodeURIComponent(r)}/conversations`,F);if(!a.ok)throw new Error(await w(a));return(await a.json()).conversations??[]}async function me(n,r){let a=await fetch(`${x()}/v1/chat/conversations`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r})});if(!a.ok)throw new Error(await w(a));return(await a.json()).conversationId}async function ue(n,r,a){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(n)}/${encodeURIComponent(a)}`);s.searchParams.set("sessionId",r);let o=await fetch(s.toString(),F);if(!o.ok)throw new Error(await w(o));return(await o.json()).messages??[]}async function pt(n,r,a,s){let o=await fetch(`${x()}/v1/chat/upload/presign`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r,conversationId:a,fileName:s.name,mimeType:s.type||"application/octet-stream",fileSize:s.size})});if(!o.ok)throw new Error(await w(o));return await o.json()}async function mt(n,r,a){if(!(await fetch(n,{method:"PUT",headers:{"Content-Type":a},body:r})).ok)throw new Error("UPLOAD_FAILED")}async function ge(n,r,a,s){let o=await pt(n,r,a,s);return await mt(o.uploadUrl,s,o.mimeType),{storageKey:o.storageKey,fileName:o.fileName,mimeType:o.mimeType,fileSize:o.fileSize}}async function he(n,r,a){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(n)}/${encodeURIComponent(a)}/transcript`);s.searchParams.set("sessionId",r);let o=await fetch(s.toString(),F);if(!o.ok)throw new Error(await w(o));let d=await o.blob(),u="conversation.txt",h=o.headers.get("Content-Disposition");if(h){let g=/filename="?([^";\n]+)"?/i.exec(h);g?.[1]&&(u=g[1].trim())}let f=URL.createObjectURL(d),t=document.createElement("a");t.href=f,t.download=u,t.rel="noopener",document.body.appendChild(t),t.click(),t.remove(),URL.revokeObjectURL(f)}async function fe(n,r,a,s){let o=await fetch(`${x()}/v1/chat/message`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:n,sessionId:r,conversationId:a,message:s.message,attachments:s.attachments,pageUrl:typeof window<"u"?window.location.href:void 0})});if(!o.ok)throw new Error(await w(o));let d=await o.json();return{id:d.messageId,role:d.role,content:d.content,createdAt:d.createdAt}}var be='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"/></svg>';var ve='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M144,104V64a8,8,0,0,1,16,0V84.69l42.34-42.35a8,8,0,0,1,11.32,11.32L171.31,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm-40,40H64a8,8,0,0,0,0,16H84.69L42.34,202.34a8,8,0,0,0,11.32,11.32L96,171.31V192a8,8,0,0,0,16,0V152A8,8,0,0,0,104,144Zm67.31,16H192a8,8,0,0,0,0-16H152a8,8,0,0,0-8,8v40a8,8,0,0,0,16,0V171.31l42.34,42.35a8,8,0,0,0,11.32-11.32ZM104,56a8,8,0,0,0-8,8V84.69L53.66,42.34A8,8,0,0,0,42.34,53.66L84.69,96H64a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V64A8,8,0,0,0,104,56Z"/></svg>';var xe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32ZM208,152a8,8,0,0,0-8,8v28.69l-42.34-42.35a8,8,0,0,0-11.32,11.32L188.69,200H160a8,8,0,0,0,0,16h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152ZM67.31,56H96a8,8,0,0,0,0-16H48a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31l42.34,42.35a8,8,0,0,0,11.32-11.32Z"/></svg>';var we='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>';var ye='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>';var Ee='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>';var Le='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z"/></svg>';var Se='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/></svg>';var Me='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/></svg>';var Te='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z"/></svg>';var ke='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/></svg>';var Ce='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16Zm-52-56H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Z"/></svg>';var He='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.07,48c-10.29,17.79-27.4,28-46.93,28s-36.63-10.2-46.92-28a8,8,0,1,1,13.84-8c7.47,12.91,19.21,20,33.08,20s25.61-7.1,33.07-20a8,8,0,0,1,13.86,8Z"/></svg>';var Ae='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>';var kt={x:Ae,home:Me,messages:Le,chat:Ee,back:be,send:ke,"arrow-up":we,attach:Te,smile:He,more:Se,bot:Ce,"arrows-out":xe,"arrows-in":ve,download:ye},Ct=new DOMParser;function X(n,r=20){let a=kt[n];if(!a)return document.createElementNS("http://www.w3.org/2000/svg","svg");let o=Ct.parseFromString(a,"image/svg+xml").documentElement;return o.setAttribute("width",String(r)),o.setAttribute("height",String(r)),o.setAttribute("class","phosphor"),o.setAttribute("aria-hidden","true"),document.importNode(o,!0)}function ee(n,r,a){let s=a??(Number(n.getAttribute("data-size"))||20);n.replaceChildren(X(r,s))}function Ie(n){n.querySelectorAll("[data-icon]").forEach(r=>{let a=r.getAttribute("data-icon");a&&ee(r,a)})}function Ht(n){return n.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var At=/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]}]/g;function te(n){return Ht(n).replace(At,a=>`<a href="${a.replace(/"/g,"%22")}" target="_blank" rel="noopener noreferrer">${a}</a>`).replace(/`([^`\n]+)`/g,(a,s)=>`<code>${s}</code>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,"$1<em>$2</em>")}var It="support-ai:visitor",_e="support-ai:open";function De(){return typeof crypto<"u"&&typeof crypto.randomUUID=="function"?crypto.randomUUID():`v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,10)}`}function Pe(n){let r=`${It}:${n}`;try{let a=localStorage.getItem(r);if(a)return a;let s=De();return localStorage.setItem(r,s),s}catch{return De()}}function ze(n){try{return localStorage.getItem(`${_e}:${n}`)==="1"}catch{return!1}}function Oe(n,r){try{localStorage.setItem(`${_e}:${n}`,r?"1":"0")}catch{}}function Re(n){let r=new Date(n).getTime(),a=Date.now(),s=Math.max(0,a-r),o=Math.floor(s/6e4);if(o<1)return"Just now";if(o<60)return`${o}m ago`;let d=Math.floor(o/60);if(d<24)return`${d}h ago`;let u=Math.floor(d/24);return u<7?`${u}d ago`:new Date(n).toLocaleDateString(void 0,{month:"short",day:"numeric"})}var Dt=/@import|javascript:|expression\s*\(|behavior\s*:|binding\s*:|<\/style|<script/i;function Ne(n){let r=(n??"").trim().slice(0,8e3);return!r||Dt.test(r)?"":r}var Ue="inter";function Fe(n){let r=(n??Ue).trim().toLowerCase();return["inter","system","roboto","open-sans","lato","poppins","merriweather","georgia","dm-sans"].includes(r)?r:Ue}function $e(n){switch(n){case"system":return'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';case"roboto":return'"Roboto", ui-sans-serif, system-ui, sans-serif';case"open-sans":return'"Open Sans", ui-sans-serif, system-ui, sans-serif';case"lato":return'"Lato", ui-sans-serif, system-ui, sans-serif';case"poppins":return'"Poppins", ui-sans-serif, system-ui, sans-serif';case"merriweather":return'"Merriweather", Georgia, serif';case"georgia":return'Georgia, "Times New Roman", serif';case"dm-sans":return'"DM Sans", ui-sans-serif, system-ui, sans-serif';default:return'"Inter", ui-sans-serif, system-ui, sans-serif'}}function Be(n){let a={inter:"Inter:wght@400;500;600;700;800",roboto:"Roboto:wght@400;500;600;700","open-sans":"Open+Sans:wght@400;500;600;700",lato:"Lato:wght@400;700",poppins:"Poppins:wght@400;500;600;700",merriweather:"Merriweather:wght@400;700","dm-sans":"DM+Sans:wght@400;500;600;700"}[n];return a?`https://fonts.googleapis.com/css2?family=${a}&display=swap`:null}function ae(n,r='"Inter", ui-sans-serif, system-ui, sans-serif'){let a=qe(n,"#0c1222",.78),s=qe(n,"#f0fdf9",.22),o=`linear-gradient(145deg, color-mix(in srgb, ${n} 22%, #f7fee7) 0%, color-mix(in srgb, ${n} 38%, #ecfccb) 42%, #fafaf9 100%)`;return`
:host {
  --sai-brand: ${n};
  --sai-brand-dark: ${a};
  --sai-brand-soft: ${s};
  --sai-home-gradient: ${o};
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
  --sai-font: ${r};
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
`}function qe(n,r,a){let s=f=>{let t=/^#?([0-9a-f]{6})$/i.exec(f.trim());if(!t)return[12,18,34];let g=t[1];return[parseInt(g.slice(0,2),16),parseInt(g.slice(2,4),16),parseInt(g.slice(4,6),16)]},o=s(n),d=s(r),u=Math.min(1,Math.max(0,a)),h=f=>Math.round(o[f]*(1-u)+d[f]*u).toString(16).padStart(2,"0");return`#${h(0)}${h(1)}${h(2)}`}var Ve="support-ai-widget-host",We="support-ai-widget-preview-host",je=3,_t="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";function ne(n){document.getElementById(We)?.remove();let r=re(n.publicKey,{preview:!0,initialConfig:n,startOpen:!0});if(!r)throw new Error("Failed to mount widget preview");return r}function re(n,r){let a=r?.preview??!1;if(!a&&document.getElementById(Ve))return;let s=a?We:Ve,o=document.createElement("div");o.id=s,o.style.all="initial",document.body.appendChild(o);let d=o.attachShadow({mode:"open"}),u=document.createElement("link");u.rel="stylesheet",u.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",d.appendChild(u);let h=document.createElement("style");h.id="sai-base-styles",d.appendChild(h);let f=document.createElement("style");f.id="sai-custom-css",d.appendChild(f);let t=Pt(d);Ie(d),h.textContent=ae("#0066FF");let g=Pe(n),c=null,$="home",P=[],b=null,B="home",y=!1,H=0,oe=!0,z=null,E=!1,q=!1,v=[];function A(){E=!1,t.headerMenu.dataset.open="false",t.menuToggle.dataset.menuOpen="false",t.menuToggle.setAttribute("aria-expanded","false")}function Ge(e){e.stopPropagation(),E=!E,t.headerMenu.dataset.open=E?"true":"false",t.menuToggle.dataset.menuOpen=E?"true":"false",t.menuToggle.setAttribute("aria-expanded",String(E))}function V(){let e=q&&$==="chat"&&t.root.dataset.open==="true";t.panel.dataset.expanded=e?"true":"false"}function Ke(e){q=e,t.menuExpandLabel.textContent=e?"Collapse window":"Expand window";let i=e?"arrows-in":"arrows-out";t.menuExpandIcon.setAttribute("data-icon",i),ee(t.menuExpandIcon,i,18),V()}function O(){t.menuDownload.disabled=!b}async function Ye(){if(A(),!b){M("Start a conversation before downloading a transcript.");return}I();try{await he(n,g,b)}catch(e){M(_(e instanceof Error?e.message:"REQUEST_FAILED"))}}function L(e){e!=="chat"&&A(),$=e,t.shell.dataset.screen=e,t.tabHome.dataset.active=e==="home"?"true":"false",t.tabMessages.dataset.active=e==="messages"?"true":"false",e==="messages"&&Z(),V(),e==="chat"&&requestAnimationFrame(()=>{t.input.focus(),T(!0)})}function S(e){t.root.dataset.open=e?"true":"false",Oe(n,e),e||A(),V(),e&&(H=0,ie(),b||L("home"))}function Qe(){S(t.root.dataset.open!=="true")}function ie(){t.root.dataset.unread=H>0?"true":"false",t.badge.textContent=H>9?"9+":String(H)}function M(e,i){t.errorText.textContent=e,t.errorWrap.dataset.visible="true",z=i??null;let l=t.errorWrap.querySelector("[data-retry]");l.style.display=i?"inline":"none"}function I(){t.errorWrap.dataset.visible="false",z=null}function T(e=!1){(e||oe)&&(t.chatMessages.scrollTop=t.chatMessages.scrollHeight)}function k(){let e=!y&&(t.input.value.trim().length>0||v.length>0);t.sendBtn.disabled=!e,t.attachBtn.disabled=y||v.length>=je}function j(){if(!c?.welcomeMessage)return;let e=document.createElement("div");e.className="chat-hint sai-chat-hint",e.id="sai-chat-hint",e.textContent="Ask us anything, or share your feedback.",t.chatMessages.appendChild(e),N({id:"welcome",role:"assistant",content:c.welcomeMessage,createdAt:new Date().toISOString()})}function Je(){if(!c)return;let e=t.chatMessages.querySelector('[data-message-id="welcome"]');if(e){if(!c.welcomeMessage){e.remove();return}let i=e.querySelector(".msg");i&&(i.innerHTML=te(c.welcomeMessage));return}$==="chat"&&!b&&!y&&c.welcomeMessage&&j()}function Xe(e){let i=Fe(e.fontFamily),l=Be(i);l?u.href=l:u.removeAttribute("href"),h.textContent=ae(e.brandColor,$e(i)),f.textContent=Ne(e.customCss)}function W(e){c=e,Xe(e),t.root.dataset.position=e.position,t.homeName.textContent=e.botName||e.companyName,t.chatTitle.textContent=e.botName||"Support",t.chatSubtitle.textContent="The team can also help",D(t.homeLogo,e),D(t.chatAvatar,e),t.input.placeholder=e.placeholder||"Message\u2026",t.promoText.textContent=`Get answers from ${e.companyName} using your docs and catalog.`,Je()}function D(e,i){if(e.replaceChildren(),i.botAvatarUrl){let l=document.createElement("img");l.src=i.botAvatarUrl,l.alt="",e.appendChild(l)}else e.appendChild(X("bot",22))}async function Z(){if(c)try{P=await pe(n,g),se()}catch{P=[],se()}}function se(){if(t.convList.innerHTML="",P.length===0){let e=document.createElement("div");e.className="conv-empty sai-conv-empty",e.textContent="No messages yet. Start a conversation below.",t.convList.appendChild(e);return}for(let e of P){let i=document.createElement("button");i.type="button",i.className="conv-item sai-conv-item",i.innerHTML=`
        <div class="conv-av"></div>
        <div class="conv-meta">
          <div class="conv-top">
            <span class="conv-name"></span>
            <span class="conv-time"></span>
          </div>
          <div class="conv-preview"></div>
        </div>
      `;let l=i.querySelector(".conv-av");c&&D(l,c),i.querySelector(".conv-name").textContent=c?.botName??"Support",i.querySelector(".conv-time").textContent=Re(e.lastMessageAt),i.querySelector(".conv-preview").textContent=e.preview,i.addEventListener("click",()=>{et(e.id,"messages")}),t.convList.appendChild(i)}}function G(e){c&&(b=null,B=e,I(),t.chatMessages.replaceChildren(),t.statusPill.style.display="none",c.welcomeMessage&&j(),L("chat"),O(),T(!0))}async function et(e,i){if(c){b=e,B=i,t.chatMessages.replaceChildren(),t.statusPill.style.display="none",I();try{let l=await ue(n,g,e);if(l.length===0&&c.welcomeMessage)j();else for(let p of l)N(p)}catch(l){M(_(l instanceof Error?l.message:"REQUEST_FAILED"))}L("chat"),O(),T(!0)}}async function tt(){if(b)return b;try{let e=await me(n,g);return b=e,O(),e}catch(e){return M(_(e instanceof Error?e.message:"REQUEST_FAILED")),null}}function R(){t.pending.innerHTML="",t.pending.dataset.visible=v.length>0?"true":"false";for(let e of v){let i=document.createElement("span");i.className="pending-chip";let l=document.createElement("span");l.textContent=e.file.name;let p=document.createElement("button");p.type="button",p.textContent="\xD7",p.addEventListener("click",()=>{let m=v.findIndex(U=>U.id===e.id);m>=0&&v.splice(m,1),R(),k()}),i.append(l,p),t.pending.appendChild(i)}k()}function at(e,i){if(i.length===0)return;let l=document.createElement("div");l.className="attachments";for(let p of i)if(p.kind==="image"){let m=document.createElement("img");m.src=p.url,m.alt=p.fileName,m.loading="lazy",m.addEventListener("click",()=>window.open(p.url,"_blank")),l.appendChild(m)}else{let m=document.createElement("a");m.className="file-card",m.href=p.url,m.target="_blank",m.rel="noopener noreferrer",m.textContent=`\u{1F4CE} ${p.fileName}`,l.appendChild(m)}e.appendChild(l)}function N(e){if(e.role==="system")return;let i=document.createElement("div");if(i.className=`row sai-message-row ${e.role==="user"?"user sai-message-row--user":"bot sai-message-row--bot"}`,i.dataset.messageId=e.id,e.role!=="user"){let p=document.createElement("div");p.className="av",c&&D(p,c),i.appendChild(p)}let l=document.createElement("div");l.className="msg sai-message-bubble",e.content&&!e.content.startsWith("[Shared")&&(l.innerHTML=te(e.content)),e.attachments?.length&&at(l,e.attachments),i.appendChild(l),t.chatMessages.appendChild(i),e.role==="assistant"&&t.root.dataset.open!=="true"&&e.id!=="welcome"&&(H+=1,ie()),T()}function nt(){let e=document.createElement("div");e.className="row bot",e.dataset.typing="true";let i=document.createElement("div");i.className="av",c&&D(i,c);let l=document.createElement("div");return l.className="typing",l.innerHTML="<span></span><span></span><span></span>",e.append(i,l),t.chatMessages.appendChild(e),T(),e}function rt(){t.statusPill.style.display="flex",t.chatMessages.contains(t.statusPill)||t.chatMessages.appendChild(t.statusPill),T(!0)}async function K(){if(!c||y)return;let e=t.input.value.trim(),i=[...v];if(!e&&i.length===0)return;I();let l=await tt();if(!l)return;let p=e,m=i.map(C=>C.file);t.input.value="",v.length=0,R(),le(),y=!0,k(),N({id:`local-${Date.now().toString(36)}`,role:"user",content:e||`[Sending ${m.length} file(s)\u2026]`,createdAt:new Date().toISOString()});let U=nt();try{let C=await Promise.all(m.map(Q=>ge(n,g,l,Q))),Y=await fe(n,g,l,{message:p||void 0,attachments:C});U.remove(),N(Y),rt(),Z()}catch(C){U.remove();let Y=C instanceof Error?C.message:"REQUEST_FAILED";M(_(Y),()=>{t.input.value=p;for(let Q of m)v.push({id:`r-${Date.now()}`,file:Q});R(),K()})}finally{y=!1,k(),t.input.focus()}}function _(e){switch(e){case"RATE_LIMITED":return"Sending too fast. Please slow down.";case"ORIGIN_NOT_ALLOWED":return"This widget isn't allowed on this site.";case"WIDGET_INACTIVE":case"WIDGET_NOT_FOUND":return"The widget is unavailable right now.";case"CONVERSATION_NOT_FOUND":return"This conversation could not be found.";case"STORAGE_NOT_CONFIGURED":return"File uploads are not enabled yet.";case"FILE_TOO_LARGE":return"That file is too large.";case"FILE_TYPE_NOT_ALLOWED":return"That file type is not supported.";case"UPLOAD_FAILED":return"Could not upload the file.";default:return"Something went wrong. Please try again."}}function le(){t.input.style.height="auto",t.input.style.height=`${Math.min(t.input.scrollHeight,120)}px`}if(t.bubble.addEventListener("click",()=>Qe()),t.panel.querySelectorAll("[data-close]").forEach(e=>{e.addEventListener("click",()=>S(!1))}),t.panel.querySelector("[data-new-chat]")?.addEventListener("click",()=>G("home")),t.panel.querySelector("[data-new-chat-home]")?.addEventListener("click",()=>G("home")),t.panel.querySelector("[data-new-chat-list]")?.addEventListener("click",()=>G("messages")),t.panel.querySelector("[data-back]")?.addEventListener("click",()=>{b=null,O(),L(B)}),t.menuToggle.addEventListener("click",Ge),t.menuExpand.addEventListener("click",()=>{A(),Ke(!q)}),t.menuDownload.addEventListener("click",()=>{Ye()}),d.addEventListener("click",e=>{t.menuWrap.contains(e.target)||A()}),t.tabHome.addEventListener("click",()=>L("home")),t.tabMessages.addEventListener("click",()=>L("messages")),t.attachBtn.addEventListener("click",()=>t.fileInput.click()),t.fileInput.addEventListener("change",()=>{let e=t.fileInput.files;if(e){for(let i of Array.from(e)){if(v.length>=je)break;v.push({id:`p-${Date.now()}`,file:i})}t.fileInput.value="",R()}}),t.chatMessages.addEventListener("scroll",()=>{let{scrollTop:e,scrollHeight:i,clientHeight:l}=t.chatMessages;oe=i-(e+l)<40}),t.input.addEventListener("input",()=>{le(),k()}),t.input.addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),K()),e.key==="Escape"&&S(!1)}),t.sendBtn.addEventListener("click",()=>{K()}),t.errorWrap.querySelector("[data-retry]").addEventListener("click",()=>{z&&z(),I()}),(async()=>{try{if(r?.initialConfig)W(r.initialConfig);else{let e=await ce(n);W(e)}a?r?.startOpen!==!1&&S(!0):(await Z(),ze(n)&&S(!0)),k()}catch(e){let i=e instanceof Error?e.message:"WIDGET_NOT_FOUND";M(_(i)),t.input.disabled=!0}})(),a)return{updateConfig:W,destroy:()=>o.remove(),setOpen:S}}function Pt(n){let r=document.createElement("div");r.id="sai-widget-root",r.className="root sai-root",r.dataset.position="bottom-right",r.dataset.open="false",r.dataset.unread="false";let a=document.createElement("div");a.id="sai-widget-panel",a.className="panel sai-panel",a.dataset.expanded="false",a.setAttribute("role","dialog"),a.setAttribute("aria-label","Support chat"),a.innerHTML=`
    <div id="sai-widget-shell" class="shell sai-shell" data-screen="home">
      <section id="sai-screen-home" class="screen sai-screen" data-view="home">
        <div id="sai-home-hero" class="home-hero sai-home-hero">
          <div class="home-top sai-home-top">
            <div class="home-brand sai-home-brand">
              <div id="sai-home-logo" class="home-logo sai-home-logo"></div>
              <span id="sai-home-name" class="home-name sai-home-name"></span>
            </div>
            <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
          <p id="sai-home-greeting" class="home-greeting sai-home-greeting">Hi there \u{1F44B}</p>
          <h1 id="sai-home-title" class="home-title sai-home-title">Help is on the way!</h1>
        </div>
        <div id="sai-home-body" class="home-body sai-home-body">
          <button type="button" id="sai-home-action-card" class="action-card sai-action-card" data-new-chat-home>
            <div class="action-card-row sai-action-card-row">
              <div>
                <h3>Send us a message</h3>
                <p>We will reply as soon as we can</p>
              </div>
              <span class="chevron sai-chevron"><span class="i" data-icon="send" data-size="22"></span></span>
            </div>
          </button>
          <div id="sai-home-promo" class="promo-card sai-promo-card">
            <p id="sai-home-promo-text"></p>
            <button type="button" id="sai-home-start-chat" class="btn-primary sai-btn-primary" data-new-chat>Start chatting</button>
          </div>
        </div>
      </section>

      <section id="sai-screen-messages" class="screen sai-screen" data-view="messages">
        <div id="sai-messages-header" class="screen-header sai-screen-header">
          <h2>Messages</h2>
          <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
        </div>
        <div id="sai-messages-list" class="conv-list sai-conv-list"></div>
        <div id="sai-messages-footer" class="messages-footer-cta sai-messages-footer">
          <button type="button" id="sai-messages-new-chat" class="btn-pill sai-btn-pill" data-new-chat-list>
            Send us a message
            <span class="i" data-icon="send" data-size="18"></span>
          </button>
        </div>
      </section>

      <section id="sai-screen-chat" class="screen sai-screen" data-view="chat">
        <div id="sai-chat-header" class="chat-header sai-chat-header">
          <button type="button" id="sai-chat-back" class="back sai-back-btn" data-back aria-label="Back"><span class="i" data-icon="back" data-size="22"></span></button>
          <div class="chat-header-info sai-chat-header-info">
            <div id="sai-chat-avatar" class="chat-header-av sai-chat-avatar"></div>
            <div>
              <h3 id="sai-chat-title" class="chat-header-title sai-chat-title"></h3>
              <p id="sai-chat-subtitle" class="chat-header-sub sai-chat-subtitle"></p>
            </div>
          </div>
          <div class="chat-header-actions sai-chat-header-actions">
            <div id="sai-header-menu-wrap" class="header-menu-wrap sai-header-menu-wrap">
              <button type="button" class="icon-btn sai-icon-btn" data-menu-toggle aria-label="More options" aria-expanded="false" aria-haspopup="true"><span class="i" data-icon="more" data-size="20"></span></button>
              <div id="sai-header-menu" class="header-menu sai-header-menu" data-open="false" role="menu">
                <button type="button" class="header-menu-item sai-header-menu-item" data-menu-expand role="menuitem">
                  <span class="i menu-expand-icon" data-icon="arrows-out" data-size="18"></span>
                  <span class="menu-expand-label">Expand window</span>
                </button>
                <button type="button" class="header-menu-item sai-header-menu-item" data-menu-download role="menuitem" disabled>
                  <span class="i" data-icon="download" data-size="18"></span>
                  <span>Download transcript</span>
                </button>
              </div>
            </div>
            <button type="button" class="icon-btn sai-icon-btn" data-close aria-label="Close"><span class="i" data-icon="x" data-size="20"></span></button>
          </div>
        </div>
        <div id="sai-chat-error" class="error sai-error" data-visible="false">
          <span></span>
          <button type="button" data-retry>Retry</button>
        </div>
        <div id="sai-chat-messages" class="chat-messages sai-chat-messages" role="log" aria-live="polite"></div>
        <div id="sai-chat-status" class="status-pill sai-status-pill" style="display:none">
          <div class="av sai-avatar"></div>
          <span>Waiting for a reply</span>
        </div>
        <div id="sai-chat-pending" class="pending sai-pending" data-visible="false"></div>
        <div id="sai-chat-composer" class="composer sai-composer">
          <div class="composer-box sai-composer-box">
            <textarea id="sai-composer-input" class="composer-input sai-composer-input" rows="1" autocomplete="off"></textarea>
            <div class="composer-toolbar sai-composer-toolbar">
              <div class="composer-tools sai-composer-tools">
                <button type="button" id="sai-composer-attach" class="tool-btn attach sai-tool-btn" aria-label="Attach"><span class="i" data-icon="attach" data-size="20"></span></button>
                <button type="button" class="tool-btn sai-tool-btn" aria-label="Emoji"><span class="i" data-icon="smile" data-size="20"></span></button>
              </div>
              <button type="button" id="sai-composer-send" class="composer-send sai-composer-send" aria-label="Send" disabled><span class="i" data-icon="arrow-up" data-size="20"></span></button>
            </div>
          </div>
        </div>
        <input id="sai-file-input" class="file-input sai-file-input" type="file" multiple accept="${_t}" />
      </section>

      <nav id="sai-tabbar" class="tabbar sai-tabbar">
        <button type="button" id="sai-tab-home" class="tab-btn sai-tab-btn" data-tab="home" data-active="true">
          <span class="i" data-icon="home" data-size="22"></span>
          <span>Home</span>
        </button>
        <button type="button" id="sai-tab-messages" class="tab-btn sai-tab-btn" data-tab="messages" data-active="false">
          <span class="i" data-icon="messages" data-size="22"></span>
          <span>Messages</span>
        </button>
      </nav>
    </div>
  `;let s=document.createElement("button");s.id="sai-widget-launcher",s.className="bubble sai-bubble",s.type="button",s.setAttribute("aria-label","Open chat"),s.innerHTML=`
    <span class="icon-open"><span class="i" data-icon="chat" data-size="26"></span></span>
    <span class="icon-close"><span class="i" data-icon="x" data-size="26"></span></span>
    <span class="badge" aria-hidden="true"></span>
  `,r.append(a,s),n.appendChild(r);let o=a.querySelector(".shell"),d=a.querySelector("#sai-home-promo-text");return{root:r,bubble:s,panel:a,shell:o,styleEl:n.querySelector("style"),convList:a.querySelector(".conv-list"),chatMessages:a.querySelector(".chat-messages"),errorWrap:a.querySelector(".error"),errorText:a.querySelector(".error span"),pending:a.querySelector(".pending"),fileInput:a.querySelector(".file-input"),input:a.querySelector(".composer-input"),sendBtn:a.querySelector(".composer-send"),attachBtn:a.querySelector(".attach"),badge:s.querySelector(".badge"),tabHome:a.querySelector('[data-tab="home"]'),tabMessages:a.querySelector('[data-tab="messages"]'),homeName:a.querySelector(".home-name"),homeLogo:a.querySelector(".home-logo"),chatTitle:a.querySelector(".chat-header-title"),chatSubtitle:a.querySelector(".chat-header-sub"),chatAvatar:a.querySelector(".chat-header-av"),statusPill:a.querySelector(".status-pill"),promoText:d,menuWrap:a.querySelector(".header-menu-wrap"),menuToggle:a.querySelector("[data-menu-toggle]"),headerMenu:a.querySelector(".header-menu"),menuExpand:a.querySelector("[data-menu-expand]"),menuExpandIcon:a.querySelector(".menu-expand-icon"),menuExpandLabel:a.querySelector(".menu-expand-label"),menuDownload:a.querySelector("[data-menu-download]")}}var zt={mountPreview:ne};typeof globalThis<"u"&&(globalThis.SupportAIWidget=zt);function Ot(){let r=document.currentScript?.getAttribute("data-widget-id");return r||(document.querySelector("script[data-widget-id]")?.getAttribute("data-widget-id")??null)}function Ze(){let n=Ot();!n||n==="WIDGET_PUBLIC_KEY_HERE"||re(n)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ze,{once:!0}):Ze();return ct(Rt);})();
