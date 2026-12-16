// Isolated authoring model. Never imported by the live workout UI.
export const modules = Object.freeze([
  'sprint-foundation','acceleration','maximum-velocity','speed-endurance',
  'mechanics','dynamic-warm-up','plyometrics','strength-power','core',
  'easy-running','5k-foundation','10k-foundation','recovery-mobility'
]);
const names = [
  'General warm-up','Forward Lunge','Lateral Lunge','Forward Pogo Hops',
  'Lateral Pogo Hops','Diagonal Pogo Hops','High Knees','Butt Kicks','A-Skip',
  'Quick Times','Prime Times','Power Skips for Height','Power Skips for Distance',
  'Progressive acceleration runs'
];
const unresolved = new Set(["Quick Times","Prime Times"]);
export const warmups = Object.freeze(names.map(name=>Object.freeze({
  name,needsCoachClarification:unresolved.has(name),description:null,repetitions:null,durationSeconds:null,distanceMeters:null,
  techniqueCues:Object.freeze([]),difficulty:null,commonMistakes:Object.freeze([]),
  purpose:null,mediaRef:null,status:'draft'
})));
function check(ok,key){if(!ok)throw new TypeError(key)}
function freeze(x){
  if(x && typeof x==='object'){
    for(const item of Object.values(x))freeze(item);
    Object.freeze(x);
  }
  return x;
}
// Serialization bounds only. Never interpret them as safe training limits.
const positive=x=>Number.isFinite(x) && x>0 && x<=1e6;
const count=x=>Number.isSafeInteger(x) && x>0 && x<=10000;
export function draft({id,version,module,steps,warmupNames=[]}){
  check(typeof id==='string' && /^[a-z0-9-]+$/.test(id),'id');
  check(count(version),'version');
  check(modules.includes(module),'module');
  check(Array.isArray(warmupNames) && warmupNames.length<=names.length && new Set(warmupNames).size===warmupNames.length && Array.from(warmupNames).every(x=>names.includes(x)),'warmups');
  check(Array.isArray(steps) && steps.length>0 && steps.length<=1000 && !Array.from(steps).includes(undefined),'steps');
  const items=steps.map(({durationSeconds,distanceMeters,repetitions,sets=1,restSeconds=0,
    targetEffort,targetRpe,perRepSeconds})=>{
    check([durationSeconds,distanceMeters,repetitions].some(x=>x!=null),'empty step');
    if(durationSeconds!=null)check(positive(durationSeconds),'duration');
    if(distanceMeters!=null)check(positive(distanceMeters),'distance');
    if(repetitions!=null)check(count(repetitions),'reps');
    check(count(sets) && Number.isFinite(restSeconds) && restSeconds>=0 && restSeconds<=1e6 && sets*(repetitions??1)<=10000,'sets/rest');
    if(targetEffort!=null)check(['easy','moderate','hard','maximum'].includes(targetEffort),'effort');
    if(targetRpe!=null)check(Number.isFinite(targetRpe) && targetRpe>=0 && targetRpe<=10,'RPE');
    if(perRepSeconds!=null)check(count(repetitions)&&Array.isArray(perRepSeconds)
      && perRepSeconds.length===sets*repetitions && Array.from(perRepSeconds).every(positive),'timing');
    return {durationSeconds,distanceMeters,repetitions,sets,restSeconds,targetEffort,targetRpe,
      perRepSeconds:perRepSeconds?.slice()};
  });
  return freeze({id,version,module,status:'draft',steps:items,warmupNames:[...warmupNames]});
}
export function appendVersion(history,input){
  check(Array.isArray(history),'history');
  const seen=new Map();
  history=Array.from(history,p=>{
    check(p?.status==='draft','draft history only');
    const copy=draft(p);
    check(copy.version>(seen.get(copy.id)??0),'history order');
    seen.set(copy.id,copy.version);
    return copy;
  });
  const next=draft(input);
  check(!history.some(p=>p.id===next.id && p.version>=next.version),'version regression');
  return Object.freeze([...history,next]);
}
// Flags come from a separate reviewed assessment. No medical thresholds or inference.
const flags=['pain','fatigue','soreness','poorSleep','shortRecovery','highRpe',
  'slowerReps','incomplete','performanceDecline','rhrChange','hrvChange'];
export function preview(plan,profile={},signals={}){
  check(plan?.status==='draft','draft only');
  plan=draft(plan);
  profile??={};
  signals??={};
  const reasons=flags.filter(k=>Object.hasOwn(signals,k)&&signals[k]===true);
  const missing=flags.filter(k=>!Object.hasOwn(signals,k)||typeof signals[k]!=='boolean');
  const novice=!Object.hasOwn(profile,"sprintExperience")||profile.sprintExperience!=='experienced';
  const restricted=novice && (['maximum-velocity','plyometrics','acceleration','speed-endurance','strength-power'].includes(plan.module)
    ||plan.steps.some(s=>['maximum','hard'].includes(s.targetEffort)||s.targetRpe!=null));
  let action='as-planned';
  if(reasons.includes('pain'))action='rest';
  else if(restricted || missing.length)action='review';
  else if(signals.fatigue && signals.soreness)action='reschedule';
  else if(signals.shortRecovery || signals.soreness)action='extend-recovery';
  else if(signals.slowerReps || signals.performanceDecline || signals.highRpe)action='reduce-intensity';
  else if(signals.fatigue || signals.incomplete || signals.poorSleep)action='reduce-volume';
  else if(signals.rhrChange || signals.hrvChange)action='review';
  const needsClarification=plan.warmupNames.filter(n=>unresolved.has(n));
  const list=action==='as-planned'?plan.warmupNames.filter(n=>
    !unresolved.has(n) && (!novice||n==='General warm-up')):[];
  return freeze({action,reasons,missing,restricted,needsClarification,warmupCandidates:list,canStart:false,status:'draft'});
}
