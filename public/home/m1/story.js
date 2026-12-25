/* The demo on phones and tablets: one chat, read top to bottom.
   Question, what your MCP server does with it, then the answer with your product inside it.
   Wider screens load the animated diagram in beam.js instead. */
(function(){
const root=document.querySelector("[data-x=story]");
if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const kinds={
 crm:{tab:"CRM",name:"Your CRM",who:"Sara",role:"sales rep",
  q:"Which deals over $10k went quiet this week?",
  read:"It reads Sara's deals from your API.",locked:"Billing stays locked.",
  a:"Three deals went quiet. Hartwell Dental is the biggest.",
  rows:[["Hartwell Dental","9 days quiet","$42,000"],["Okafor Freight","8 days quiet","$18,500"],["Brightside Clinics","7 days quiet","$12,200"]],
  act:"Draft 3 follow-ups",done:"3 drafts are ready. Nothing is sent until Sara approves."},
 desk:{tab:"Helpdesk",name:"Your helpdesk",who:"Omar",role:"support lead",
  q:"Which urgent tickets are still open?",
  read:"It reads the tickets from your API.",locked:"Refunds stay locked.",
  a:"Three urgent tickets are open. The oldest has waited a day.",
  rows:[["Wrong invoice total","Ticket 2274, billing","1 day"],["Can't sign in","Ticket 2279, accounts","5 hours"],["Refund not received","Ticket 2281, billing","2 hours"]],
  act:"Draft 3 replies",done:"3 replies are ready. Nothing is sent until Omar approves."},
 shop:{tab:"Shop",name:"Your shop",who:"Lina",role:"store manager",
  q:"Where is order 4417, and can I still change it?",
  read:"It reads order 4417 from your API.",locked:"Refunds stay locked.",
  a:"It shipped this morning, so it can't be changed. You can start a return.",
  rows:[["Packed","Order 4417","Monday"],["Shipped","Left the warehouse","This morning"],["Arrives","On schedule","Thursday"]],
  act:"Draft a return",done:"The return is ready. Nothing is created until Lina approves."},
 proj:{tab:"Projects",name:"Your project tool",who:"Dev",role:"engineering manager",
  q:"What's blocking the payments launch?",
  read:"It reads the project from your API.",locked:"Launch dates stay locked.",
  a:"Two things. The page review and the refund tests.",
  rows:[["Payment page review","Waiting on Sara","3 days"],["Refund API tests","Failing","2 days"]],
  act:"Draft a comment for Sara",done:"The comment is ready. Nothing is posted until Dev approves."}
};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};

const tabs=el("div","sy-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Product type");
const card=el("div","sy-card");card.id="story-card";
root.append(tabs,card);

let timers=[];
const show=n=>{card.dataset.step=n};
function play(){
 timers.forEach(clearTimeout);timers=[];
 if(reduce)return show(4);
 show(0);
 [200,800,1400,2100].forEach((t,i)=>timers.push(setTimeout(show,t,i+1)));
}
function draw(key){
 const k=kinds[key];
 [...tabs.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===key));
 const ask=el("div","sy-ask"),by=el("p","sy-by");
 by.append(el("b","",k.who),el("span","",k.role));
 ask.append(by,el("p","sy-q",k.q));

 const way=el("ol","sy-way");
 [["Claude asks your MCP server."],["It checks that "+k.who+" is signed in."],[k.read,k.locked]].forEach(([main,note])=>{
  const li=el("li","",main);if(note)li.append(el("span","",note));way.append(li);
 });

 const ans=el("div","sy-ans");ans.append(el("p","sy-a",k.a));
 const app=el("div","sy-app");app.append(el("p","sy-name",k.name));
 const rows=el("ul","sy-rows");
 k.rows.forEach(([a,b,c])=>{const li=el("li"),t=el("div");t.append(el("b","",a),el("span","",b));li.append(t,el("em","",c));rows.append(li)});
 const foot=el("div","sy-foot"),btn=el("button","sy-act",k.act);btn.type="button";
 foot.setAttribute("aria-live","polite");
 btn.addEventListener("click",()=>foot.replaceChildren(el("p","sy-done",k.done)));
 foot.append(btn);app.append(rows,foot);ans.append(app);

 card.replaceChildren(ask,way,ans);
}
Object.entries(kinds).forEach(([key,k])=>{
 const b=el("button","",k.tab);b.type="button";b.dataset.k=key;b.setAttribute("aria-controls",card.id);
 b.addEventListener("click",()=>{draw(key);play()});tabs.append(b);
});
draw("crm");show(reduce?4:0);
if(!reduce){
 const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){io.disconnect();play()}},{rootMargin:"0px 0px -35% 0px"});
 io.observe(card);
}
})();
