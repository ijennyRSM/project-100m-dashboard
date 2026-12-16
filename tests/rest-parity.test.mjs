import test from 'node:test';
import assert from 'node:assert/strict';
import clock from '../restclock.js';

test('LiveWorkoutTests parity: pause, restore, extend, resume',()=>{
  const rest=clock.start(150,0);
  const saved=JSON.parse(JSON.stringify(clock.pause(rest,10000)));
  assert.equal(clock.remaining(saved,5000000),140);
  const active=clock.resume(clock.extend(saved,30,5000000),5000000);
  assert.equal(clock.remaining(active,5005000),165);
});

test('paused extension cap and elapsed deadline',()=>{
  let frozen=clock.pause(clock.start(600,0),0);
  for(let i=0;i<100;i++) frozen=clock.extend(frozen,30,0);
  assert.throws(()=>clock.extend(frozen,30,0),RangeError);
  assert.equal(clock.remaining(frozen,20000),3600);
  const deadline=clock.start(30,4000000);
  assert.equal(clock.remaining(deadline,0),3600);
  const expired=clock.pause(deadline,4031000);
  assert.equal(clock.remaining(expired,4050000),0);
  assert.equal(clock.remaining(clock.extend(expired,30,4050000),4051000),30);
});
