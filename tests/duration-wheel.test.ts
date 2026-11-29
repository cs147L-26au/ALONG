import test, { type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { WheelScrollController, wheelIndex, WHEEL_ROW_HEIGHT, WHEEL_PADDING, WHEEL_VIEWPORT_HEIGHT } from '../src/domain/durationWheel.ts';
const values=Array.from({length:61},(_,i)=>i);
function setup(t: TestContext) {
  t.mock.timers.enable({apis:['setTimeout']});
  const commits:number[]=[]; const busy:boolean[]=[]; const alignment:{offset:number;animated:boolean}[]=[];
  const wheel=new WheelScrollController(values,{commit:v=>commits.push(v),busy:v=>busy.push(v),align:(offset,animated)=>alignment.push({offset,animated})});
  return {wheel,commits,busy,alignment};
}
test('inertia may cross many rows without publishing React values or issuing scrollTo',t=>{
  const {wheel,commits,alignment,busy}=setup(t);
  wheel.begin();wheel.move(77);wheel.release(77);wheel.momentumBegin();
  for(let offset=80;offset<=440;offset+=8){wheel.move(offset);t.mock.timers.tick(16);}
  assert.deepEqual(commits,[]);assert.deepEqual(alignment,[]);assert.deepEqual(busy,[true]);
  wheel.momentumEnd(440);
  assert.deepEqual(commits,[10]);assert.deepEqual(busy,[true,false]);
  t.mock.timers.tick(500);assert.deepEqual(commits,[10]);
});
test('a drag without momentum callbacks commits after rest rather than staying busy forever',t=>{
  const {wheel,commits,busy}=setup(t);wheel.begin();wheel.move(220);wheel.release();
  t.mock.timers.tick(159);assert.deepEqual(commits,[]);
  t.mock.timers.tick(1);assert.deepEqual(commits,[5]);assert.deepEqual(busy,[true,false]);
});
test('fractional slow release animates to the nearest row and commits the aligned value',t=>{
  const {wheel,commits,alignment}=setup(t);wheel.begin();wheel.move(237);wheel.release();
  t.mock.timers.tick(160);assert.deepEqual(alignment,[{offset:220,animated:true}]);assert.deepEqual(commits,[]);
  wheel.move(225);t.mock.timers.tick(32);wheel.move(220);wheel.momentumEnd(220);
  assert.deepEqual(commits,[5]);assert.equal(wheel.offset,220);
});
test('touching a decelerating wheel ignores the old momentum end and cancels stale settling',t=>{
  const {wheel,commits}=setup(t);wheel.begin();wheel.move(100);wheel.release();wheel.momentumBegin();
  t.mock.timers.tick(1000);assert.deepEqual(commits,[]); // JS silence must never stop known native momentum.
  wheel.begin();wheel.momentumEnd(132);t.mock.timers.tick(500);assert.deepEqual(commits,[]);
  wheel.move(308);wheel.release();wheel.momentumEnd(308);assert.deepEqual(commits,[7]);
});
test('external reset and unmount cancel pending callbacks without publishing stale selections',t=>{
  const {wheel,commits,busy}=setup(t);wheel.begin();wheel.move(400);wheel.release();wheel.sync(88);
  t.mock.timers.tick(500);assert.deepEqual(commits,[]);assert.equal(wheel.offset,88);assert.deepEqual(busy,[true,false]);
  wheel.begin();wheel.release(440);wheel.dispose();t.mock.timers.tick(500);wheel.momentumEnd(440);assert.deepEqual(commits,[]);
  wheel.activate();wheel.begin();wheel.release(132);wheel.momentumEnd(132);assert.deepEqual(commits,[3]);
});
test('missing programmatic snap events still finish once at an exact offset',t=>{
  const {wheel,commits,alignment,busy}=setup(t);wheel.begin();wheel.release(235);
  t.mock.timers.tick(160);t.mock.timers.tick(160);
  assert.deepEqual(alignment,[{offset:220,animated:true},{offset:220,animated:false}]);
  assert.deepEqual(commits,[5]);assert.deepEqual(busy,[true,false]);
});
test('first and last rows share the exact center, independently of the outer border',()=>{
  for(const count of [1,45,60,61]){
    const viewport=WHEEL_VIEWPORT_HEIGHT;
    const content=count*WHEEL_ROW_HEIGHT+2*WHEEL_PADDING;
    assert.equal(content-viewport,(count-1)*WHEEL_ROW_HEIGHT);
    for(const index of [0,count-1]) assert.equal(WHEEL_PADDING+index*WHEEL_ROW_HEIGHT+WHEEL_ROW_HEIGHT/2-index*WHEEL_ROW_HEIGHT,viewport/2);
  }
});
test('restricted ranges clamp offsets and publish allowed values only',t=>{
  t.mock.timers.enable({apis:['setTimeout']}); const commits:number[]=[];
  const wheel=new WheelScrollController(Array.from({length:45},(_,i)=>i+15),{commit:v=>commits.push(v),busy:()=>{},align:()=>{}});
  wheel.begin();wheel.release(-100);wheel.momentumEnd(-100);
  wheel.begin();wheel.release(99999);wheel.momentumEnd(99999);
  assert.deepEqual(commits,[15,59]);assert.equal(wheelIndex(-40,61),0);assert.equal(wheelIndex(99999,61),60);
});
