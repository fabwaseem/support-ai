"use strict";var SupportAIWidget=(()=>{var te=Object.defineProperty;var rt=Object.getOwnPropertyDescriptor;var ot=Object.getOwnPropertyNames;var st=Object.prototype.hasOwnProperty;var lt=(i,t)=>{for(var a in t)te(i,a,{get:t[a],enumerable:!0})},ct=(i,t,a,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of ot(t))!st.call(i,o)&&o!==a&&te(i,o,{get:()=>t[o],enumerable:!(s=rt(t,o))||s.enumerable});return i};var dt=i=>ct(te({},"__esModule",{value:!0}),i);var Nt={};lt(Nt,{mountPreview:()=>re});function pe(){return"http://localhost:4000"}var me="support-ai:visitor-token";function ue(i){let t=`${me}:${i}`;try{return localStorage.getItem(t)}catch{return null}}function ge(i,t){let a=`${me}:${i}`;try{localStorage.setItem(a,t)}catch{}}function he(i){let t=new Date(i).getTime(),a=Date.now(),s=Math.max(0,a-t),o=Math.floor(s/6e4);if(o<1)return"Just now";if(o<60)return`${o}m ago`;let c=Math.floor(o/60);if(c<24)return`${c}h ago`;let g=Math.floor(c/24);return g<7?`${g}d ago`:new Date(i).toLocaleDateString(void 0,{month:"short",day:"numeric"})}var $={cache:"no-store",credentials:"omit"};function x(){let i=pe();if(!i)throw new Error("API_URL_NOT_CONFIGURED");return i}async function w(i){let t={};try{t=await i.json()}catch{}return t.code??"REQUEST_FAILED"}function C(i){return{"Content-Type":"application/json","X-Visitor-Token":i}}async function fe(i){let t=ue(i),a=await fetch(`${x()}/v1/chat/visitor/session`,{method:"POST",headers:{"Content-Type":"application/json"},credentials:"omit",body:JSON.stringify({widgetPublicKey:i,...t?{visitorToken:t}:{}})});if(!a.ok)throw new Error(await w(a));let s=await a.json();return ge(i,s.visitorToken),s}async function B(i){let t=await fetch(`${x()}/v1/chat/widget/${encodeURIComponent(i)}`,$);if(!t.ok)throw new Error(await w(t));return await t.json()}async function be(i,t){let a=await fetch(`${x()}/v1/chat/visitor/${encodeURIComponent(i)}/conversations`,{...$,headers:C(t)});if(!a.ok)throw new Error(await w(a));return(await a.json()).conversations??[]}async function ve(i,t){let a=await fetch(`${x()}/v1/chat/conversations`,{method:"POST",headers:C(t),credentials:"omit",body:JSON.stringify({widgetPublicKey:i})});if(!a.ok)throw new Error(await w(a));return(await a.json()).conversationId}async function xe(i,t,a){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(i)}/${encodeURIComponent(a)}`),o=await fetch(s.toString(),{...$,headers:C(t)});if(!o.ok)throw new Error(await w(o));return(await o.json()).messages??[]}async function pt(i,t,a,s){let o=await fetch(`${x()}/v1/chat/upload/presign`,{method:"POST",headers:C(t),credentials:"omit",body:JSON.stringify({widgetPublicKey:i,conversationId:a,fileName:s.name,mimeType:s.type||"application/octet-stream",fileSize:s.size})});if(!o.ok)throw new Error(await w(o));return await o.json()}async function mt(i,t,a){if(!(await fetch(i,{method:"PUT",headers:{"Content-Type":a},body:t})).ok)throw new Error("UPLOAD_FAILED")}async function we(i,t,a,s){let o=await pt(i,t,a,s);return await mt(o.uploadUrl,s,o.mimeType),{storageKey:o.storageKey,fileName:o.fileName,mimeType:o.mimeType,fileSize:o.fileSize}}async function ye(i,t,a){let s=new URL(`${x()}/v1/chat/conversation/${encodeURIComponent(i)}/${encodeURIComponent(a)}/transcript`),o=await fetch(s.toString(),{...$,headers:C(t)});if(!o.ok)throw new Error(await w(o));let c=await o.blob(),g="conversation.txt",h=o.headers.get("Content-Disposition");if(h){let m=/filename="?([^";\n]+)"?/i.exec(h);m?.[1]&&(g=m[1].trim())}let f=URL.createObjectURL(c),n=document.createElement("a");n.href=f,n.download=g,n.rel="noopener",document.body.appendChild(n),n.click(),n.remove(),URL.revokeObjectURL(f)}async function Ee(i,t,a,s){let o=await fetch(`${x()}/v1/chat/message`,{method:"POST",headers:C(t),credentials:"omit",body:JSON.stringify({widgetPublicKey:i,conversationId:a,message:s.message,attachments:s.attachments,pageUrl:typeof window<"u"?window.location.href:void 0})});if(!o.ok)throw new Error(await w(o));let c=await o.json();return{id:c.messageId,role:c.role,content:c.content,createdAt:c.createdAt}}var Se='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z"/></svg>';var Le='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M144,104V64a8,8,0,0,1,16,0V84.69l42.34-42.35a8,8,0,0,1,11.32,11.32L171.31,96H192a8,8,0,0,1,0,16H152A8,8,0,0,1,144,104Zm-40,40H64a8,8,0,0,0,0,16H84.69L42.34,202.34a8,8,0,0,0,11.32,11.32L96,171.31V192a8,8,0,0,0,16,0V152A8,8,0,0,0,104,144Zm67.31,16H192a8,8,0,0,0,0-16H152a8,8,0,0,0-8,8v40a8,8,0,0,0,16,0V171.31l42.34,42.35a8,8,0,0,0,11.32-11.32ZM104,56a8,8,0,0,0-8,8V84.69L53.66,42.34A8,8,0,0,0,42.34,53.66L84.69,96H64a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V64A8,8,0,0,0,104,56Z"/></svg>';var Te='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,48V96a8,8,0,0,1-16,0V67.31l-42.34,42.35a8,8,0,0,1-11.32-11.32L188.69,56H160a8,8,0,0,1,0-16h48A8,8,0,0,1,216,48ZM98.34,146.34,56,188.69V160a8,8,0,0,0-16,0v48a8,8,0,0,0,8,8H96a8,8,0,0,0,0-16H67.31l42.35-42.34a8,8,0,0,0-11.32-11.32ZM208,152a8,8,0,0,0-8,8v28.69l-42.34-42.35a8,8,0,0,0-11.32,11.32L188.69,200H160a8,8,0,0,0,0,16h48a8,8,0,0,0,8-8V160A8,8,0,0,0,208,152ZM67.31,56H96a8,8,0,0,0,0-16H48a8,8,0,0,0-8,8V96a8,8,0,0,0,16,0V67.31l42.34,42.35a8,8,0,0,0,11.32-11.32Z"/></svg>';var Me='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,117.66a8,8,0,0,1-11.32,0L136,59.31V216a8,8,0,0,1-16,0V59.31L61.66,117.66a8,8,0,0,1-11.32-11.32l72-72a8,8,0,0,1,11.32,0l72,72A8,8,0,0,1,205.66,117.66Z"/></svg>';var ke='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>';var Ce='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"/></svg>';var He='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M216,80H184V48a16,16,0,0,0-16-16H40A16,16,0,0,0,24,48V176a8,8,0,0,0,13,6.22L72,154V184a16,16,0,0,0,16,16h93.59L219,230.22a8,8,0,0,0,5,1.78,8,8,0,0,0,8-8V96A16,16,0,0,0,216,80ZM66.55,137.78,40,159.25V48H168v88H71.58A8,8,0,0,0,66.55,137.78ZM216,207.25l-26.55-21.47a8,8,0,0,0-5-1.78H88V152h80a16,16,0,0,0,16-16V96h32Z"/></svg>';var Ae='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M140,128a12,12,0,1,1-12-12A12,12,0,0,1,140,128Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Z"/></svg>';var Ie='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/></svg>';var ze='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z"/></svg>';var _e='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/></svg>';var De='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48Zm16,144a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V80A16,16,0,0,1,56,64H200a16,16,0,0,1,16,16Zm-52-56H92a28,28,0,0,0,0,56h72a28,28,0,0,0,0-56Zm-24,16v24H116V152ZM80,164a12,12,0,0,1,12-12h8v24H92A12,12,0,0,1,80,164Zm84,12h-8V152h8a12,12,0,0,1,0,24ZM72,108a12,12,0,1,1,12,12A12,12,0,0,1,72,108Zm88,0a12,12,0,1,1,12,12A12,12,0,0,1,160,108Z"/></svg>';var Pe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM80,108a12,12,0,1,1,12,12A12,12,0,0,1,80,108Zm96,0a12,12,0,1,1-12-12A12,12,0,0,1,176,108Zm-1.07,48c-10.29,17.79-27.4,28-46.93,28s-36.63-10.2-46.92-28a8,8,0,1,1,13.84-8c7.47,12.91,19.21,20,33.08,20s25.61-7.1,33.07-20a8,8,0,0,1,13.86,8Z"/></svg>';var Oe='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>';var kt={x:Oe,home:Ie,messages:He,chat:Ce,back:Se,send:_e,"arrow-up":Me,attach:ze,smile:Pe,more:Ae,bot:De,"arrows-out":Te,"arrows-in":Le,download:ke},Ct=new DOMParser;function q(i,t=20){let a=kt[i];if(!a)return document.createElementNS("http://www.w3.org/2000/svg","svg");let o=Ct.parseFromString(a,"image/svg+xml").documentElement;return o.setAttribute("width",String(t)),o.setAttribute("height",String(t)),o.setAttribute("class","phosphor"),o.setAttribute("aria-hidden","true"),document.importNode(o,!0)}function ae(i,t,a){let s=a??(Number(i.getAttribute("data-size"))||20);i.replaceChildren(q(t,s))}function Ne(i){i.querySelectorAll("[data-icon]").forEach(t=>{let a=t.getAttribute("data-icon");a&&ae(t,a)})}function Ht(i){return i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}var At=/\bhttps?:\/\/[^\s<]+[^\s<.,;:!?)\]}]/g;function ne(i){return Ht(i).replace(At,a=>`<a href="${a.replace(/"/g,"%22")}" target="_blank" rel="noopener noreferrer">${a}</a>`).replace(/`([^`\n]+)`/g,(a,s)=>`<code>${s}</code>`).replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/(^|\s)_([^_\n]+)_(?=\s|$)/g,"$1<em>$2</em>")}var It=/@import|javascript:|expression\s*\(|behavior\s*:|binding\s*:|<\/style|<script/i;function Re(i){let t=(i??"").trim().slice(0,8e3);return!t||It.test(t)?"":t}var Fe="inter";function Ue(i){let t=(i??Fe).trim().toLowerCase();return["inter","system","roboto","open-sans","lato","poppins","merriweather","georgia","dm-sans"].includes(t)?t:Fe}function Ve(i){switch(i){case"system":return'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';case"roboto":return'"Roboto", ui-sans-serif, system-ui, sans-serif';case"open-sans":return'"Open Sans", ui-sans-serif, system-ui, sans-serif';case"lato":return'"Lato", ui-sans-serif, system-ui, sans-serif';case"poppins":return'"Poppins", ui-sans-serif, system-ui, sans-serif';case"merriweather":return'"Merriweather", Georgia, serif';case"georgia":return'Georgia, "Times New Roman", serif';case"dm-sans":return'"DM Sans", ui-sans-serif, system-ui, sans-serif';default:return'"Inter", ui-sans-serif, system-ui, sans-serif'}}function $e(i){let a={inter:"Inter:wght@400;500;600;700;800",roboto:"Roboto:wght@400;500;600;700","open-sans":"Open+Sans:wght@400;500;600;700",lato:"Lato:wght@400;700",poppins:"Poppins:wght@400;500;600;700",merriweather:"Merriweather:wght@400;700","dm-sans":"DM+Sans:wght@400;500;600;700"}[i];return a?`https://fonts.googleapis.com/css2?family=${a}&display=swap`:null}function ie(i,t='"Inter", ui-sans-serif, system-ui, sans-serif',a={}){let s=a.botAvatarSize??42,o=a.launcherIconSize??28,c=Math.max(20,Math.round(s*.71)),g=Math.max(28,Math.round(s*1.14)),h=Be(i,"#0c1222",.78),f=Be(i,"#f0fdf9",.22),n=`linear-gradient(145deg, color-mix(in srgb, ${i} 22%, #f7fee7) 0%, color-mix(in srgb, ${i} 38%, #ecfccb) 42%, #fafaf9 100%)`;return`
:host {
  --sai-brand: ${i};
  --sai-brand-dark: ${h};
  --sai-brand-soft: ${f};
  --sai-home-gradient: ${n};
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
  --sai-font: ${t};
  --sai-bot-avatar-size: ${s}px;
  --sai-bot-avatar-sm: ${c}px;
  --sai-conv-avatar-size: ${g}px;
  --sai-launcher-icon-size: ${o}px;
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
.bubble .launcher-icon {
  width: var(--sai-launcher-icon-size);
  height: var(--sai-launcher-icon-size);
  object-fit: contain;
  display: block;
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
  width: var(--sai-bot-avatar-size);
  height: var(--sai-bot-avatar-size);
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
  width: var(--sai-conv-avatar-size);
  height: var(--sai-conv-avatar-size);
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
  width: var(--sai-bot-avatar-size);
  height: var(--sai-bot-avatar-size);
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
  width: var(--sai-bot-avatar-sm);
  height: var(--sai-bot-avatar-sm);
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
`}function Be(i,t,a){let s=f=>{let n=/^#?([0-9a-f]{6})$/i.exec(f.trim());if(!n)return[12,18,34];let m=n[1];return[parseInt(m.slice(0,2),16),parseInt(m.slice(2,4),16),parseInt(m.slice(4,6),16)]},o=s(i),c=s(t),g=Math.min(1,Math.max(0,a)),h=f=>Math.round(o[f]*(1-g)+c[f]*g).toString(16).padStart(2,"0");return`#${h(0)}${h(1)}${h(2)}`}var qe="support-ai-widget-host",We="support-ai-widget-preview-host",je=3,zt="image/jpeg,image/png,image/gif,image/webp,application/pdf,text/plain,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";function re(i){document.getElementById(We)?.remove();let t=oe(i.publicKey,{preview:!0,initialConfig:i,startOpen:!0});if(!t)throw new Error("Failed to mount widget preview");return t}function oe(i,t){let a=t?.preview??!1;if(!a&&document.getElementById(qe))return;let s=a?We:qe,o=document.createElement("div");o.id=s,o.style.all="initial",document.body.appendChild(o);let c=o.attachShadow({mode:"open"}),g=document.createElement("link");g.rel="stylesheet",g.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",c.appendChild(g);let h=document.createElement("style");h.id="sai-base-styles",c.appendChild(h);let f=document.createElement("style");f.id="sai-custom-css",c.appendChild(f);let n=_t(c);Ne(c),h.textContent=ie("#0066FF");let m=null,d=null,j="home",P=[],b=null,W="home",E=!1,H=0,se=!0,O=null,S=!1,Z=!1,v=[];function A(){S=!1,n.headerMenu.dataset.open="false",n.menuToggle.dataset.menuOpen="false",n.menuToggle.setAttribute("aria-expanded","false")}function Ge(e){e.stopPropagation(),S=!S,n.headerMenu.dataset.open=S?"true":"false",n.menuToggle.dataset.menuOpen=S?"true":"false",n.menuToggle.setAttribute("aria-expanded",String(S))}function G(){let e=Z&&j==="chat"&&n.root.dataset.open==="true";n.panel.dataset.expanded=e?"true":"false"}function Ke(e){Z=e,n.menuExpandLabel.textContent=e?"Collapse window":"Expand window";let r=e?"arrows-in":"arrows-out";n.menuExpandIcon.setAttribute("data-icon",r),ae(n.menuExpandIcon,r,18),G()}function N(){n.menuDownload.disabled=!b}async function Ye(){if(A(),!b){M("Start a conversation before downloading a transcript.");return}I();try{if(!m)return;await ye(i,m,b)}catch(e){M(D(e instanceof Error?e.message:"REQUEST_FAILED"))}}function L(e){e!=="chat"&&A(),j=e,n.shell.dataset.screen=e,n.tabHome.dataset.active=e==="home"?"true":"false",n.tabMessages.dataset.active=e==="messages"?"true":"false",e==="messages"&&Y(),G(),e==="chat"&&requestAnimationFrame(()=>{n.input.focus(),z(!0)})}function T(e){n.root.dataset.open=e?"true":"false",e||A(),G(),e&&(H=0,le(),b||L("home"))}function Je(){T(n.root.dataset.open!=="true")}function le(){n.root.dataset.unread=H>0?"true":"false",n.badge.textContent=H>9?"9+":String(H)}function M(e,r){n.errorText.textContent=e,n.errorWrap.dataset.visible="true",O=r??null;let l=n.errorWrap.querySelector("[data-retry]");l.style.display=r?"inline":"none"}function I(){n.errorWrap.dataset.visible="false",O=null}function z(e=!1){(e||se)&&(n.chatMessages.scrollTop=n.chatMessages.scrollHeight)}function y(){let e=!E&&(n.input.value.trim().length>0||v.length>0);n.sendBtn.disabled=!e,n.attachBtn.disabled=E||v.length>=je}function K(){if(!d?.welcomeMessage)return;let e=document.createElement("div");e.className="chat-hint sai-chat-hint",e.id="sai-chat-hint",e.textContent="Ask us anything, or share your feedback.",n.chatMessages.appendChild(e),U({id:"welcome",role:"assistant",content:d.welcomeMessage,createdAt:new Date().toISOString()})}function Qe(){if(!d)return;let e=n.chatMessages.querySelector('[data-message-id="welcome"]');if(e){if(!d.welcomeMessage){e.remove();return}let r=e.querySelector(".msg");r&&(r.innerHTML=ne(d.welcomeMessage));return}j==="chat"&&!b&&!E&&d.welcomeMessage&&K()}function Xe(e){let r=Ue(e.fontFamily),l=$e(r);l?g.href=l:g.removeAttribute("href"),h.textContent=ie(e.brandColor,Ve(r),{botAvatarSize:e.botAvatarSize,launcherIconSize:e.launcherIconSize}),f.textContent=Re(e.customCss)}function et(e){let r=n.bubble.querySelector(".icon-open");if(r.replaceChildren(),e.launcherIconUrl){let l=document.createElement("img");l.src=e.launcherIconUrl,l.alt="",l.className="launcher-icon sai-launcher-icon",r.appendChild(l);return}r.appendChild(q("chat",e.launcherIconSize??28))}function R(e){d=e,Xe(e),et(e),n.root.dataset.position=e.position,n.homeName.textContent=e.botName||e.companyName,n.chatTitle.textContent=e.botName||"Support",n.chatSubtitle.textContent="The team can also help",_(n.homeLogo,e),_(n.chatAvatar,e),n.input.placeholder=e.placeholder||"Message\u2026",n.promoText.textContent=`Get answers from ${e.companyName} using your docs and catalog.`,Qe()}function _(e,r){if(e.replaceChildren(),r.botAvatarUrl){let l=document.createElement("img");l.src=r.botAvatarUrl,l.alt="",e.appendChild(l)}else e.appendChild(q("bot",Math.max(16,Math.round((r.botAvatarSize??42)*.52))))}async function Y(){if(!(!d||!m))try{P=await be(i,m),ce()}catch{P=[],ce()}}function ce(){if(n.convList.innerHTML="",P.length===0){let e=document.createElement("div");e.className="conv-empty sai-conv-empty",e.textContent="No messages yet. Start a conversation below.",n.convList.appendChild(e);return}for(let e of P){let r=document.createElement("button");r.type="button",r.className="conv-item sai-conv-item",r.innerHTML=`
        <div class="conv-av"></div>
        <div class="conv-meta">
          <div class="conv-top">
            <span class="conv-name"></span>
            <span class="conv-time"></span>
          </div>
          <div class="conv-preview"></div>
        </div>
      `;let l=r.querySelector(".conv-av");d&&_(l,d),r.querySelector(".conv-name").textContent=d?.botName??"Support",r.querySelector(".conv-time").textContent=he(e.lastMessageAt),r.querySelector(".conv-preview").textContent=e.preview,r.addEventListener("click",()=>{tt(e.id,"messages")}),n.convList.appendChild(r)}}function J(e){d&&(b=null,W=e,I(),n.chatMessages.replaceChildren(),d.welcomeMessage&&K(),L("chat"),N(),z(!0))}async function tt(e,r){if(d){b=e,W=r,n.chatMessages.replaceChildren(),I();try{if(!m)return;let l=await xe(i,m,e);if(l.length===0&&d.welcomeMessage)K();else for(let p of l)U(p)}catch(l){M(D(l instanceof Error?l.message:"REQUEST_FAILED"))}L("chat"),N(),z(!0)}}async function at(){if(b)return b;try{if(!m)return null;let e=await ve(i,m);return b=e,N(),e}catch(e){return M(D(e instanceof Error?e.message:"REQUEST_FAILED")),null}}function F(){n.pending.innerHTML="",n.pending.dataset.visible=v.length>0?"true":"false";for(let e of v){let r=document.createElement("span");r.className="pending-chip";let l=document.createElement("span");l.textContent=e.file.name;let p=document.createElement("button");p.type="button",p.textContent="\xD7",p.addEventListener("click",()=>{let u=v.findIndex(V=>V.id===e.id);u>=0&&v.splice(u,1),F(),y()}),r.append(l,p),n.pending.appendChild(r)}y()}function nt(e,r){if(r.length===0)return;let l=document.createElement("div");l.className="attachments";for(let p of r)if(p.kind==="image"){let u=document.createElement("img");u.src=p.url,u.alt=p.fileName,u.loading="lazy",u.addEventListener("click",()=>window.open(p.url,"_blank")),l.appendChild(u)}else{let u=document.createElement("a");u.className="file-card",u.href=p.url,u.target="_blank",u.rel="noopener noreferrer",u.textContent=`\u{1F4CE} ${p.fileName}`,l.appendChild(u)}e.appendChild(l)}function U(e){if(e.role==="system")return;let r=document.createElement("div");if(r.className=`row sai-message-row ${e.role==="user"?"user sai-message-row--user":"bot sai-message-row--bot"}`,r.dataset.messageId=e.id,e.role!=="user"){let p=document.createElement("div");p.className="av",d&&_(p,d),r.appendChild(p)}let l=document.createElement("div");l.className="msg sai-message-bubble",e.content&&!e.content.startsWith("[Shared")&&(l.innerHTML=ne(e.content)),e.attachments?.length&&nt(l,e.attachments),r.appendChild(l),n.chatMessages.appendChild(r),e.role==="assistant"&&n.root.dataset.open!=="true"&&e.id!=="welcome"&&(H+=1,le()),z()}function it(){let e=document.createElement("div");e.className="row bot",e.dataset.typing="true";let r=document.createElement("div");r.className="av",d&&_(r,d);let l=document.createElement("div");return l.className="typing",l.innerHTML="<span></span><span></span><span></span>",e.append(r,l),n.chatMessages.appendChild(e),z(),e}async function Q(){if(!d||E||!m)return;let e=n.input.value.trim(),r=[...v];if(!e&&r.length===0)return;I();let l=await at();if(!l)return;let p=e,u=r.map(k=>k.file);n.input.value="",v.length=0,F(),de(),E=!0,y(),U({id:`local-${Date.now().toString(36)}`,role:"user",content:e||`[Sending ${u.length} file(s)\u2026]`,createdAt:new Date().toISOString()});let V=it();try{let k=await Promise.all(u.map(ee=>we(i,m,l,ee))),X=await Ee(i,m,l,{message:p||void 0,attachments:k});V.remove(),U(X),Y()}catch(k){V.remove();let X=k instanceof Error?k.message:"REQUEST_FAILED";M(D(X),()=>{n.input.value=p;for(let ee of u)v.push({id:`r-${Date.now()}`,file:ee});F(),Q()})}finally{E=!1,y(),n.input.focus()}}function D(e){switch(e){case"RATE_LIMITED":return"Sending too fast. Please slow down.";case"ORIGIN_NOT_ALLOWED":return"This widget isn't allowed on this site.";case"WIDGET_INACTIVE":case"WIDGET_NOT_FOUND":return"The widget is unavailable right now.";case"CONVERSATION_NOT_FOUND":return"This conversation could not be found.";case"STORAGE_NOT_CONFIGURED":return"File uploads are not enabled yet.";case"FILE_TOO_LARGE":return"That file is too large.";case"FILE_TYPE_NOT_ALLOWED":return"That file type is not supported.";case"UPLOAD_FAILED":return"Could not upload the file.";default:return"Something went wrong. Please try again."}}function de(){n.input.style.height="auto",n.input.style.height=`${Math.min(n.input.scrollHeight,120)}px`}if(n.bubble.addEventListener("click",()=>Je()),n.panel.querySelectorAll("[data-close]").forEach(e=>{e.addEventListener("click",()=>T(!1))}),n.panel.querySelector("[data-new-chat]")?.addEventListener("click",()=>J("home")),n.panel.querySelector("[data-new-chat-home]")?.addEventListener("click",()=>J("home")),n.panel.querySelector("[data-new-chat-list]")?.addEventListener("click",()=>J("messages")),n.panel.querySelector("[data-back]")?.addEventListener("click",()=>{b=null,N(),L(W)}),n.menuToggle.addEventListener("click",Ge),n.menuExpand.addEventListener("click",()=>{A(),Ke(!Z)}),n.menuDownload.addEventListener("click",()=>{Ye()}),c.addEventListener("click",e=>{n.menuWrap.contains(e.target)||A()}),n.tabHome.addEventListener("click",()=>L("home")),n.tabMessages.addEventListener("click",()=>L("messages")),n.attachBtn.addEventListener("click",()=>n.fileInput.click()),n.fileInput.addEventListener("change",()=>{let e=n.fileInput.files;if(e){for(let r of Array.from(e)){if(v.length>=je)break;v.push({id:`p-${Date.now()}`,file:r})}n.fileInput.value="",F()}}),n.chatMessages.addEventListener("scroll",()=>{let{scrollTop:e,scrollHeight:r,clientHeight:l}=n.chatMessages;se=r-(e+l)<40}),n.input.addEventListener("input",()=>{de(),y()}),n.input.addEventListener("keydown",e=>{e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),Q()),e.key==="Escape"&&T(!1)}),n.sendBtn.addEventListener("click",()=>{Q()}),n.errorWrap.querySelector("[data-retry]").addEventListener("click",()=>{O&&O(),I()}),(async()=>{try{if(a&&t?.initialConfig){R({...t.initialConfig,fontFamily:t.initialConfig.fontFamily??"inter",customCss:t.initialConfig.customCss??"",botAvatarSize:t.initialConfig.botAvatarSize??42,launcherIconSize:t.initialConfig.launcherIconSize??28}),t.startOpen!==!1&&T(!0),y();return}if(m=(await fe(i)).visitorToken,t?.initialConfig)R({...t.initialConfig,fontFamily:t.initialConfig.fontFamily??"inter",customCss:t.initialConfig.customCss??"",botAvatarSize:t.initialConfig.botAvatarSize??42,launcherIconSize:t.initialConfig.launcherIconSize??28});else{let r=await B(i);R(r)}a?t?.startOpen!==!1&&T(!0):await Y(),y()}catch(e){let r=e instanceof Error?e.message:"WIDGET_NOT_FOUND";if(!a&&(r==="WIDGET_INACTIVE"||r==="WIDGET_NOT_FOUND")){o.remove();return}M(D(r)),n.input.disabled=!0}})(),a)return{updateConfig:R,destroy:()=>o.remove(),setOpen:T}}function _t(i){let t=document.createElement("div");t.id="sai-widget-root",t.className="root sai-root",t.dataset.position="bottom-right",t.dataset.open="false",t.dataset.unread="false";let a=document.createElement("div");a.id="sai-widget-panel",a.className="panel sai-panel",a.dataset.expanded="false",a.setAttribute("role","dialog"),a.setAttribute("aria-label","Support chat"),a.innerHTML=`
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
        <input id="sai-file-input" class="file-input sai-file-input" type="file" multiple accept="${zt}" />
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
  `,t.append(a,s),i.appendChild(t);let o=a.querySelector(".shell"),c=a.querySelector("#sai-home-promo-text");return{root:t,bubble:s,panel:a,shell:o,styleEl:i.querySelector("style"),convList:a.querySelector(".conv-list"),chatMessages:a.querySelector(".chat-messages"),errorWrap:a.querySelector(".error"),errorText:a.querySelector(".error span"),pending:a.querySelector(".pending"),fileInput:a.querySelector(".file-input"),input:a.querySelector(".composer-input"),sendBtn:a.querySelector(".composer-send"),attachBtn:a.querySelector(".attach"),badge:s.querySelector(".badge"),tabHome:a.querySelector('[data-tab="home"]'),tabMessages:a.querySelector('[data-tab="messages"]'),homeName:a.querySelector(".home-name"),homeLogo:a.querySelector(".home-logo"),chatTitle:a.querySelector(".chat-header-title"),chatSubtitle:a.querySelector(".chat-header-sub"),chatAvatar:a.querySelector(".chat-header-av"),promoText:c,menuWrap:a.querySelector(".header-menu-wrap"),menuToggle:a.querySelector("[data-menu-toggle]"),headerMenu:a.querySelector(".header-menu"),menuExpand:a.querySelector("[data-menu-expand]"),menuExpandIcon:a.querySelector(".menu-expand-icon"),menuExpandLabel:a.querySelector(".menu-expand-label"),menuDownload:a.querySelector("[data-menu-download]")}}var Dt={mountPreview:re};typeof globalThis<"u"&&(globalThis.SupportAIWidget=Dt);function Pt(){let t=document.currentScript?.getAttribute("data-widget-id");return t||(document.querySelector("script[data-widget-id]")?.getAttribute("data-widget-id")??null)}async function Ot(){let i=Pt();if(!i||i==="WIDGET_PUBLIC_KEY_HERE")return;let t;try{t=await B(i)}catch{return}oe(i,{initialConfig:t})}function Ze(){Ot()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ze,{once:!0}):Ze();return dt(Nt);})();
