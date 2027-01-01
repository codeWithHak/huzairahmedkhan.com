/* PostHog: page views, clicks, and one named event for every "Book a call" click.
   It runs on every page. lib/tracking.ts adds it, and only when POSTHOG_TOKEN is set.
   It stores nothing in the browser (no cookies), so the site needs no cookie banner.
   "Cookieless tracking" must be on in PostHog: Settings > Web analytics. */
(function(){
"use strict";
var token=document.currentScript.dataset.token,ready=false,waiting=[];

/* The homepage and the pricing page put what a visitor typed or chose into these links
   (?notes= and ?text=). That text is for Huzair only, so it is cut off before sending. */
function clean(v){
 if(typeof v==="string")return v.replace(/((?:cal\.com|wa\.me)\/[^?"\\\s]*)\?[^"\\\s]*/g,"$1");
 if(Array.isArray(v))return v.map(clean);
 if(v&&Object.getPrototypeOf(v)===Object.prototype){var o={};for(var k in v)o[k]=clean(v[k]);return o}
 return v;
}

function place(a){
 if(a.closest("footer"))return "footer";
 if(a.closest(".mbar"))return "mobile bar";
 if(a.closest("header"))return "top menu";
 var s=a.closest("section");
 if(!s)return "page";
 return s.id||(s===document.querySelector("main section")?"first screen":"end of page");
}

function send(name,props){ready?window.posthog.capture(name,props):waiting.push([name,props])}

/* auxclick is the middle mouse button, which also opens the link */
function onClick(e){
 if(e.type==="auxclick"&&e.button!==1)return;
 var a=e.target.closest&&e.target.closest('a[href*="cal.com/"]');
 if(a)send("book_call_click",{place:place(a),button:a.textContent.replace(/\s+/g," ").trim()});
}
document.addEventListener("click",onClick,true);
document.addEventListener("auxclick",onClick,true);

function load(){
 var s=document.createElement("script");
 s.src="/ingest/static/array.js";s.async=true;
 s.onload=function(){
  window.posthog.init(token,{
   api_host:"/ingest",
   ui_host:"https://eu.posthog.com",
   defaults:"2026-08-30",
   cookieless_mode:"always",
   person_profiles:"never",
   advanced_disable_flags:true,
   before_send:function(ev){if(ev)ev.properties=clean(ev.properties);return ev}
  });
  ready=true;
  waiting.forEach(function(w){send(w[0],w[1])});
 };
 document.head.appendChild(s);
}
/* after the page has loaded, so it never slows the first screen */
function later(){setTimeout(load,0)}
document.readyState==="complete"?later():addEventListener("load",later);
})();
