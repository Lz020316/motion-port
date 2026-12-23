// The exported event sheet is regular GDevelop JSON. All asset data is base64.
function makeExtension(spec, bytes, library) {
  const {name, width, height, inputs} = spec;
  if (!/^[A-Z][A-Za-z0-9]{0,39}$/.test(name)) throw Error("Choose a short object name starting with a capital letter.");
  if (![width,height].every(n=>Number.isInteger(n) && n>0 && n<=4096)) throw Error("Invalid render dimensions.");
  const type = "Rive"+name;
  const methods = [];
  function method(id, label, source, kind="Action", number=false) {
    const parameters = [{description:"Object", name:"Object", supplementaryInformation:type+"::"+name, type:"object"}];
    if (number) parameters.push({description:"New number", name:"Value", type:"expression", supplementaryInformation:""});
    methods.push({
      name:id, fullName:label, functionType:kind, parameters, objectGroups:[],
      sentence:label ? label+" on _PARAM0_"+(number?" to _PARAM1_":"") : "",
      events:[{type:"BuiltinCommonInstructions::JsCode", parameterObjects:"Object",
        useStrict:true, eventsSheetExpanded:true, inlineCode:source.split("\n")}]
    });
  }
  let binary="";
  for (let i=0;i<bytes.length;i+=16384) binary+=String.fromCharCode(...bytes.subarray(i,i+16384));
  const config=JSON.stringify({width,height,artboard:spec.artboard,machine:spec.machine,animation:spec.animation})
    .replaceAll("<","\\u003c").replaceAll(">","\\u003e");
  const init=[
    "if (!gdjs.motionPort261) {",
    "  const module = {exports:{}}; const exports = module.exports;",
    library,
    "  gdjs.motionPort261 = module.exports.Rive;",
    "}",
    "("+mountRive.toString()+")(objects[0],"+config+",'"+btoa(binary)+"',gdjs.motionPort261);"
  ].join("\n");
  method("onCreated","",init);
  method("onDestroy","","objects[0].motionPort?.dispose(); delete objects[0].motionPort;");
  method("IsReady","Rive is ready","eventsFunctionContext.returnValue = !!objects[0].motionPort?.ready;","Condition");
  method("Failed","Rive load failed","eventsFunctionContext.returnValue = !!objects[0].motionPort?.failed;","Condition");
  method("Pause","Pause playback","objects[0].motionPort?.send(-1,false);");
  method("Resume","Resume playback","objects[0].motionPort?.send(-1,true);");
  inputs.forEach((input,i)=>{
    const title=input.name.replace(/[<>_\r\n]/g," ").trim().slice(0,54) || "Input "+(i+1);
    const call=value=>"objects[0].motionPort?.send("+i+","+value+");";
    if (input.type===56) method("Number"+i,"Set "+title, call('eventsFunctionContext.getArgument("Value")'),"Action",true);
    if (input.type===58) method("Fire"+i,"Trigger "+title,call("true"));
    if (input.type===59) {
      method("Enable"+i,"Enable "+title,call("true"));
      method("Disable"+i,"Disable "+title,call("false"));
    }
  });
  const label=name+" · Rive";
  const description="A bundled Rive artboard for a 2D game. Run a preview to see the artwork.";
  return {
    name:type, fullName:label, description, shortDescription:description, author:"",
    version:"1.0.0", gdevelopVersion:">=5.7.290", extensionNamespace:"", category:"General",
    iconUrl:"",previewIconUrl:"", helpPath:"",dependencies:[],authorIds:[],tags:["Rive","Animation"],
    globalVariables:[],sceneVariables:[],eventsFunctions:[],eventsBasedBehaviors:[],
    eventsBasedObjects:[{
      name,defaultName:name,fullName:label,description,searchPhrases:["Rive","Animation"],
      is3D:false,isAnimatable:false,isUsingLegacyInstancesRenderer:false,
      areaMinX:0,areaMinY:0,areaMinZ:0,areaMaxX:width,areaMaxY:height,areaMaxZ:0,
      objects:[],objectsGroups:[],objectsFolderStructure:{folderName:"__ROOT"},
      instances:[],propertyDescriptors:[],eventsFunctions:methods,
      layers:[{name:"",visibility:true,renderingType:"",cameras:[{defaultSize:true,defaultViewport:true}],effects:[]}]
    }]
  };
}
