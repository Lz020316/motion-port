"use strict";
const ui = Object.fromEntries([...document.querySelectorAll("[id]")].map(el=>[el.id,el]));
// Bind the controls before the embedded runtime finishes downloading.
const runtimeReady=new Promise(resolve=>document.addEventListener("DOMContentLoaded",resolve,{once:true}));
const sample=new File([Uint8Array.from(atob("/*SAMPLE*/"),c=>c.charCodeAt(0))],"SignalSwitch.riv");
let generation=0, player, source, boards, options, selection, timer, isSample;

function message(text,error=false) {
  ui.notice.textContent=text;
  ui.notice.classList.toggle("error",error);
}

function stop() {
  ++generation;
  clearTimeout(timer);
  player?.cleanup();
  player=null;
  selection=null;
  ui.viewer.replaceChildren();
  ui.save.disabled=ui.pause.disabled=true;
  ui.pause.textContent="Pause";
  ui.controls.replaceChildren();
  ui.controls.hidden=true;
}

function reset(error) {
  stop();
  boards=source=null;
  ui.board.replaceChildren(new Option("Choose a file first"));
  ui.mode.replaceChildren(new Option("Choose a file first"));
  ui.name.value="";
  ui.name.disabled=ui.board.disabled=ui.mode.disabled=true;
  ui.fileName.textContent="LOCAL PREVIEW";
  ui.size.textContent="8 MB MAX";
  ui.viewer.hidden=ui.toolbar.hidden=true;
  ui.open.hidden=false;
  message(error,true);
}

function updateOptions() {
  const board=boards[ui.board.selectedIndex];
  options=[
    ...board.stateMachines.map(machine=>({machine:machine.name,inputs:machine.inputs})),
    ...board.animations.map(animation=>({animation,inputs:[]}))
  ];
  if (!options.length) options.push({inputs:[]});
  ui.mode.replaceChildren(...options.map(info=>new Option(
    info.machine ? "State · "+info.machine : info.animation ? "Timeline · "+info.animation : "Static artboard"
  )));
  ui.mode.disabled=options.length<2;
}

function controls(machine) {
  if (!machine) return;
  const inputs=player.stateMachineInputs(machine) || [];
  if (!inputs.length) return;
  const heading=document.createElement("p");
  heading.textContent="TEST INPUTS";
  ui.controls.append(heading);
  for(const input of inputs){
    if(input.type===58){
      const button=document.createElement("button");
      button.type="button";
      button.textContent="Trigger "+input.name;
      button.onclick=()=>input.fire();
      ui.controls.append(button);
    } else if (input.type===56 || input.type===59) {
      const field=document.createElement("input");
      if(input.type===59){
        field.type="checkbox";
        field.checked=input.value;
        field.onchange=()=>input.value=field.checked;
      } else {
        field.type="number";
        field.value=input.value;
        field.step="any";
        field.oninput=()=>{ if(Number.isFinite(field.valueAsNumber)) input.value=field.valueAsNumber; };
      }
      const label=document.createElement("label");
      label.append(input.name,field);
      ui.controls.append(label);
    }
  }
  ui.controls.hidden=false;
}

function preview() {
  stop();
  const ticket=generation;
  const choice=boards ? options[ui.mode.selectedIndex] : null;
  const artboard=boards?.[ui.board.selectedIndex].name;
  const canvas=document.createElement("canvas");
  ui.viewer.append(canvas);
  message("Opening the artboard…");
  const fail=()=>{if(ticket===generation) reset("Could not load this artboard. Check the Rive export and try a file with embedded assets.");};
  timer=setTimeout(fail,12000);
  try {
    player=new rive.Rive({
      canvas,buffer:source.slice().buffer,artboard,stateMachine:choice?.machine,
      animations:choice?.animation,autoplay:true,shouldDisableRiveListeners:true,
      useReplayWorker:false,enableRiveAssetCDN:false,automaticallyHandleEvents:false,
      onLoadError:fail,
      onLoad(){
        if(ticket!==generation) return;
        clearTimeout(timer);
        if(!choice){
          boards=player.contents.artboards;
          if (!boards.length) return fail();
          ui.board.replaceChildren(...boards.map(a=>new Option(a.name)));
          ui.board.disabled=boards.length<2;
          ui.name.disabled=false;
          updateOptions();
          return queueMicrotask(()=>{if(ticket===generation) preview();});
        }
        const {minX,minY,maxX,maxY}=player.bounds;
        const w=maxX-minX, h=maxY-minY;
        if(!(w>0 && h>0 && Number.isFinite(w+h))) return fail();
        const scale=Math.min(1,2048/Math.max(w,h));
        const width=canvas.width=Math.max(1,Math.round(w*scale));
        const height=canvas.height=Math.max(1,Math.round(h*scale));
        player.resizeToCanvas();
        player.drawFrame();
        selection={artboard,...choice,width,height};
        controls(choice.machine);
        ui.size.textContent=width+" × "+height;
        ui.pause.disabled=!(choice.machine||choice.animation);
        ui.save.disabled=false;
        const active=isSample && ui.controls.querySelector('input[type=checkbox]');
        if(active){
          const toggle=document.createElement("button");
          toggle.setAttribute("aria-label","Toggle sample switch");
          const sync=()=>toggle.setAttribute("aria-pressed",active.checked);
          active.addEventListener("change",sync);
          sync();
          toggle.onclick=()=>active.click();
          ui.viewer.append(toggle);
          message("Tap the switch or change Active. The exported switch starts off.");
        } else {
          message("Export includes the full .riv file and an offline runtime. Preview values stay here.");
        }
      }
    });
  } catch { fail(); }
}

async function openFile(file){
  if(!file) return;
  stop();
  const ticket=generation;
  if(!/\.riv$/i.test(file.name)) return reset("Choose a Rive file ending in .riv.");
  if(file.size>8*1024*1024) return reset("This file is larger than 8 MB. Try a smaller export.");
  try{
    const bytes=new Uint8Array(await file.arrayBuffer());
    if(ticket!==generation) return;
    if(bytes.length<8 || String.fromCharCode(...bytes.subarray(0,4))!=="RIVE") return reset("This file has no Rive header. Export a new .riv file.");
    source=bytes;
    isSample=file===sample;
    boards=null;
    ui.fileName.textContent=file.name;
    ui.size.textContent="LOADING";
    const stem=file.name.slice(0,-4).replace(/[^A-Za-z0-9]+(.)?/g,(_,ch)=>ch?.toUpperCase()||"");
    ui.name.value=(/^[a-z]/i.test(stem)?stem[0].toUpperCase()+stem.slice(1):"Artboard"+stem).slice(0,40);
    ui.board.disabled=ui.mode.disabled=ui.name.disabled=true;
    ui.viewer.hidden=ui.toolbar.hidden=false;
    ui.open.hidden=true;
    if(!window.rive?.Rive){
      ui.viewer.textContent="Loading animation engine…";
      message("Your file stays on this device. Preview will start automatically.");
      await runtimeReady;
      if(ticket!==generation) return;
      if(!window.rive?.Rive) return reset("The animation engine could not load. Reload this page and try again.");
    }
    preview();
  } catch { if(ticket===generation) reset("File could not be read. Try a local copy."); }
}

ui.open.onclick=ui.change.onclick=()=>ui.pick.click();
ui.sample.onclick=()=>openFile(sample);
ui.open.disabled=ui.sample.disabled=false;
ui.pick.onchange=()=>{openFile(ui.pick.files[0]);ui.pick.value="";};
ui.board.onchange=()=>{updateOptions();preview();};
ui.mode.onchange=preview;
ui.pause.onclick=()=>{
  if(ui.pause.textContent==="Pause"){player.pause();ui.pause.textContent="Play";}
  else {player.play();ui.pause.textContent="Pause";}
};
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>e.preventDefault();
ui.stage.ondragover=()=>ui.stage.classList.add("drag");
ui.stage.ondragleave=()=>ui.stage.classList.remove("drag");
ui.stage.ondrop=e=>{
  e.preventDefault();
  ui.stage.classList.remove("drag");
  openFile(e.dataTransfer.files[0]);
};
ui.panel.onsubmit=e=>{
  e.preventDefault();
  if (!selection || ui.save.disabled) return;
  try {
    const data=makeExtension({...selection,name:ui.name.value},source,document.getElementById("library").textContent);
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download=data.name+".json";
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    message("Created "+link.download+". Open the guide below for import steps.");
    ui.guide.open=true;
  } catch (error){message(error.message,true);}
};
