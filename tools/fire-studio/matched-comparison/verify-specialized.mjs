import assert from 'node:assert/strict';
import {simulationShaders} from './fixture/pyro-gpu/shaders.js';
import { specializeMatchedEntry as specialize } from './fixture/pyro-gpu/matched-specialize.js';
import { planBrickPool,brickPoolScalarShaders } from './fixture/pyro-gpu/brick-pool.js';
import { pooledChemistryConsumer } from './fixture/pyro-gpu/pooled-coupling.js';
const sh=simulationShaders(128,256,{matchedDisc:true}),plan=planBrickPool();
const scenarios={ dense:sh, sparse:{correctVelocity:pooledChemistryConsumer(sh.correctVelocity,plan,{texture:'chem'}),correctScalar:brickPoolScalarShaders(plan,{N:128,shaders:sh}).correctScalar}};
for(const [kind,set] of Object.entries(scenarios))for(const name of ['correctVelocity','correctScalar']){
 const before=set[name],{code,bindings}=specialize(before);
 assert.ok(code.length<before.length*.35);
 for(const banned of ['powerIgnition','powerForce','woodFluxVolumeSource','woodFluxDensity','surfaceState'])assert.ok(!code.includes(banned+'('),kind+': '+banned);
 assert.ok(code.includes('fn matchedFeed('));
 for(const stable of (name==='correctVelocity'?['out+=forcing*p.step.x;','out=clamp(out,lo,hi);','var expansion=s*sourceExpansion*p.dynamics.y+sceneFlameActivity(c)*1.2;']:['let dilution=exp(-max(goal,0.)*p.step.x);','let burned=min(c.z,sceneReactionRate(c)*(1.-exp(-4.*p.step.x))/4.);','c.w=mix(c.w,select(1.,0.,p.step.w>.5),weight);','let bed=floorFeed(x);'])) assert.ok(before.includes(stable)&&code.includes(stable),stable);
 assert.ok(bindings.includes(0)&&bindings.includes(1)&&!bindings.includes(8)&&!bindings.includes(34));
 if(kind==='sparse')assert.ok(bindings.includes(23)&&bindings.includes(24));
 console.log(JSON.stringify({kind,name,before:before.length,after:code.length,bindings}));
}
