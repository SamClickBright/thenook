/*
 * ClickBright tracking code, pasted exactly as supplied.
 *
 * Do not edit, reformat, move or delete anything in this file unless
 * ClickBright asks for that specific change. Tracking is managed in GTM and
 * Stape, not in this codebase. src/app/layout.tsx renders it on production
 * builds: the head code at the top of <head>, the body code after <body>.
 */

/** Head code: Google Tag Manager through Stape (GTM-MF9PFCPK), without its <script> tags. */
export const TRACKING_HEAD = String.raw`!function(){"use strict";function l(e){for(var t=e,r=0,n=document.cookie.split(";");r<n.length;r++){var o=n[r].split("=");if(o[0].trim()===t)return o[1]}}function s(e){return localStorage.getItem(e)}function u(e){return window[e]}function A(e,t){e=document.querySelector(e);return t?null==e?void 0:e.getAttribute(t):null==e?void 0:e.textContent}var e=window,t=document,r="script",n="dataLayer",o="https://sst.hirethenookcheltenham.co.uk",a="https://load.sst.hirethenookcheltenham.co.uk",i="crqndoakduko",c="5irv7s=Bg9IIz8sQikpUiUiKDEkQhlWR0paRwsKUgMcFg4VBwEBBBoPCAkKCBsOGwwKDEEHAEUADw%3D%3D",g="stapeUserId",v="",E="",d=!1;try{var d=!!g&&(m=navigator.userAgent,!!(m=new RegExp("Version/([0-9._]+)(.Mobile)?.*Safari.").exec(m)))&&16.4<=parseFloat(m[1]),f="stapeUserId"===g,I=d&&!f?function(e,t,r){void 0===t&&(t="");var n={cookie:l,localStorage:s,jsVariable:u,cssSelector:A},t=Array.isArray(t)?t:[t];if(e&&n[e])for(var o=n[e],a=0,i=t;a<i.length;a++){var c=i[a],c=r?o(c,r):o(c);if(c)return c}else console.warn("invalid uid source",e)}(g,v,E):void 0;d=d&&(!!I||f)}catch(e){console.error(e)}var m=e,g=(m[n]=m[n]||[],m[n].push({"gtm.start":(new Date).getTime(),event:"gtm.js"}),t.getElementsByTagName(r)[0]),v=I?"&bi="+encodeURIComponent(I):"",E=t.createElement(r),f=(d&&(i=8<i.length?i.replace(/([a-z]{8}$)/,"kp$1"):"kp"+i),!d&&a?a:o);E.async=!0,E.src=f+"/"+i+".js?"+c+v,null!=(e=g.parentNode)&&e.insertBefore(E,g)}();`;

/** Body code: the Google Tag Manager (noscript) iframe, without its <noscript> tags. */
export const TRACKING_BODY_NOSCRIPT = String.raw`<iframe src="https://load.sst.hirethenookcheltenham.co.uk/ns.html?id=GTM-MF9PFCPK" height="0" width="0" style="display:none;visibility:hidden"></iframe>`;
