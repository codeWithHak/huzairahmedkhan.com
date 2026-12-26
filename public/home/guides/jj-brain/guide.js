(function(){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add("in")}}),{threshold:.2});
 document.querySelectorAll("[data-in]").forEach(e=>io.observe(e));
 const desk=document.getElementById("desk"),out=document.getElementById("out"),b=[...desk.querySelectorAll("button")],list=desk.querySelector(".sp table");
 const say={
  wait:["Nothing is saved yet.","The list stays empty until you answer."],
  yes:["Saved.","The record says that Adam made this change."],
  no:["Nothing is saved.","Claude changes the draft and asks you again."],
  late:["Nothing is saved.","Somebody changed the plan during your lunch, so your yes no longer counts. You get a new summary."]};
 function set(s){desk.dataset.s=s;const t=document.createElement("b");t.textContent=say[s][0];out.replaceChildren(t," "+say[s][1]);
  if(s!=="yes")list.setAttribute("aria-hidden","true");else list.removeAttribute("aria-hidden");
  b.forEach(x=>x.setAttribute("aria-pressed",x.value===s))}
 b.forEach(x=>x.addEventListener("click",()=>set(x.value)));
 set("wait");
})();
