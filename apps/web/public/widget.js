"use strict";var SupportAIWidget=(()=>{var ee=Object.defineProperty;var st=Object.getOwnPropertyDescriptor;var dt=Object.getOwnPropertyNames;var lt=Object.prototype.hasOwnProperty;var ct=(t,a)=>{for(var n in a)ee(t,n,{get:a[n],enumerable:!0})},pt=(t,a,n,s)=>{if(a&&typeof a=="object"||typeof a=="function")for(let o of dt(a))!lt.call(t,o)&&o!==n&&ee(t,o,{get:()=>a[o],enumerable:!(s=st(a,o))||s.enumerable});return t};var mt=t=>pt(ee({},"__esModule",{value:!0}),t);var Ft={};ct(Ft,{mountPreview:()=>re});function pe(){return"http://localhost:4000"}var me="support-ai:visitor-token",ue="support-ai:open";function ge(t){let a=`${me}:${t}`;try{return localStorage.getItem(a)}catch{return null}}function he(t,a){let n=`${me}:${t}`;try{localStorage.setItem(n,a)}catch{}}function fe(t){try{return localStorage.getItem(`${ue}:${t}`)==="1"}catch{return!1}}function be(t,a){try{localStorage.setItem(`${ue}:${t}`,a?"1":"0")}catch{}}function ve(t){let a=new Date(t).getTime(),n=Date.now(),s=Math.max(0,n-a),o=Math.floor(s/6e4);if(o<1)return"Just now";if(o<60)return`${o}m ago`;let l=Math.floor(o/60);if(l<24)return`${l}h ago`;let g=Math.floor(l/24);return g<7?`${g}d ago`:new Date(t).toLocaleDateString(void 0,{month:"short",day:"numeric"})}var $={cache:"no-store",credentials:"omit"};function x(){let t=pe();if(!t)throw new Error("API_URL_NOT_CONFIGURED");return t}async function w(t){let a={};try{a=await t.json()}catch{}return a.code??"REQUEST_FAILED"}function C(t){return{"Content-Type":"application/json","X-Visitor-Token":t}}async function xe(t){let a=ge(t),n=await fetch(`${x()}/v1/chat/visitor/session`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:t,...a?{visitorToken:a}:{}})});if(!n.ok)throw new Error(await w(n));let s=await n.json();return he(t,s.visitorToken),s}async function B(t){let a=await fetch(`${x()}/v1/chat/widget/${encodeURIComponent(t)}`,$);if(!a.ok)throw new Error(await w(a));return await a.json()}async function we(t,a){let n=await fetch(`${x()}/v1/chat/visitor/${encodeURIComponent(t)}/conversations`,{...$,headers:C(a)});if(!n.ok)throw new Error(await w(n));return(await n.json()).conversations??[]}async function ye(t,a){let n=await fetch(`${x()}/v1/chat/conversations`,{method:"POST",headers:C(a),credentials:"omit",body:JSON.stringify({widgetPublicKey:t})});if(!n.ok)throw new Error(await w(n));return(await n.json()).conversationId}async function Ee(t,a,n){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(t)}/${encodeURIComponent(n)}`),o=await fetch(s.toString(),{...$,headers:C(a)});if(!o.ok)throw new Error(await w(o));return(await o.json()).messages??[]}async function ut(t,a,n,s){let o=await fetch(`${x()}/v1/chat/upload/presign`,{method:"POST",headers:C(a),credentials:"omit",body:JSON.stringify({widgetPublicKey:t,conversationId:n,fileName:s.name,mimeType:s.type||"application/octet-stream",fileSize:s.size})});if(!o.ok)throw new Error(await w(o));return await o.json()}async function gt(t,a,n){if(!(await fetch(t,{method:"PUT",headers:{"Content-Type":n},body:a})).ok)throw new Error("UPLOAD_FAILED")}async function Se(t,a,n,s){let o=await ut(t,a,n,s);return await gt(o.uploadUrl,s,o.mimeType),{storageKey:o.storageKey,fileName:o.fileName,mimeType:o.mimeType,fileSize:o.fileSize}}async function Le(t,a,n){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(t)}/${encodeURIComponent(n)}/transcript`),o=await fetch(s.toString(),{...$,headers:C(a)});if(!o.ok)throw new Error(await w(o));let l=await o.blob(),g="conversation.txt",h=o.headers.get("Content-Disposition");if(h){let m=/filename="?([^";\n]+)"?/i.exec(h);m?.[1]&&(g=m[1].trim())}let f=URL.createObjectURL(l),i=document.createElement("a");i.href=f,i.download=g,i.rel="noopener",document.body.appendChild(i),i.click(),i.remove(),URL.revokeObjectURL(f)}async function Te(t,a,n,s){let o=await fetch(`${x()}/v1/chat/message`,{method:"POST",headers:C(a),credentials:"omit",body:JSON.stringify({widgetPublicKey:t,conversationId:n,message:s.message,attachments:s.attachments,pageUrl:typeof window<"u"?window.location.href:void 0})});if(!o.ok)throw new Error(await w(o));let l=await o.json();return{id:l.messageId,role:l.role,content:l.content,createdAt:l.createdAt}}var ke='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"/></svg>';var Me='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M144,104V64a8,8,0,0,1,16,0V84.69l42.34-42.35a8,8,0,0,1,11.32,11.32L171.31,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm-40,40H64a8,8,0,0,0,0,16H84.69L42.34,202.34a8,8,0,0,0,11.32,11.32L96,171.31V192a8,8,0,0,0,16,0V152A8,8,0,0,0,104,144Zm67.31,16H192a8,8,0,0,0,0-16H152a8,8,0,0,0-8,8v40a8,8,0,0,0,16,0V171.31l42.34,42.35a8,8,0,0,0,11.32-11.32ZM104,56a8,8,0,0,0-8,8V84.69L53.66,42.34A8,8,0,0,0,42.34,53.66L84.69,96H64a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V64A8,8,0,0,0,104,56Z"/></svg>';var Ce='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32ZM208,152a8,8,0,0,0-8,8v28.69l-42.34-42.35a8,8,0,0,0-11.32,11.32L188.69,200H160a8,8,0,0,0,0,16h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152ZM67.31,56H96a8,8,0,0,0,0-16H48a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31l42.34,42.35a8,8,0,0,0,11.32-11.32Z"/></svg>';var He='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>';var Ae='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>';var Ie='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>';var _e='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z"/></svg>';var De='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/></svg>';var Oe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/></svg>';var Pe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z"/></svg>';var ze='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/></svg>';var Ne='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16Zm-52-56H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Z"/></svg>';var Re='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.07,48c-10.29,17.79-27.4,28-46.93,28s-36.63-10.2-46.92-28a8,8,0,1,1,13.84-8c7.47,12.91,19.21,20,33.08,20s25.61-7.1,33.07-20a8,8,0,0,1,13.86,8Z"/></svg>';var Fe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>';var Ht={x:Fe,home:Oe,messages:_e,chat:Ie,back:ke,send:ze,"arrow-up":He,attach:Pe,smile:Re,more:De,bot:Ne,"arrows-out":Ce,"arrows-in":Me,download:Ae},At=new DOMParser;function te(t,a=20){let n=Ht[t];if(!n)return document.createElementNS("http://www.w3.org/2000/svg","svg");let o=At.parseFromString(n,"image/svg+xml").documentElement;return o.setAttribute("width",String(a)),o.setAttribute("height",String(a)),o.setAttribute("class","phosphor"),o.setAttribute("aria-hidden","true"),document.importNode(o,!0)}function ae(t,a,n){let s=n??(Number(t.getAttribute("data-size"))||20);t.replaceChildren(te(a,s))}function Ue(t){t.querySelectorAll("[data-icon]").forEach(a=>{let n=a.getAttribute("data-icon");n&&ae(a,n)})}function It(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var _t=/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]}]/g;function ne(t){return It(t).replace(_t,n=>`<a href="${n.replace(/"/g,"%22")}" target="_blank" rel="noopener noreferrer">${n}</a>`).replace(/`([^`\n]+)`/g,(n,s)=>`<code>${s}</code>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,"$1<em>$2</em>")}var Dt=/@import|javascript:|expression\s*\(|behavior\s*:|binding\s*:|<\/style|<script/i;function Ve(t){let a=(t??"").trim().slice(0,8e3);return!a||Dt.test(a)?"":a}var $e="inter";function Be(t){let a=(t??$e).trim().toLowerCase();return["inter","system","roboto","open-sans","lato","poppins","merriweather","georgia","dm-sans"].includes(a)?a:$e}function qe(t){switch(t){case"system":return'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';case"roboto":return'"Roboto", ui-sans-serif, system-ui, sans-serif';case"open-sans":return'"Open Sans", ui-sans-serif, system-ui, sans-serif';case"lato":return'"Lato", ui-sans-serif, system-ui, sans-serif';case"poppins":return'"Poppins", ui-sans-serif, system-ui, sans-serif';case"merriweather":return'"Merriweather", Georgia, serif';case"georgia":return'Georgia, "Times New Roman", serif';case"dm-sans":return'"DM Sans", ui-sans-serif, system-ui, sans-serif';default:return'"Inter", ui-sans-serif, system-ui, sans-serif'}}function je(t){let n={inter:"Inter:wght@400;500;600;700;800",roboto:"Roboto:wght@400;500;600;700","open-sans":"Open+Sans:wght@400;500;600;700",lato:"Lato:wght@400;700",poppins:"Poppins:wght@400;500;600;700",merriweather:"Merriweather:wght@400;700","dm-sans":"DM+Sans:wght@400;500;600;700"}[t];return n?`https://fonts.googleapis.com/css2?family=${n}&display=swap`:null}function ie(t,a='"Inter", ui-sans-serif, system-ui, sans-serif'){let n=We(t,"#0c1222",.78),s=We(t,"#f0fdf9",.22),o=`linear-gradient(145deg, color-mix(in srgb, ${t} 22%, #f7fee7) 0%, color-mix(in srgb, ${t} 38%, #ecfccb) 42%, #fafaf9 100%)`;return`
:host {
  --sai-brand: ${t};
  --sai-brand-dark: ${n};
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
  --sai-font: ${a};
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
`}function We(t,a,n){let s=f=>{let i=/^#?([0-9a-f]{6})$/i.exec(f.trim());if(!i)return[12,18,34];let m=i[1];return[parseInt(m.slice(0,2),16),parseInt(m.slice(2,4),16),parseInt(m.slice(4,6),16)]},o=s(t),l=s(a),g=Math.min(1,Math.max(0,n)),h=f=>Math.round(o[f]*(1-g)+l[f]*g).toString(16).padStart(2,"0");return`#${h(0)}${h(1)}${h(2)}`}var Ze="support-ai-widget-host",Ke="support-ai-widget-preview-host",Ge=3,Ot="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";function re(t){document.getElementById(Ke)?.remove();let a=oe(t.publicKey,{preview:!0,initialConfig:t,startOpen:!0});if(!a)throw new Error("Failed to mount widget preview");return a}function oe(t,a){let n=a?.preview??!1;if(!n&&document.getElementById(Ze))return;let s=n?Ke:Ze,o=document.createElement("div");o.id=s,o.style.all="initial",document.body.appendChild(o);let l=o.attachShadow({mode:"open"}),g=document.createElement("link");g.rel="stylesheet",g.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",l.appendChild(g);let h=document.createElement("style");h.id="sai-base-styles",l.appendChild(h);let f=document.createElement("style");f.id="sai-custom-css",l.appendChild(f);let i=Pt(l);Ue(l),h.textContent=ie("#0066FF");let m=null,c=null,q="home",P=[],b=null,j="home",S=!1,H=0,se=!0,z=null,L=!1,W=!1,v=[];function A(){L=!1,i.headerMenu.dataset.open="false",i.menuToggle.dataset.menuOpen="false",i.menuToggle.setAttribute("aria-expanded","false")}function Je(e){e.stopPropagation(),L=!L,i.headerMenu.dataset.open=L?"true":"false",i.menuToggle.dataset.menuOpen=L?"true":"false",i.menuToggle.setAttribute("aria-expanded",String(L))}function Z(){let e=W&&q==="chat"&&i.root.dataset.open==="true";i.panel.dataset.expanded=e?"true":"false"}function Qe(e){W=e,i.menuExpandLabel.textContent=e?"Collapse window":"Expand window";let r=e?"arrows-in":"arrows-out";i.menuExpandIcon.setAttribute("data-icon",r),ae(i.menuExpandIcon,r,18),Z()}function N(){i.menuDownload.disabled=!b}async function Xe(){if(A(),!b){k("Start a conversation before downloading a transcript.");return}I();try{if(!m)return;await Le(t,m,b)}catch(e){k(O(e instanceof Error?e.message:"REQUEST_FAILED"))}}function T(e){e!=="chat"&&A(),q=e,i.shell.dataset.screen=e,i.tabHome.dataset.active=e==="home"?"true":"false",i.tabMessages.dataset.active=e==="messages"?"true":"false",e==="messages"&&K(),Z(),e==="chat"&&requestAnimationFrame(()=>{i.input.focus(),_(!0)})}function y(e){i.root.dataset.open=e?"true":"false",be(t,e),e||A(),Z(),e&&(H=0,de(),b||T("home"))}function et(){y(i.root.dataset.open!=="true")}function de(){i.root.dataset.unread=H>0?"true":"false",i.badge.textContent=H>9?"9+":String(H)}function k(e,r){i.errorText.textContent=e,i.errorWrap.dataset.visible="true",z=r??null;let d=i.errorWrap.querySelector("[data-retry]");d.style.display=r?"inline":"none"}function I(){i.errorWrap.dataset.visible="false",z=null}function _(e=!1){(e||se)&&(i.chatMessages.scrollTop=i.chatMessages.scrollHeight)}function E(){let e=!S&&(i.input.value.trim().length>0||v.length>0);i.sendBtn.disabled=!e,i.attachBtn.disabled=S||v.length>=Ge}function G(){if(!c?.welcomeMessage)return;let e=document.createElement("div");e.className="chat-hint sai-chat-hint",e.id="sai-chat-hint",e.textContent="Ask us anything, or share your feedback.",i.chatMessages.appendChild(e),U({id:"welcome",role:"assistant",content:c.welcomeMessage,createdAt:new Date().toISOString()})}function tt(){if(!c)return;let e=i.chatMessages.querySelector('[data-message-id="welcome"]');if(e){if(!c.welcomeMessage){e.remove();return}let r=e.querySelector(".msg");r&&(r.innerHTML=ne(c.welcomeMessage));return}q==="chat"&&!b&&!S&&c.welcomeMessage&&G()}function at(e){let r=Be(e.fontFamily),d=je(r);d?g.href=d:g.removeAttribute("href"),h.textContent=ie(e.brandColor,qe(r)),f.textContent=Ve(e.customCss)}function R(e){c=e,at(e),i.root.dataset.position=e.position,i.homeName.textContent=e.botName||e.companyName,i.chatTitle.textContent=e.botName||"Support",i.chatSubtitle.textContent="The team can also help",D(i.homeLogo,e),D(i.chatAvatar,e),i.input.placeholder=e.placeholder||"Message\u2026",i.promoText.textContent=`Get answers from ${e.companyName} using your docs and catalog.`,tt()}function D(e,r){if(e.replaceChildren(),r.botAvatarUrl){let d=document.createElement("img");d.src=r.botAvatarUrl,d.alt="",e.appendChild(d)}else e.appendChild(te("bot",22))}async function K(){if(!(!c||!m))try{P=await we(t,m),le()}catch{P=[],le()}}function le(){if(i.convList.innerHTML="",P.length===0){let e=document.createElement("div");e.className="conv-empty sai-conv-empty",e.textContent="No messages yet. Start a conversation below.",i.convList.appendChild(e);return}for(let e of P){let r=document.createElement("button");r.type="button",r.className="conv-item sai-conv-item",r.innerHTML=`
        <div class="conv-av"></div>
        <div class="conv-meta">
          <div class="conv-top">
            <span class="conv-name"></span>
            <span class="conv-time"></span>
          </div>
          <div class="conv-preview"></div>
        </div>
      `;let d=r.querySelector(".conv-av");c&&D(d,c),r.querySelector(".conv-name").textContent=c?.botName??"Support",r.querySelector(".conv-time").textContent=ve(e.lastMessageAt),r.querySelector(".conv-preview").textContent=e.preview,r.addEventListener("click",()=>{nt(e.id,"messages")}),i.convList.appendChild(r)}}function Y(e){c&&(b=null,j=e,I(),i.chatMessages.replaceChildren(),c.welcomeMessage&&G(),T("chat"),N(),_(!0))}async function nt(e,r){if(c){b=e,j=r,i.chatMessages.replaceChildren(),I();try{if(!m)return;let d=await Ee(t,m,e);if(d.length===0&&c.welcomeMessage)G();else for(let p of d)U(p)}catch(d){k(O(d instanceof Error?d.message:"REQUEST_FAILED"))}T("chat"),N(),_(!0)}}async function it(){if(b)return b;try{if(!m)return null;let e=await ye(t,m);return b=e,N(),e}catch(e){return k(O(e instanceof Error?e.message:"REQUEST_FAILED")),null}}function F(){i.pending.innerHTML="",i.pending.dataset.visible=v.length>0?"true":"false";for(let e of v){let r=document.createElement("span");r.className="pending-chip";let d=document.createElement("span");d.textContent=e.file.name;let p=document.createElement("button");p.type="button",p.textContent="\xD7",p.addEventListener("click",()=>{let u=v.findIndex(V=>V.id===e.id);u>=0&&v.splice(u,1),F(),E()}),r.append(d,p),i.pending.appendChild(r)}E()}function rt(e,r){if(r.length===0)return;let d=document.createElement("div");d.className="attachments";for(let p of r)if(p.kind==="image"){let u=document.createElement("img");u.src=p.url,u.alt=p.fileName,u.loading="lazy",u.addEventListener("click",()=>window.open(p.url,"_blank")),d.appendChild(u)}else{let u=document.createElement("a");u.className="file-card",u.href=p.url,u.target="_blank",u.rel="noopener noreferrer",u.textContent=`\u{1F4CE} ${p.fileName}`,d.appendChild(u)}e.appendChild(d)}function U(e){if(e.role==="system")return;let r=document.createElement("div");if(r.className=`row sai-message-row ${e.role==="user"?"user sai-message-row--user":"bot sai-message-row--bot"}`,r.dataset.messageId=e.id,e.role!=="user"){let p=document.createElement("div");p.className="av",c&&D(p,c),r.appendChild(p)}let d=document.createElement("div");d.className="msg sai-message-bubble",e.content&&!e.content.startsWith("[Shared")&&(d.innerHTML=ne(e.content)),e.attachments?.length&&rt(d,e.attachments),r.appendChild(d),i.chatMessages.appendChild(r),e.role==="assistant"&&i.root.dataset.open!=="true"&&e.id!=="welcome"&&(H+=1,de()),_()}function ot(){let e=document.createElement("div");e.className="row bot",e.dataset.typing="true";let r=document.createElement("div");r.className="av",c&&D(r,c);let d=document.createElement("div");return d.className="typing",d.innerHTML="<span></span><span></span><span></span>",e.append(r,d),i.chatMessages.appendChild(e),_(),e}async function J(){if(!c||S||!m)return;let e=i.input.value.trim(),r=[...v];if(!e&&r.length===0)return;I();let d=await it();if(!d)return;let p=e,u=r.map(M=>M.file);i.input.value="",v.length=0,F(),ce(),S=!0,E(),U({id:`local-${Date.now().toString(36)}`,role:"user",content:e||`[Sending ${u.length} file(s)\u2026]`,createdAt:new Date().toISOString()});let V=ot();try{let M=await Promise.all(u.map(X=>Se(t,m,d,X))),Q=await Te(t,m,d,{message:p||void 0,attachments:M});V.remove(),U(Q),K()}catch(M){V.remove();let Q=M instanceof Error?M.message:"REQUEST_FAILED";k(O(Q),()=>{i.input.value=p;for(let X of u)v.push({id:`r-${Date.now()}`,file:X});F(),J()})}finally{S=!1,E(),i.input.focus()}}function O(e){switch(e){case"RATE_LIMITED":return"Sending too fast. Please slow down.";case"ORIGIN_NOT_ALLOWED":return"This widget isn't allowed on this site.";case"WIDGET_INACTIVE":case"WIDGET_NOT_FOUND":return"The widget is unavailable right now.";case"CONVERSATION_NOT_FOUND":return"This conversation could not be found.";case"STORAGE_NOT_CONFIGURED":return"File uploads are not enabled yet.";case"FILE_TOO_LARGE":return"That file is too large.";case"FILE_TYPE_NOT_ALLOWED":return"That file type is not supported.";case"UPLOAD_FAILED":return"Could not upload the file.";default:return"Something went wrong. Please try again."}}function ce(){i.input.style.height="auto",i.input.style.height=`${Math.min(i.input.scrollHeight,120)}px`}if(i.bubble.addEventListener("click",()=>et()),i.panel.querySelectorAll("[data-close]").forEach(e=>{e.addEventListener("click",()=>y(!1))}),i.panel.querySelector("[data-new-chat]")?.addEventListener("click",()=>Y("home")),i.panel.querySelector("[data-new-chat-home]")?.addEventListener("click",()=>Y("home")),i.panel.querySelector("[data-new-chat-list]")?.addEventListener("click",()=>Y("messages")),i.panel.querySelector("[data-back]")?.addEventListener("click",()=>{b=null,N(),T(j)}),i.menuToggle.addEventListener("click",Je),i.menuExpand.addEventListener("click",()=>{A(),Qe(!W)}),i.menuDownload.addEventListener("click",()=>{Xe()}),l.addEventListener("click",e=>{i.menuWrap.contains(e.target)||A()}),i.tabHome.addEventListener("click",()=>T("home")),i.tabMessages.addEventListener("click",()=>T("messages")),i.attachBtn.addEventListener("click",()=>i.fileInput.click()),i.fileInput.addEventListener("change",()=>{let e=i.fileInput.files;if(e){for(let r of Array.from(e)){if(v.length>=Ge)break;v.push({id:`p-${Date.now()}`,file:r})}i.fileInput.value="",F()}}),i.chatMessages.addEventListener("scroll",()=>{let{scrollTop:e,scrollHeight:r,clientHeight:d}=i.chatMessages;se=r-(e+d)<40}),i.input.addEventListener("input",()=>{ce(),E()}),i.input.addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),J()),e.key==="Escape"&&y(!1)}),i.sendBtn.addEventListener("click",()=>{J()}),i.errorWrap.querySelector("[data-retry]").addEventListener("click",()=>{z&&z(),I()}),(async()=>{try{if(n&&a?.initialConfig){R({...a.initialConfig,fontFamily:a.initialConfig.fontFamily??"inter",customCss:a.initialConfig.customCss??""}),a.startOpen!==!1&&y(!0),E();return}if(m=(await xe(t)).visitorToken,a?.initialConfig)R({...a.initialConfig,fontFamily:a.initialConfig.fontFamily??"inter",customCss:a.initialConfig.customCss??""});else{let r=await B(t);R(r)}n?a?.startOpen!==!1&&y(!0):(await K(),fe(t)&&y(!0)),E()}catch(e){let r=e instanceof Error?e.message:"WIDGET_NOT_FOUND";if(!n&&(r==="WIDGET_INACTIVE"||r==="WIDGET_NOT_FOUND")){o.remove();return}k(O(r)),i.input.disabled=!0}})(),n)return{updateConfig:R,destroy:()=>o.remove(),setOpen:y}}function Pt(t){let a=document.createElement("div");a.id="sai-widget-root",a.className="root sai-root",a.dataset.position="bottom-right",a.dataset.open="false",a.dataset.unread="false";let n=document.createElement("div");n.id="sai-widget-panel",n.className="panel sai-panel",n.dataset.expanded="false",n.setAttribute("role","dialog"),n.setAttribute("aria-label","Support chat"),n.innerHTML=`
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
        <input id="sai-file-input" class="file-input sai-file-input" type="file" multiple accept="${Ot}" />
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
  `,a.append(n,s),t.appendChild(a);let o=n.querySelector(".shell"),l=n.querySelector("#sai-home-promo-text");return{root:a,bubble:s,panel:n,shell:o,styleEl:t.querySelector("style"),convList:n.querySelector(".conv-list"),chatMessages:n.querySelector(".chat-messages"),errorWrap:n.querySelector(".error"),errorText:n.querySelector(".error span"),pending:n.querySelector(".pending"),fileInput:n.querySelector(".file-input"),input:n.querySelector(".composer-input"),sendBtn:n.querySelector(".composer-send"),attachBtn:n.querySelector(".attach"),badge:s.querySelector(".badge"),tabHome:n.querySelector('[data-tab="home"]'),tabMessages:n.querySelector('[data-tab="messages"]'),homeName:n.querySelector(".home-name"),homeLogo:n.querySelector(".home-logo"),chatTitle:n.querySelector(".chat-header-title"),chatSubtitle:n.querySelector(".chat-header-sub"),chatAvatar:n.querySelector(".chat-header-av"),promoText:l,menuWrap:n.querySelector(".header-menu-wrap"),menuToggle:n.querySelector("[data-menu-toggle]"),headerMenu:n.querySelector(".header-menu"),menuExpand:n.querySelector("[data-menu-expand]"),menuExpandIcon:n.querySelector(".menu-expand-icon"),menuExpandLabel:n.querySelector(".menu-expand-label"),menuDownload:n.querySelector("[data-menu-download]")}}var zt={mountPreview:re};typeof globalThis<"u"&&(globalThis.SupportAIWidget=zt);function Nt(){let a=document.currentScript?.getAttribute("data-widget-id");return a||(document.querySelector("script[data-widget-id]")?.getAttribute("data-widget-id")??null)}async function Rt(){let t=Nt();if(!t||t==="WIDGET_PUBLIC_KEY_HERE")return;let a;try{a=await B(t)}catch{return}oe(t,{initialConfig:a})}function Ye(){Rt()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ye,{once:!0}):Ye();return mt(Ft);})();
