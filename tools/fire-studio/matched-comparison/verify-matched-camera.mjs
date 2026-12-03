import assert from 'node:assert/strict';
import fs from 'node:fs';
import {anchors,comparisonCamera,projectAnchor,matchedViewMode,recordComparison} from './fixture/matched-camera.js';
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const norm=v=>v.map(x=>x/Math.hypot(...v));
const code=(f)=>fs.readFileSync('./fixture/'+f,'utf8');
assert.equal(matchedViewMode(new URLSearchParams('matchedDisc=1&compare=1&matchedView=orbit')),'orbit');
assert.equal(matchedViewMode(new URLSearchParams('matchedDisc=1&matchedView=orbit')),null);
const rayPath=[code('fire-room.js'),code('pyro-gpu/renderer.js')];
assert.match(rayPath[0],/screen.x\*2\.-1\.\)\*\(16\.\/9\.\)\*cameraTan/);
assert.match(rayPath[1],/screen.x\*\(16\.\/9\.\)\*cam.eye.w/);
for(const mode of ['locked','orbit']) for(const t of [0,.75,2.4,4.5,7.25,8]){
 const c=comparisonCamera(mode,t);
 assert.ok(Math.abs(dot(c.forward,c.up))<1e-12);
 for(const w of anchors){
  const [u,v]=projectAnchor(c,w),expected=norm(w.map((x,i)=>x-c.eye[i]));
  assert.ok(u>0&&u<1&&v>0&&v<1);
  const ray=norm(c.forward.map((x,i)=>x+(2*u-1)*c.aspect*c.tan*c.right[i]+(1-2*v)*c.tan*c.up[i]));
  assert.ok(Math.hypot(...ray.map((x,i)=>x-expected[i]))<1e-12);
 }
}
assert.ok(code('fire.js').indexOf('let elapsed=0') < code('fire.js').indexOf('window.__fireConfig='));
assert.match(code('pyro-gpu/solver.js'),/this.camera\(this.matchedViewAtAge\(this.time\)\);\s*this.render\(encoder\);/);
recordComparison('test',2.4,2,'locked');recordComparison('test',2.417,1,'locked');
assert.equal(globalThis.__fireMatchedCamera.submitted,2);assert.equal(globalThis.__fireMatchedCamera.solverSteps,3);
console.log('CPU PASS: 96 world anchor ray round-trips, actual GLSL/WGSL projection formulas, fixture-only rig, timing counters');
