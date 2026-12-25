/* Data Ronin website chat. One file, added to a page with:
   <script src="/chat.js" data-api="https://YOUR-PROJECT.supabase.co/functions/v1/site-chat" defer></script>
   It keeps nothing in the browser. Questions go to Claude. The two forms go only to the booking or message step. */
(() => {
const API=document.currentScript?.dataset.api;
if(!API||customElements.get('dr-chat'))return;

const MARK='<path d="M201.277,299.442 L186.867,285.032 L172.452,299.447 L186.862,313.857 Z"/><path d="M252.356,302.150 L186.861,367.655 L121.367,302.150 C115.957,296.751 115.957,287.984 121.367,282.574 L125.991,277.950 L186.861,338.831 L247.731,277.950 L252.356,282.574 C257.766,287.984 257.766,296.751 252.356,302.150 Z"/><path d="M147.172,353.547 L106.943,393.776 C100.692,400.027 90.556,400.027 84.304,393.776 L81.217,390.689 L132.771,339.134 Z"/><path d="M186.862,393.228 L168.248,374.615 C162.308,368.674 152.677,368.674 146.737,374.614 L143.081,378.269 L186.862,422.049 L230.643,378.268 L226.989,374.614 C221.049,368.673 211.417,368.673 205.476,374.614 Z"/><path d="M292.518,390.689 L289.431,393.776 C283.179,400.027 273.043,400.027 266.791,393.776 L226.552,353.536 L240.964,339.124 Z"/>';

const HTML=`<style>
:host{all:initial;position:relative;z-index:98;--navy:#122A66;--deep:#0A1436;--cream:#FFF6E0;--soft:#B9C4E8;--gold:#E8A800;--gold2:#F5C842;--ink:#0A1436;--mute:#4A5A8C;--line:#d5daea;--tint:#eef1fa;--d:'Bricolage Grotesque',Georgia,serif;--b:'IBM Plex Sans',system-ui,sans-serif}
:host([open]){z-index:200}
*{box-sizing:border-box;margin:0;min-width:0}[hidden]{display:none!important}
button,input,textarea{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none}
a{color:var(--navy);text-underline-offset:3px}
:focus-visible{outline:3px solid #7A5600;outline-offset:2px}
.gold{background:var(--gold);color:var(--deep);font-weight:700;border-radius:6px;min-height:46px;padding:0 22px}
.gold:hover{background:var(--gold2)}.gold:disabled{background:#e3e6f0;color:#5c678c;cursor:default}
#open{position:fixed;right:20px;bottom:calc(20px + env(safe-area-inset-bottom));font:700 16px var(--b);border-radius:30px;min-height:56px;box-shadow:0 8px 30px rgba(0,0,0,.4)}
#chat{position:fixed;right:20px;bottom:20px;width:410px;height:min(720px,calc(100dvh - 40px));background:#fff;color:var(--ink);font:16px/1.55 var(--b);text-align:left;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 18px 60px rgba(0,0,0,.45)}
header{flex:none;background:var(--deep);color:var(--cream);display:flex;align-items:center;gap:12px;padding:12px 8px 12px 16px;border-bottom:3px solid var(--gold)}
header svg{width:38px;height:28px;flex:none}header div{flex:1}
h2{font:700 18px/1.2 var(--d);letter-spacing:-.01em}header p{font-size:13px;color:var(--soft);line-height:1.35}
header :focus-visible{outline-color:var(--gold2)}
.x{width:44px;height:44px;font-size:26px;line-height:1;color:var(--cream);border-radius:6px}
#log{flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:12px;overscroll-behavior:contain}
.msg{max-width:88%;padding:10px 14px;border-radius:12px;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere;flex:none}
.bot{background:var(--tint);border-bottom-left-radius:3px;align-self:flex-start}
.me{background:var(--navy);color:#fff;border-bottom-right-radius:3px;align-self:flex-end}
.chips{display:flex;flex-wrap:wrap;gap:8px;flex:none}
.chips button,.chips a{border:1.5px solid var(--navy);color:var(--navy);font-weight:600;font-size:14px;border-radius:22px;min-height:44px;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none}
.chips button:hover,.chips a:hover{background:var(--tint)}
.chips .book{background:var(--gold);border-color:var(--gold);color:var(--deep)}
.dots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--mute);margin-right:4px;animation:b 1.2s infinite}
.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
@keyframes b{0%,60%,100%{opacity:.25}30%{opacity:1}}
.card{flex:none;border:1.5px solid var(--line);border-radius:12px;padding:16px}
h3{font:700 19px/1.2 var(--d);margin-bottom:4px}.card>p{font-size:14px;color:var(--mute);margin-bottom:12px}
label{display:block;font-size:14px;font-weight:600;margin-bottom:12px}label span{font-weight:400;color:var(--mute)}
input,textarea{display:block;width:100%;margin-top:4px;border:1.5px solid #8d98bd;border-radius:6px;padding:10px 12px;font-size:16px;font-weight:400;background:#fff}
textarea{resize:vertical;height:66px}.tall{height:120px}[aria-invalid=true]{border-color:#b3261e}
.card .err{color:#b3261e;font-weight:600}.card .gold{width:100%}.card .small{font-size:13px;margin:10px 0 0}
.trap{position:absolute;left:-9999px}
.days{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:14px}
.days button{border:1.5px solid var(--line);border-radius:8px;padding:7px 0;font-size:13px;line-height:1.25;min-height:58px}.days b{display:block;font-size:18px}
.more{color:var(--navy);font-size:14px;font-weight:600;text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0;margin:-8px 0 4px}
.none{margin:6px 0 -8px}
.times{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
.times button{border:1.5px solid var(--navy);color:var(--navy);border-radius:8px;min-height:44px;font-weight:600;font-size:14px;padding:4px 0;line-height:1.2}
.times small{display:block;font-weight:400;font-size:13px;color:var(--mute)}
[aria-pressed=true]{background:var(--navy)!important;color:#fff!important;border-color:var(--navy)!important}[aria-pressed=true] small{color:#fff}
#foot{flex:none;border-top:1px solid var(--line);padding:10px 12px calc(8px + env(safe-area-inset-bottom))}
#ask{display:flex;gap:8px}#ask input{margin:0;flex:1}#ask .gold{padding:0 16px}
#foot p{font-size:13px;color:var(--mute);margin-top:6px}
#done{flex:1;overflow-y:auto;padding:20px;text-align:center;outline:0}
#done svg{width:52px;height:52px;margin-bottom:8px}#done h3{font:800 28px/1.05 var(--d);letter-spacing:-.02em;margin-bottom:12px}
.when{font:700 22px/1.25 var(--d);color:var(--navy)}
dl{text-align:left;border-top:1px solid var(--line);margin:14px 0;font-size:15px}dl div{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)}
dt{width:84px;flex:none;color:var(--mute)}dd{overflow-wrap:anywhere}
.team{font-weight:600;margin-bottom:8px;text-wrap:balance}.save{font-size:14px;color:var(--mute);margin-bottom:14px}
#done .chips{justify-content:center}
@media(max-width:600px){#chat{inset:0;width:auto;height:100dvh;border-radius:0}#open{right:14px;bottom:calc(14px + env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<button class="gold" id="open" aria-expanded="false">Ask us or book a call</button>
<section id="chat" role="dialog" aria-label="Chat with Data Ronin" hidden>
 <header><svg viewBox="0 0 65 45" aria-hidden="true"><g transform="scale(.3034) translate(-81,-277)" fill="#E8A800">${MARK}</g></svg>
 <div><h2>Ask Data Ronin</h2><p>AI assistant. Our team takes the calls.</p></div><button class="x" id="close" aria-label="Close the chat">&times;</button></header>
 <div id="log" role="log" aria-live="polite"></div><div id="done" tabindex="-1" hidden></div>
 <div id="foot"><form id="ask"><input id="q" autocomplete="off" maxlength="500" placeholder="Type a question" aria-label="Your question"><button class="gold" id="send">Send</button></form>
 <p>AI answers can be wrong. <a href="/privacy/">How we handle this chat</a></p></div>
</section>`;

const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const CT='America/Chicago',clock={hour:'numeric',minute:'2-digit'};
const part=(d,o,z=CT)=>new Intl.DateTimeFormat('en-US',{timeZone:z,...o}).format(d);

customElements.define('dr-chat',class extends HTMLElement{
connectedCallback(){
  const root=this.attachShadow({mode:'open'});root.innerHTML=HTML;
  const $=id=>root.getElementById(id),log=$('log');
  let history=[],contact=null,who={},busy=false;

  const call=async data=>{
    let r;
    try{r=await(await fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(45000)})).json()}
    catch{throw 'unavailable'}
    if(!r.ok)throw r.error;return r;
  };
  const OOPS={limit:"That's all I can answer for now. You can leave our team a message, or use the Contact section of the site.",
    unavailable:"I can't answer right now. You can leave our team a message, or use the Contact section of the site."};
  const down=e=>e?e.scrollIntoView({block:'nearest'}):log.scrollTop=log.scrollHeight;
  const say=(who,text)=>{const m=el('div','msg '+who,text);log.append(m);down();return m};
  const chips=list=>{const c=el('div','chips');list.forEach(([t,f,k])=>{const b=el('button',k,t);b.type='button';b.onclick=()=>{c.remove();f()};c.append(b)});log.append(c);down()};
  const waiting=()=>{const m=say('bot','');m.innerHTML='<span class="dots" role="img" aria-label="Working"><i></i><i></i><i></i></span>';return m};
  const contactChip=()=>{chips([['Leave a message',message,'book']]);const a=el('a','','Go to Contact');a.href='/#contact';a.onclick=()=>toggle(false);log.lastChild.append(a);down()};
  const work=on=>{const had=root.activeElement===$('send');busy=on;$('send').disabled=on;if(on&&had)$('q').focus({preventScroll:true})};

  const ask=async q=>{
    if(busy||!q)return;
    work(true);log.querySelectorAll('.chips').forEach(c=>c.remove());
    say('me',q);const m=waiting(),tried=[...history,{role:'user',content:q}];
    try{
      const r=await call({action:'ask',messages:tried.slice(-19)});
      m.textContent=r.reply;history=[...tried,{role:'assistant',content:r.reply}];work(false);
      if(r.next==='book')book();else if(r.next==='message')message();else if(r.next==='offer')chips([['Book a call',book,'book'],['Leave a message',message]]);
    }catch(e){m.textContent=OOPS[e]||OOPS.unavailable;work(false);contactChip()}
    down();
  };

  // One form for both: booking a call, and leaving a message
  const form=(o,send)=>{
    const f=el('form','card');f.noValidate=true;
    f.innerHTML=`<h3>${o.title}</h3><p>${o.sub}</p>
    <label>Name<input id="c-name" autocomplete="name" maxlength="80"></label>
    <label>Email<input id="c-mail" type="email" autocomplete="email" maxlength="120"></label>
    <label>Company <span>(optional)</span><input id="c-org" autocomplete="organization" maxlength="80"></label>
    <label>${o.ask}<textarea id="c-why" maxlength="${o.need?1000:400}"${o.need?' class="tall"':''}></textarea></label>
    <div class="trap" aria-hidden="true"><input id="c-trap" tabindex="-1" autocomplete="off"></div>
    <p class="err" role="alert" hidden></p><button class="gold">${o.button}</button>
    <p class="small">${o.small} <a href="/privacy/">Privacy</a></p>`;
    const er=f.querySelector('.err'),show=text=>{er.textContent=text;er.hidden=!text};
    f.onsubmit=e=>{
      e.preventDefault();
      const v=i=>$(i).value.trim(),bad=!v('c-name')?['c-name','Please add your name.']:!/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"()]{2,}$/.test(v('c-mail'))?['c-mail','Please check the email address.']:o.need&&!v('c-why')?['c-why','Please write your message.']:null;
      ['c-name','c-mail','c-why'].forEach(i=>$(i).setAttribute('aria-invalid',!!bad&&bad[0]===i));
      show(bad?bad[1]:'');if(bad){$(bad[0]).focus();return}
      who={name:v('c-name'),email:v('c-mail'),company:v('c-org')};
      send({...who,text:v('c-why'),leave_empty:$('c-trap').value},f,show);
    };
    log.append(f);$('c-name').value=who.name||'';$('c-mail').value=who.email||'';$('c-org').value=who.company||'';
    f.scrollIntoView({block:'start'});
  };
  const first=()=>who.name.split(/\s+/)[0];
  const clear=()=>log.querySelectorAll('.card,.chips').forEach(c=>c.remove());

  const book=()=>{clear();contact?times():form({title:'Who should we expect?',sub:"Then you'll see the open times.",ask:'What would you like to talk about? <span>(optional)</span>',button:'See open times',small:'We use this only to set up your call.'},
    ({text,...d},f)=>{contact={...d,topic:text};f.remove();times(`Thanks, ${first()}. Pick a time that suits you.`)})};

  const message=()=>{clear();form({title:'Leave a message',sub:'Our team will reply by email.',ask:'Your message',need:true,button:'Send message',small:'We use this only to reply to you.'},
    async({text,...d},f,show)=>{
      const b=f.querySelector('.gold');b.textContent='Sending';f.inert=true;
      try{await call({action:'message',...d,message:text});f.remove();
        say('bot',`Thanks, ${first()}. Your message was sent, and someone from our Data Ronin team will contact you.`);chips([['Book a call too',book]])}
      catch(e){f.inert=false;b.textContent='Send message';
        show(e==='limit'?'No more messages can be sent here today. Please use the Contact section of the site.':e==='bad_request'?"That didn't go through. Please check your details and try again.":"I couldn't send that. Please try again, or use the Contact section of the site.")}
    })};

  const times=async(lead='Pick a time that suits you.')=>{
    if(busy)return;work(true);
    const m=waiting();let days;
    try{days=(await call({action:'slots'})).days.map(d=>d.starts.map(s=>new Date(s)))}
    catch(e){m.textContent="I can't show open times right now. You can leave our team a message, or use the Contact section of the site.";work(false);contactChip();return}
    work(false);
    if(!days.length){m.textContent='There are no open times right now. You can leave our team a message, or use the Contact section of the site.';contactChip();return}
    m.textContent=lead;
    const mine=Intl.DateTimeFormat().resolvedOptions().timeZone,far=part(days[0][0],clock)!==part(days[0][0],clock,mine);
    const c=el('div','card');let page=0,day=0,pick=null;
    const er=el('p','err');er.setAttribute('role','alert');er.hidden=true;
    const none=el('button','more none','No time works? Leave a message');none.type='button';none.onclick=message;
    const ds=el('div','days'),ts=el('div','times'),more=el('button','more'),go=el('button','gold','Pick a time');more.type=go.type='button';more.hidden=days.length<=5;
    const draw=()=>{
      ds.replaceChildren(...days.slice(page,page+5).map((s,j)=>{const i=page+j,b=el('button');b.type='button';b.append(part(s[0],{weekday:'short'}),el('b','',part(s[0],{day:'numeric'})),part(s[0],{month:'short'}));b.setAttribute('aria-pressed',i===day);b.onclick=()=>{day=i;pick=null;draw();ds.children[j].focus()};return b}));
      ts.replaceChildren(...days[day].map((t,i)=>{const b=el('button','',part(t,clock));b.type='button';if(far)b.append(el('small','',part(t,clock,mine)));b.setAttribute('aria-pressed',pick===t);b.onclick=()=>{pick=t;draw();ts.children[i].focus()};return b}));
      more.textContent=page?'Earlier days':'Later days';
      go.disabled=!pick;go.textContent=pick?`Book ${part(pick,{weekday:'short',month:'short',day:'numeric'})} at ${part(pick,clock)}`:'Pick a time';
    };
    more.onclick=()=>{page=page?0:5;day=page;pick=null;draw()};
    go.onclick=async()=>{
      const t=pick;er.hidden=true;go.disabled=true;go.textContent='Booking your call';c.inert=true;
      try{const r=await call({action:'book',start:t.toISOString(),...contact});c.remove();finish(new Date(r.start),new Date(r.end),r.link,far?mine:null)}
      catch(e){
        c.inert=false;
        if(e==='taken'){c.remove();m.remove();times('Someone just took that time. Here are the ones still open.');return}
        if(e==='bad_request'){contact=null;c.remove();m.textContent="That didn't go through. Please check your details and try again.";book();return}
        er.textContent=e==='limit'?"No more bookings can be made here today. Please use the Contact section of the site.":"I couldn't confirm that booking. Please check with us through the Contact section before you try again.";
        er.hidden=false;pick=null;draw();
      }
    };
    c.append(el('h3','','Open times'),el('p','',`A 30-minute call, in Central time${far?', with yours underneath':''}.`),ds,more,ts,er,go,none);draw();log.append(c);c.scrollIntoView({block:'start'});
  };

  const finish=(t,end,link,mine)=>{
    const d=$('done');d.innerHTML='<svg viewBox="0 0 68 68" aria-hidden="true"><circle cx="34" cy="34" r="34" fill="#E8A800"/><path d="M19 35l10 10 20-22" fill="none" stroke="#0A1436" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    d.append(el('h3','','Your call is booked'),el('p','when',part(t,{weekday:'long',month:'long',day:'numeric'})),el('p','when',`${part(t,clock)} to ${part(end,clock)} Central`));
    if(mine)d.append(el('p','',`${part(t,{weekday:'short',...clock},mine)} your time`));
    const safe=/^https:\/\/meet\.google\.com\/[a-z-]+$/.test(link||'')?link:null;
    const dl=el('dl'),row=(k,v)=>{const r=el('div'),dd=el('dd');dd.append(v);r.append(el('dt','',k),dd);dl.append(r)};
    if(safe){const a=el('a','',safe.slice(8));a.href=safe;a.target='_blank';a.rel='noopener';row('Video link',a)}
    row('Name',contact.name);row('Email',contact.email);
    d.append(dl,el('p','team','Someone from our Data Ronin team will contact you.'),
      el('p','save','Save this now, because no email is sent. To change it, use the Contact section of the site.'));
    const c=el('div','chips'),cal=el('a','book','Add to my calendar'),z=x=>x.toISOString().replace(/[-:]|\.\d+/g,'');
    cal.download='data-ronin-call.ics';
    cal.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Data Ronin//Website chat//EN','BEGIN:VEVENT',`UID:${z(t)}-${Math.random().toString(36).slice(2)}@www.dataronin.ai`,`DTSTAMP:${z(new Date())}`,`DTSTART:${z(t)}`,`DTEND:${z(end)}`,'SUMMARY:Call with Data Ronin',...(safe?[`LOCATION:${safe}`]:[]),'END:VEVENT','END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}));
    const b=el('button','','Ask another question');b.type='button';b.onclick=()=>{d.hidden=true;log.hidden=$('foot').hidden=false;down();$('q').focus()};
    c.append(cal,b);d.append(c);
    log.hidden=$('foot').hidden=true;d.hidden=false;d.scrollTop=0;d.focus({preventScroll:true});
  };

  const toggle=o=>{$('chat').hidden=!o;$('open').hidden=o;this.toggleAttribute('open',o);if(o){if(matchMedia('(min-width:601px)').matches&&!$('foot').hidden)$('q').focus()}else $('open').focus()};
  $('open').onclick=()=>toggle(true);$('close').onclick=()=>toggle(false);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('chat').hidden)toggle(false)});
  $('ask').onsubmit=e=>{e.preventDefault();const q=$('q').value.trim();if(q&&!busy){$('q').value='';ask(q)}};
  say('bot',"Hi, I'm Data Ronin's AI assistant. Ask me what we do, book a call, or leave our team a message.");
  chips([['What do you do?',()=>ask('What do you do?')],['Is my data safe?',()=>ask('Is my data safe?')],['What does it cost?',()=>ask('What does it cost?')],['Leave a message',message],['Book a call',book,'book']]);
}});
document.body.append(document.createElement('dr-chat'));
})();
