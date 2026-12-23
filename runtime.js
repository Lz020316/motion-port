// Embedded in GDevelop's onCreated event. Only game runtime globals exist here.
function mountRive(object, spec, asset, Rive) {
  const {width, height, artboard, machine, animation} = spec;
  // shortcut: GDevelop 5.7 gives childless objects a 1px box. Recheck on engine upgrades.
  object._innerArea = {min:[0, 0, 0], max:[width, height, 0]};
  object.invalidateTransformation();
  const box = new gdjs.Polygon();
  box.vertices = [[0,0],[0,0],[0,0],[0,0]];
  object.updateHitBoxes = function() {
    this.applyObjectTransformation(0, 0, box.vertices[0]);
    this.applyObjectTransformation(width, 0, box.vertices[1]);
    this.applyObjectTransformation(width, height, box.vertices[2]);
    this.applyObjectTransformation(0, height, box.vertices[3]);
    this.hitBoxes = [box];
  };
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // Rive pauses drawing when its resize observer sees a detached, zero-sized canvas.
  canvas.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none";
  canvas.setAttribute("aria-hidden","true");
  document.body.append(canvas);
  const sprite = new PIXI.Sprite(PIXI.Texture.from(canvas));
  object.getRendererObject().addChild(sprite);
  let live = true;
  let player;
  const pending = new Map();
  const controls = {
    ready:false,
    failed:false,
    send(index,value) {
      if (!live || this.failed) return;
      if (!this.ready) {
        pending.set(index,value);
        return;
      }
      if (index === -1) {
        if (value) player.play();
        else player.pause();
        return;
      }
      const input = player.stateMachineInputs(machine)?.[index];
      if (!input) return;
      if (input.type === 58) input.fire();
      else if (input.type === 59) input.value = !!value;
      else if (Number.isFinite(value)) input.value = value;
    },
    dispose() {
      if (!live) return;
      live = false;
      pending.clear();
      player?.cleanup();
      sprite.destroy({texture:true,baseTexture:true});
      canvas.remove();
      canvas.width = canvas.height = 0;
    }
  };
  object.motionPort = controls;
  const fail = () => {
    if (!live) return;
    controls.failed = true;
    controls.dispose();
    console.error("Motion Port could not load the embedded artboard.");
  };
  try {
    player = new Rive({
      canvas, artboard, autoplay:true, stateMachine:machine || undefined,
      animations:animation || undefined,
      shouldDisableRiveListeners:true, automaticallyHandleEvents:false,
      enableRiveAssetCDN:false, useReplayWorker:false,
      buffer:Uint8Array.from(atob(asset), c=>c.charCodeAt(0)).buffer,
      onLoad() {
        if (!live) return;
        controls.ready = true;
        for (const [key,value] of pending) controls.send(key,value);
        pending.clear();
      },
      onLoadError:fail,
      onAdvance() { if (live) sprite.texture.baseTexture.update(); }
    });
  } catch (error) {
    fail();
  }
}
