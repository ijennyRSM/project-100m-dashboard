import test from 'node:test';
import assert from 'node:assert/strict';
import {modules,warmups,draft,appendVersion,preview} from '../training-draft.mjs';
const input={id:'demo',version:1,module:'mechanics',steps:[{distanceMeters:1,repetitions:2,perRepSeconds:[1,2]}],
  warmupNames:['General warm-up','Forward Pogo Hops'],privateNote:'ignore'};
const p=draft(input);
const clean=Object.fromEntries(['pain','fatigue','soreness','poorSleep','shortRecovery','highRpe','slowerReps','incomplete','performanceDecline','rhrChange','hrvChange'].map(k=>[k,false]));
test('all categories are drafts, private fields excluded',()=>{
  assert.equal(new Set(modules).size,13);
  assert.equal(new Set(warmups.map(x=>x.name)).size,14);
  for(const module of modules)assert.equal(draft({...input,module}).status,'draft');
  assert.ok(!JSON.stringify(p).includes('ignore'));
});
test('history survives input mutation and rejects overwrite',()=>{
  const x=structuredClone(input),h=appendVersion([],x);
  x.steps[0].perRepSeconds[0]=99;
  assert.deepEqual(h[0],p);
  assert.throws(()=>h[0].steps[0].perRepSeconds.push(3));
  assert.throws(()=>appendVersion(h,x));
  assert.equal(appendVersion(h,{...x,version:2}).length,2);
});
test('malformed dose and timing rejected',()=>{
  for(const step of [{},{durationSeconds:0},{distanceMeters:NaN},{repetitions:2,perRepSeconds:[1]},
    {repetitions:1,sets:-1},{durationSeconds:10,targetRpe:11},{durationSeconds:2,restSeconds:-1}])
    assert.throws(()=>draft({...input,steps:[step]}));
});
test('unknowns and heart metrics alone never authorize exercise',()=>{
  for(const signals of [{},{rhrChange:false,hrvChange:false},{...clean,pain:null}]){
    const row=preview(p,{},signals);
    assert.equal(row.action,'review');assert.ok(row.missing.includes('pain'));assert.equal(row.canStart,false);
  }
});
test('beginner safeguards and pain take precedence',()=>{
  assert.deepEqual(preview(p,{},clean).warmupCandidates,['General warm-up']);
  for(const module of ['maximum-velocity','plyometrics']){
    const plan=draft({...input,module});
    assert.equal(preview(plan,{},clean).action,'review');
    assert.equal(preview(plan,{},{pain:true}).action,'rest');
  }
});
test('draft reasons and adaptation choices are deterministic',()=>{
  for(const [flags,action] of [[{},'as-planned'],[{fatigue:true},'reduce-volume'],
    [{slowerReps:true},'reduce-intensity'],[{shortRecovery:true},'extend-recovery'],
    [{soreness:true,fatigue:true},'reschedule'],[{pain:true},'rest']]){
    const result=preview(p,{sprintExperience:'experienced'},{...clean,...flags});
    assert.equal(result.action,action);assert.equal(result.canStart,false);
    assert.deepEqual([...result.reasons].sort(),Object.keys(flags).sort());
  }
});
test('untrusted drafts, incomplete flags and malformed history fail closed',()=>{
  for(const step of [{durationSeconds:Infinity},{distanceMeters:1e308},{repetitions:3,sets:1.1},
    {durationSeconds:1,perRepSeconds:[1]},{repetitions:1000,sets:1000}])
    assert.throws(()=>preview({...p,steps:[step]}));
  assert.throws(()=>draft({...input,warmupNames:['A-Skip','A-Skip']}));
  assert.throws(()=>appendVersion([p,p],{...input,version:2}));
  assert.throws(()=>appendVersion(null,input));
  assert.equal(preview(p,null,null).action,'review');
  assert.equal(preview(p,{}, {...clean,pain:'yes'}).action,'review');
  assert.equal(preview({...p,steps:[{durationSeconds:1,targetRpe:9.5}]},{},clean).action,'review');
});

test('unresolved warm-up terms stay in history but outside all candidate lists',()=>{
  const warmupNames=['General warm-up','Quick Times','Prime Times'];
  const [entry]=appendVersion([],{...input,warmupNames});
  assert.deepEqual(entry.warmupNames,warmupNames);
  for(const profile of [{},{sprintExperience:'experienced'}]){
    const result=preview(entry,profile,clean);
    assert.deepEqual(result.warmupCandidates,['General warm-up']);
    assert.deepEqual(result.needsClarification,['Quick Times','Prime Times']);
    assert.equal(result.canStart,false);
    assert.ok(Object.isFrozen(result.needsClarification));
  }
  assert.equal(preview(entry,{},{pain:true}).action,'rest');
});
test('reject sparse warmups and inherited assessment fields',()=>{
  assert.throws(()=>draft({...input,warmupNames:Array(1)}));
  const inherited=Object.create(clean);
  assert.equal(preview(p,{},inherited).action,'review');
  assert.deepEqual(preview(p,Object.create({sprintExperience:'experienced'}),clean).warmupCandidates,['General warm-up']);
});

test('draft clarification flags agree with the visible exercise glossary',async()=>{
  const {default:{cards}}=await import('../warmupcards.js');
  const pending=items=>items.filter(x=>x.needsCoachClarification).map(x=>x.name).sort();
  assert.deepEqual(pending(warmups),pending(cards));
});
