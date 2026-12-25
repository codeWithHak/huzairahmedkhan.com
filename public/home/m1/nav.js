/* marks the nav link for the section in view */
(function(){
 var links=[].slice.call(document.querySelectorAll(".cap-nav a[href^='#']"));
 if(!links.length||!("IntersectionObserver" in window))return;
 var map={};links.forEach(function(a){var id=a.getAttribute("href").slice(1);var el=id==="top"?document.querySelector(".hero"):document.getElementById(id);if(el)map[id]={a:a,el:el}});
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting){var o=map[e.target===document.querySelector(".hero")?"top":e.target.id];if(o)o.a.removeAttribute("aria-current");return}links.forEach(function(l){l.removeAttribute("aria-current")});var id=e.target===document.querySelector(".hero")?"top":e.target.id;if(map[id])map[id].a.setAttribute("aria-current","true")})},{rootMargin:"-45% 0px -50% 0px"});
 Object.keys(map).forEach(function(k){io.observe(map[k].el)});
})();
