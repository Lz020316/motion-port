// Local packaging checks. The engine and renderer checks are separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const script = name=>fs.readFileSync(path.join(__dirname,name),'utf8');
assert.match(script('studio.html'), /\/\*APP\*\/[\s\S]*\/\*RIVE\*\//, 'Controls must bind before the large embedded runtime loads');
const context = vm.createContext({btoa});
for(const file of ['runtime.js','extension.js']) vm.runInContext(script(file),context);
const spec = {name:"Score",width:240,height:120,artboard:'test "board"', machine:'Main',
  inputs:[{name:'count',type:56},{name:'tap',type:58},{name:'enabled',type:59}]};
const build=changes=>context.makeExtension({...spec,...changes},new Uint8Array([1,2,3]),'');
const result=build({});
assert.equal(result.name,'RiveScore');
const methods=result.eventsBasedObjects[0].eventsFunctions;
assert.deepEqual(Array.from(methods,m=>m.name),
  ['onCreated','onDestroy','IsReady','Failed','Pause','Resume','Number0','Fire1','Enable2','Disable2']);
assert.equal(methods[6].parameters[1].type,'expression');
for (const method of methods) new vm.Script('(function(){'+method.events[0].inlineCode.join('\n')+'})');
assert.throws(()=>build({name:'1 bad name'}),/object name/);
assert.throws(()=>build({width:0}),/dimensions/);
assert.equal(build({inputs:[]}).eventsBasedObjects[0].eventsFunctions.length,6);
console.log('Checked object metadata, actions, embedded syntax and invalid configuration.');
