/* PROJECT 100M — LIVE WORKOUT ENGINE
Original implementation. Offline-capable session draft persists in profile state and supports cloud sync.
No GPS-based sprint timing or automatic Apple Health completion. */
(function(){
"use strict";
const A=window.P100;if(!A)return;
const clean=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const iso=()=>new Date().toISOString(), now=()=>Date.now(), toMin=ms=>Math.max(0,Math.round(ms/60000));
function get(){const p=A.profile();const l=p&&p.activeLive;if(!l)return null;return l;}
function session(){const l=get(),plan=A.activePlan();return l&&plan&&plan.id===l.planId?A.sessionByKey(l.key):null;}
function stepsFor(s){
 const rows=[{id:"warmup",kind:"warmup",title:"Warm-up · เตรียมร่างกาย",detail:"ค่อย ๆ เพิ่มอุณหภูมิร่างกายและฝึกท่าวิ่งตามแผน",total:1,done:0,restSeconds:0}];
 const ex=s.exercises||{};
 if(ex.sprint)rows.push({id:"sprint",kind:"sprint",title:"Sprint "+ex.sprint.meters+"m",detail:ex.sprint.reps+" เที่ยว · "+ex.sprint.effort+" · พักระหว่างเที่ยวจนฟื้นตัว",total:ex.sprint.reps,done:0,restSeconds:ex.sprint.meters>=50?240:150,meters:ex.sprint.meters});
 if(ex.duration)rows.push({id:"cardio",kind:"cardio",title:s.kind==="walk"?"เดินแบบสบาย":"Easy Run / Run–Walk",detail:"เป้าหมาย "+ex.duration+" นาที · พูดคุยเป็นประโยคได้",total:1,done:0,restSeconds:0});
 if(Array.isArray(ex.strength))for(let i=0;i<ex.strength.length;i++){const a=ex.strength[i];rows.push({id:"strength-"+i,kind:"strength",title:a.name,detail:a.sets+" เซต × "+a.reps,sets:a.sets,reps:a.reps,total:a.sets,done:0,restSeconds:90})}
 rows.push({id:"cooldown",kind:"cooldown",title:"Cooldown · ผ่อนลง",detail:"เดินเบา ๆ ลดความหนัก และเช็กอาการก่อนจบ",total:1,done:0,restSeconds:0});
 return rows;
}
function startedMs(l,at=now()){return Math.max(0,(l.elapsedMs||0)+(l.runningSince?at-Date.parse(l.runningSince):0));}
function runTimer(l,at=now()){return !l||!l.runningSince?0:Math.max(0,at-Date.parse(l.runningSince))}
function start(key){
 const p=A.profile(),plan=A.activePlan(),s=A.sessionByKey(key||A.planOverview(plan)?.next?.key);
 if(!plan||!s)throw Error("กรุณาเลือก Workout ที่ต้องการเริ่ม");
 if(p.activeLive){
  if(p.activeLive.planId===plan.id&&p.activeLive.key===s.key)return p.activeLive;
  throw Error("มี Workout ที่กำลังฝึกค้างอยู่ ให้กลับไปจบหรือยกเลิกก่อนเริ่มรายการใหม่");
 }
 const previous=p.activeLive;
 p.activeLive={version:1,planId:plan.id,key:s.key,title:s.title,startedAt:iso(),runningSince:iso(),elapsedMs:0,index:0,steps:stepsFor(s),restUntil:null,createdBy:"live-workout",updatedAt:iso()};
 if(A.store())return p.activeLive;
 if(previous===undefined)delete p.activeLive;
 else p.activeLive=previous;
 return null;
}
// Keep the session reference used by the feedback draft. Edits replace
// nested arrays (timings and checkedDrills), never mutate them in place.
function edit(l,change){
 const before={...l,steps:l.steps.map(step=>({...step}))};
 change();
 l.updatedAt=iso();
 if(A.store())return l;
 for(const key of Object.keys(l))if(!Object.hasOwn(before,key))delete l[key];
 Object.assign(l,before);
 return null;
}
function activeStep(){const l=get();return l?.steps?.[l.index]||null;}
// Preserve version 1 running deadlines. Keep only paused remaining time across reloads.
const clock=window.P100restclock;
function clearRest(l){l.restUntil=null;delete l.pausedRestMs}
function restState(l){
 if(Number.isSafeInteger(l.pausedRestMs)&&l.pausedRestMs>=0&&l.pausedRestMs<=3600000)
   return {v:1,status:"paused",remainingMs:l.pausedRestMs};
 return {v:1,status:"running",endAtMs:Number.isSafeInteger(l.restUntil)&&l.restUntil>0?l.restUntil:0};
}
function storeRest(l,state){
 clearRest(l);
 if(state.status==="paused")l.pausedRestMs=state.remainingMs;
 else l.restUntil=state.endAtMs;
}
function beginRest(l,seconds){
 const t=now(),c=clock.start(seconds,t);
 storeRest(l,l.runningSince?c:clock.pause(c,t));
}
function extendRest(){
 const l=get();if(!l)return;
 const t=now(),c=restState(l);
 if(clock.remaining(c,t)>3570)throw Error("เพิ่มเวลาพักได้สูงสุด 60 นาที");
 const extended=clock.extend(c,30,t);
 return edit(l,()=>storeRest(l,l.runningSince?extended:clock.pause(extended,t)));
}
function warmupPanel(step){
 const picked=Array.isArray(step.checkedDrills)?step.checkedDrills:[];
 const cards=window.P100warmupcards.cards;
 const count=cards.filter(c=>!c.needsCoachClarification&&picked.includes(c.name)).length;
 return `<details class="drill-guide"><summary>คลังวอร์มอัป · ฉบับร่าง <span id="drill-total" aria-live="polite">เลือกแล้ว ${count}</span></summary>
 <p>เลือกเฉพาะท่าที่ทำแล้วตามแผน ไม่ต้องทำครบทุกท่า รอผู้ฝึกสอนตรวจเนื้อหา</p>
 ${cards.map((c,i)=>`<details class="drill"><summary>${clean(c.name)} <small>${c.needsCoachClarification?'รอยืนยัน':c.difficulty==='advanced'?'ขั้นสูง':'พื้นฐาน'}</small></summary>
 <p>${clean(c.description)}</p>${c.needsCoachClarification?'':`<p>${clean(c.purpose)} · ${clean(c.muscles.join(', '))}</p>
 <p><b>จุดสำคัญ</b> ${clean(c.techniqueCues.join(' · '))}</p><p><b>ระวัง</b> ${clean(c.commonMistakes.join(' · '))} · ${clean(c.safety)}</p>
 <label><input type="checkbox" data-drill="${i}" ${picked.includes(c.name)?'checked':''}> ทำ ${clean(c.name)} แล้ว</label>`}</details>`).join('')}</details>`;
}
document.addEventListener('change',event=>{
 const input=event.target;
 if(!input.matches('.drill-guide input[data-drill]'))return;
 const step=activeStep(),cards=window.P100warmupcards.cards,card=cards[Number(input.dataset.drill)];
 if(step?.kind!=='warmup'||!card||card.needsCoachClarification)return;
 const old=Array.isArray(step.checkedDrills)?step.checkedDrills:[];
 const selected=cards.filter(c=>!c.needsCoachClarification&&(c===card?input.checked:old.includes(c.name))).map(c=>c.name);
 const open=[...document.querySelectorAll('.drill')].map(el=>el.open);
 const fields=['liveRpe','liveNotes'].map(id=>[id,document.getElementById(id)?.value]);
 if(!edit(get(),()=>{step.checkedDrills=selected})){
   input.checked=old.includes(card.name);
   return;
 }
 const panel=document.querySelector('.drill-guide');
 if(!panel)return;
 panel.open=true;
 panel.querySelectorAll('.drill').forEach((el,i)=>{el.open=open[i]});
 for(const [id,value] of fields)if(value!==undefined&&document.getElementById(id))document.getElementById(id).value=value;
 panel.querySelector('[data-drill="'+input.dataset.drill+'"]')?.focus({preventScroll:true});
});
function mark(timing){
 const l=get(),s=activeStep();if(!l||!s)throw Error("ยังไม่ได้เริ่ม Workout");
 if(s.done>=s.total)return l;
 return edit(l,()=>{
   if(timing&&s.kind==="sprint"){
     s.timings=window.P100repbook.record(s.timings||[],{rep:s.done+1,meters:s.meters,seconds:timing.seconds,method:timing.method});
   }
   s.done++;if(s.restSeconds>0&&s.done<s.total)beginRest(l,s.restSeconds);
   else clearRest(l);
 });
}
function undo(){
 const l=get(),s=activeStep();if(!l||!s)return;
 return edit(l,()=>{
   if(s.done>0){
     s.done--;
     if(Array.isArray(s.timings))s.timings=s.timings.filter(x=>x.rep<=s.done);
   }
   clearRest(l);
 });
}
function goTo(index){
 const l=get();
 if(!l||!Number.isInteger(index)||index<0||index>=l.steps.length)return;
 return edit(l,()=>{l.index=index;clearRest(l)});
}
function next(){const l=get();if(l)return goTo(Math.min(l.index+1,l.steps.length-1))}
function previous(){const l=get();if(l)return goTo(Math.max(0,l.index-1))}
function togglePause(){
 const l=get();if(!l)return;
 return edit(l,()=>{
   if(l.restUntil||l.pausedRestMs!=null)storeRest(l,l.runningSince?clock.pause(restState(l),now()):clock.resume(restState(l),now()));
   if(l.runningSince){l.elapsedMs=startedMs(l);l.runningSince=null;l.pauseStartedAt=iso()}
   else{l.runningSince=iso();l.pauseStartedAt=null}
 });
}
function skipRest(){return setRest(0)}
function setRest(seconds){
 const l=get();if(!l)return;
 return edit(l,()=>seconds?beginRest(l,Math.max(5,Math.min(seconds,600))):clearRest(l));
}
function cancel(){
 const p=A.profile(),l=get();
 if(!l)return false;
 p.activeLive=null;
 if(!A.store()){p.activeLive=l;return false}
 return true;
}
function progressText(l){
 const finished=l.steps.filter(step=>step.done>=step.total).length;
 const parts=['ทำครบ '+finished+'/'+l.steps.length+' ขั้นตอน'];
 const sprint=l.steps.find(step=>step.kind==='sprint');
 if(sprint){
   parts.push('วิ่ง '+sprint.done+'/'+sprint.total+' เที่ยว');
   const timed=repList(sprint.timings)?sprint.timings.length:0;
   parts.push('จับเวลา '+timed+' เที่ยว');
 }
 const strength=l.steps.filter(step=>step.kind==='strength');
 if(strength.length){
   const sum=key=>strength.reduce((n,step)=>n+Number(step[key]),0);
   parts.push('เวท '+sum('done')+'/'+sum('total')+' เซต');
 }
 return parts.join(' · ');
}
function finish(rpe=null,notes=""){
 const l=get(),s=session();if(!l||!s)throw Error("ไม่พบ Workout ที่กำลังบันทึก");
 const all=l.steps.every(x=>x.done>=x.total);
 const dur=Math.max(1,toMin(startedMs(l)));
 const progress=progressText(l);
 const sprint=l.steps.find(x=>x.kind==="sprint");
 const sets=l.steps.filter(x=>x.kind==="strength").map(x=>x.title+": "+x.done+"/"+x.total+" เซต").join("; ");
 const status=all?"completed":"partial";
 A.profile().activeLive=null;
 try{
   A.recordSession(l.key,{status,mode:"live",date:A.day(),duration:dur,rpe:rpe===""?null:rpe,repsDone:sprint?.done??null,repTimes:sprint?.timings,sets,notes:"Live Workout · "+l.steps.map(x=>x.title+" "+x.done+"/"+x.total).join(" | ")+(notes?" · "+String(notes).slice(0,400):"")});
 }catch(err){A.profile().activeLive=l;throw err}
 return {status,complete:all,duration:dur,progress};
}
function fmt(ms){const sec=Math.max(0,Math.floor(ms/1000)),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")}
function ticks(){const l=get();if(!l)return;const el=document.getElementById("liveElapsed"),rest=document.getElementById("liveRestTime");if(el)el.textContent=fmt(startedMs(l));if(rest){rest.textContent=fmt(clock.remaining(restState(l),now())*1000);if(l.restUntil&&now()>=l.restUntil)rest.classList.add("finished");else rest.classList.remove("finished")}}
// Draft inputs belong only to this in-memory live object. They must never
// enter stored or synced profile state until finish is explicitly confirmed.
const pendingFeedback=new WeakMap();
document.addEventListener("input",event=>{
 const id=event.target.id;
 if(id!=="liveNotes"&&id!=="liveRpe")return;
 const live=get();
 if(!live||!event.target.closest(".live-shell"))return;
 const fields=pendingFeedback.get(live)||{};
 fields[id]=event.target.value;
 pendingFeedback.set(live,fields);
});
function render(){
 const l=get();if(!l)return '<div class="page-head"><h1>เริ่ม Live Workout</h1><p>เลือกแผนและ Session ที่อยากฝึกก่อน</p></div><button data-page="plans" class="btn primary">เลือกแผน</button>';
 const s=session(),step=activeStep();
 if(!s)return '<div class="panel warning"><h2>Session นี้ไม่ได้อยู่ในแผนปัจจุบัน</h2><p>กลับไปเลือกแผนที่กำลังฝึกก่อน หรือยกเลิก Workout นี้</p><button class="btn danger" data-live="cancel">ยกเลิก Workout</button></div>';
 const total=l.steps.reduce((t,x)=>t+x.total,0),done=l.steps.reduce((t,x)=>t+x.done,0),full=l.steps.every(x=>x.done>=x.total);
 const feedback=pendingFeedback.get(l)||{};
 return '<div class="live-shell">'+
 '<div class="live-topline"><span class="eyebrow">LIVE WORKOUT · YOUR PACE</span><button type="button" class="btn subtle" data-page="home">กลับหน้าแรก</button></div>'+
 '<div class="live-head"><div><h1>'+clean(s.title)+'</h1><p>Block '+s.block+' · Session '+s.slot+' · บันทึกทีละเที่ยว ทีละเซต</p></div><div class="live-clock"><small>เวลาซ้อม</small><strong id="liveElapsed">'+fmt(startedMs(l))+'</strong></div></div>'+
 '<div class="live-progressbar"><div style="width:'+Math.round(done/Math.max(total,1)*100)+'%"></div></div>'+
 '<div class="live-progress-caption"><span>สำเร็จ '+done+' จาก '+total+' ขั้นย่อย</span><span>ขั้นตอน '+(l.index+1)+' / '+l.steps.length+'</span></div>'+
 '<div class="live-stage"><div class="stage-eyebrow">'+clean(step.kind==="sprint"?"วิ่งเร็ว":step.kind==="strength"?"เวทขา":step.kind==="cardio"?"แอโรบิก":"เตรียมและฟื้นฟู")+'</div>'+
 '<h2>'+clean(step.title)+'</h2><p>'+clean(step.detail)+'</p>'+
 (step.kind==='warmup'?warmupPanel(step):'')+
 '<div class="live-unit-count"><strong>'+step.done+'</strong><span>/ '+step.total+' '+(step.kind==="sprint"?"เที่ยว":step.kind==="strength"?"เซต":"ขั้นตอน")+'</span></div>'+
 '<div class="live-action-row"><button type="button" class="btn subtle" data-live="undo" '+(step.done===0?"disabled":"")+' aria-label="ย้อนกลับหนึ่งเที่ยว">− 1</button>'+
 '<button type="button" class="btn primary" data-live="mark" '+(step.done>=step.total?"disabled":"")+'>'+(step.done>=step.total?"ทำครบแล้ว ✓":step.kind==="sprint"?"เสร็จอีก 1 เที่ยว ✓":step.kind==="strength"?"เสร็จอีก 1 เซต ✓":"ทำขั้นตอนนี้แล้ว ✓")+'</button></div>'+
 (step.kind==="sprint"?'<div class="rep-input">'+(step.done<step.total?'<label>เวลาเที่ยวถัดไป (วินาที ถ้ามี)<input id="repSeconds" type="number" inputmode="decimal" min="0.01" max="600" step="0.01"></label><label>วิธีจับเวลา<select id="repMethod"><option value="">เลือกเมื่อบันทึกเวลา</option><option value="manual">จับด้วยมือ</option><option value="gps">GPS โดยประมาณ</option><option value="electronic">ระบบอิเล็กทรอนิกส์</option></select></label>':'')+'</div>'+repFeedback(step)+repList(step.timings):'')+
 (step.restSeconds>0?'<div class="live-rest"><div><small>REST TIMER</small><strong id="liveRestTime">'+fmt(clock.remaining(restState(l),now())*1000)+'</strong></div><button type="button" class="btn secondary" data-live="rest" data-seconds="'+step.restSeconds+'">เริ่มพัก '+Math.round(step.restSeconds/60*10)/10+' นาที</button>'+'<button type="button" class="btn secondary" data-live="extendrest">+30 วินาที</button>'+(l.restUntil||l.pausedRestMs!=null?'<button type="button" class="btn subtle" data-live="skiprest">ข้ามพัก</button>':"")+'</div>':"")+
 '</div>'+
 '<div class="live-pagination"><button type="button" class="btn subtle" data-live="previous" '+(l.index===0?"disabled":"")+'>&larr; ก่อนหน้า</button><button type="button" class="btn secondary" data-live="next" '+(l.index===l.steps.length-1?"disabled":"")+' >ขั้นตอนถัดไป &rarr;</button></div>'+
 '<div class="live-steps"><h3>รายการที่ต้องฝึก</h3>'+l.steps.map((x,i)=>'<button type="button" class="live-step-row '+(i===l.index?"selected":"")+'" data-live="goto" data-index="'+i+'"><span class="live-step-num">'+(x.done===x.total?"✓":i+1)+'</span><span><b>'+clean(x.title)+'</b><small>'+x.done+'/'+x.total+' · '+clean(x.detail)+'</small></span><span class="live-step-chevron">›</span></button>').join("")+'</div>'+
 '<div class="live-bottom panel"><div><b>สรุปก่อนจบการฝึก</b><p class="live-progress-summary">'+clean(progressText(l))+'</p><p>'+(full?"ทำครบทุกขั้นตอนแล้ว บันทึกเสร็จตามแผนได้เลย":"การบันทึกบางส่วนจะปิดการฝึกครั้งนี้ โดยยังไม่เลื่อนไป Session ถัดไป")+'</p></div>'+
 '<label>บันทึกก่อนจบการฝึก<textarea aria-describedby="live-draft-hint" id="liveNotes" maxlength="400" rows="2" placeholder="บันทึกเมื่อจบการฝึก">'+clean(feedback.liveNotes)+'</textarea></label><label>ความเหนื่อย (RPE 1–10) <input id="liveRpe" aria-describedby="live-draft-hint" value="'+clean(feedback.liveRpe)+'" type="number" min="1" max="10" inputmode="numeric" placeholder="ไม่บังคับ"></label>'+
 '<small id="live-draft-hint">บันทึกข้อความและ RPE เมื่อกดจบการฝึกเท่านั้น สลับหน้าในแอปได้ แต่ถ้ารีโหลดหรือปิดแท็บ ข้อความและคะแนนจะหาย</small>'+
 '<button type="button" class="btn primary" data-live="finish">'+(full?"บันทึกว่าเสร็จแล้ว ✓":"บันทึกที่ทำไป (Partial)")+'</button>'+
 '<div class="live-secondary-actions"><button class="btn subtle" type="button" data-live="pause">'+(l.runningSince?"หยุดนาฬิกาชั่วคราว":"เดินนาฬิกาต่อ")+'</button><button class="btn danger" type="button" data-live="cancel">ยกเลิก Live Workout</button></div></div>'+
 '<p class="help">หากปิดเว็บหรือกลับหน้าแรก งานที่กดเช็กไว้จะยังอยู่ในโปรไฟล์ สามารถกลับมาฝึกต่อได้ เวลาจับจากนาฬิกาในเครื่อง ไม่ใช่การจับเวลา Sprint อัตโนมัติ</p></div>';
}
 const methods={manual:'จับด้วยมือ',gps:'GPS โดยประมาณ',electronic:'ระบบอิเล็กทรอนิกส์'};
// Compare only with the most recent earlier attempt using the same
// distance and timing method. Do not treat an untimed rep as a zero.
function repFeedback(step){
 const {done,meters,timings=[]}=step;
 if(!Number.isInteger(done)||done<1||done>100)return '';
 const items=window.P100repbook.validated(timings);
 if(!Array.isArray(timings)||items.length!==timings.length||
    items.some(x=>x.rep>done||x.meters!==meters))return '';
 const last=items.find(x=>x.rep===done);
 const previous=last&&items.filter(x=>x.rep<done&&x.method===last.method).at(-1);
 let comparison='ไม่ได้จับเวลาเที่ยวนี้';
 if(last){
   comparison='ยังไม่มีเวลาเดิมที่จับด้วยวิธีเดียวกัน';
   if(previous){
     const delta=Math.round(last.seconds*100)-Math.round(previous.seconds*100);
     const change=delta===0?'เท่ากับ':(delta<0?'เร็วขึ้น ':'ช้าลง ')+(Math.abs(delta)/100).toFixed(2)+' วินาที เทียบกับ';
     comparison=change+' เที่ยว '+previous.rep;
   }
 }
 return `<section class="rep-feedback" role="status">
 <div>เที่ยว ${done} · จับเวลาแล้ว ${items.length}/${done} เที่ยว</div>
 ${last?`<strong>${last.seconds.toFixed(2)} s</strong> · ${last.meters} m · ${methods[last.method]}`:''}
 <div>${comparison}</div></section>`;
}
function repList(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>100)return '';

 try{
  const items=window.P100repbook.validated(rows);
  if(items.length!==rows.length)return '';
  return '<ul class="rep-list">'+items.map(x=>'<li>เที่ยว '+x.rep+' · '+x.meters+' m · <strong>'+x.seconds.toFixed(2)+' s</strong> · '+methods[x.method]+'</li>').join('')+'</ul>';
 }catch{return ''}
}
const API={repList,get,session,stepsFor,start,mark,undo,goTo,next,previous,togglePause,skipRest,setRest,extendRest,cancel,finish,fmt,ticks,render};
window.P100Live=API;
if(typeof document!=="undefined"&&typeof setInterval==="function")setInterval(ticks,1000);
})();
