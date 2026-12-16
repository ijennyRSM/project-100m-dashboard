import test from 'node:test';
import assert from 'node:assert/strict';
import sleep from '../sleeptrend.js';

test('seven calendar dates include leap day and exclude stale and future entries',()=>{
  const rows=[
    {date:'2024-02-29',sleep:8},{date:'2024-03-01',sleep:6},
    {date:'2024-02-23',sleep:5},{date:'2024-03-02',sleep:11},
    {date:'2024-02-16',sleep:9},{date:'2024-02-30',sleep:10}
  ];
  const x=sleep.calendar(rows,'2024-03-01');
  assert.deepEqual(x.recent,{days:2,average:7});
  assert.deepEqual(x.prior,{days:1,average:5});
  assert.equal(x.current[0].date,'2024-02-24');
  assert.equal(x.current[5].date,'2024-02-29');
  assert.deepEqual(sleep.calendar(rows.toReversed(),'2024-03-01'),x);
});
test('conflicting nights stay unknown, duplicate values count once',()=>{
  const rows=[8,7,8].map(sleep=>({date:'2025-01-01',sleep}));
  rows.push(...[5,5].map(sleep=>({date:'2024-12-31',sleep})));
  const x=sleep.calendar(rows,'2025-01-01');
  assert.deepEqual(x.recent,{days:1,average:5});
  assert.equal(x.current[6].conflict,true);
  assert.equal(x.current[6].hours,null);
  assert.equal(x.current[0].date,'2024-12-26');
});
test('empty and malformed values never become zero',()=>{
  const rows=[null,undefined,0,-1,25,Infinity,'7',true,{}].map(sleep=>({date:'2026-12-17',sleep}));
  assert.deepEqual(sleep.calendar([null,...rows],'2026-12-17').recent,{days:0,average:null});
  assert.throws(()=>sleep.calendar([],'2025-02-29'),RangeError);
});
