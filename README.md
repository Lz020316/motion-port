# Motion Port

Turn a Rive file into a GDevelop 2D object. A designer can test a state machine, export one JSON file and give it to a game developer. The game can run offline.

**[Open Motion Port in your browser](https://lz020316.github.io/motion-port/)** · [Download the standalone HTML](https://github.com/Lz020316/motion-port/releases/latest/download/motion-port.html) · [Report an issue](https://github.com/Lz020316/motion-port/issues) · [Paid integration](#paid-integration)

On the web, choose **Try a sample switch**, tap the switch to turn it green, then choose **Export extension**. The JSON is ready to import into GDevelop. The switch starts off when the game runs.

The web tool processes files locally. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) logs visitors’ IP addresses when serving the page. For an offline start, download the [v1.0.0 release](https://github.com/Lz020316/motion-port/releases/tag/v1.0.0) and open the sample file separately.

Open the downloaded file in a current Chromium browser. No server, account or upload is needed. Use trusted assets that you have permission to distribute. The extension includes the entire source Rive file, even if you select just one artboard.

![Motion Port with the empty preview and export settings](preview.png)

## Try a working switch

1. Download [RiveSignalSwitch.json](https://github.com/Lz020316/motion-port/releases/download/v1.0.0/RiveSignalSwitch.json). In GDevelop Desktop, open a spare project and select [Import extension](https://wiki.gdevelop.io/gdevelop5/extensions/search/) next to **Create a new extension**.
2. Create a `SignalSwitch` object and place it in the scene. Start a game preview to see the switch. It starts with a slate track and the knob on the left.
3. Add the **Enable Active** action at the beginning of the scene and restart the preview. The track turns green and the knob slides right. Use **Disable Active** to turn it back off. To make the switch clickable, use GDevelop events to handle the click.

To test the exporter, open [SignalSwitch.riv](https://github.com/Lz020316/motion-port/releases/download/v1.0.0/SignalSwitch.riv) in Motion Port and toggle **Active**. The artwork is original to this project and available under the [MIT license](LICENSE).

## Use your own artwork

1. Open a self-contained `.riv` file up to 8 MiB. Pick an artboard and a state machine or timeline. Try any listed inputs. Preview values do not change the original defaults.
2. Choose a unique object name beginning with a capital letter. Export the extension.
3. In a copy of your project in GDevelop Desktop, use [Import extension](https://wiki.gdevelop.io/gdevelop5/extensions/search/) and select the JSON. Create the object, place it in a 2D scene and start a game preview. The scene editor may show an empty frame.
4. Use object actions to set numbers, turn booleans on or off and fire triggers. Wire your own GDevelop mouse or touch conditions to those actions. The object also exposes pause, resume, ready and load-failure controls.

For example, try the Rive project's [rating sample](https://github.com/rive-app/rive-wasm/blob/master/js/examples/_frameworks/parcel_example_canvas/rating_animation.riv) with its state machine. Name the object `Score`. Give two instances a rating of 1. Change the rating of one instance to 5. The other should stay at 1.

## Scope and checks

This independent integration runs in the game at runtime. It does not install an editor renderer. It uses the Rive Canvas 2.61.0 runtime and a PixiJS texture per instance. The longest side is limited to 2,048 pixels. Each JSON includes roughly 4 MB of runtime code before your file is added. Reuse instances of one object where possible.

The first version supports top-level state machine inputs and timelines. It does not map nested inputs, data binding, remote assets or built-in Rive pointer listeners. The pinned runtime still supports the legacy input and timeline APIs. Recheck these before changing versions.

Five exported files were compiled with GDevelop's 5.7.290-0 JavaScript bindings and exercised with [GDJS](https://github.com/4ian/GDevelop/tree/c44ba249540bcad7efc5e25805a5a5e052119c16/GDJS) and PixiJS 7.4.2 in offline Chromium. Checks included rendered pixels, independent instances, a switch action sent before loading finished, transforms, object deletion and scene unload. These checks did not cover manual import through the desktop editor, mobile packaging or older engines. Try a small file first.

To request support, share the engine version, input type and expected result in an issue. Please do not upload private assets, code or credentials.

## Paid integration

**Two switches across scenes · US$49 estimate.** The free extension animates each switch. If your game needs to remember two choices until the player quits, I can wire up the GDevelop events in a small example project.

**What you get.** A two-scene GDevelop project using the sample switch, an event sheet you can copy and a short test checklist for one agreed platform. Saving to disk or syncing accounts would need a separate quote.

**How to check it.** Turn subtitles on and vibration off. Leave Settings, then return. Both choices should stick. Turn vibration on, revisit Settings and check that subtitles stayed on. Restart the game to restore the defaults.

[Ask about a paid integration](https://github.com/Lz020316/motion-port/issues/new?title=Motion%20Port%20%7C%20Paid%20integration&body=This%20request%20is%20public.%20Use%20a%20fictional%20example%20only.%20Leave%20out%20files%2C%20contact%20details%2C%20private%20links%20and%20account%20information.%0A%0AScope%3A%20Two%20switches%20across%20scenes%20%28estimated%20US%2449%29.%20Edit%20this%20line%20for%20a%20different%20request.%0AGDevelop%20version%20and%20target%20platform%3A%0AWhich%20settings%20should%20survive%20a%20scene%20change%3F%0AWhat%20should%20reset%20when%20the%20game%20restarts%3F). Tell me your GDevelop version and platform. GitHub issues are public. Use made-up settings and omit project files and contact details. We’ll agree on scope and a fixed fee in writing before work starts.

## Build from source

Use Python 3.10+ and Node.js 18+ with npm. From this directory run

```sh
npm install --no-save --ignore-scripts --no-audit --no-fund @rive-app/canvas-single@2.61.0
node check.cjs
python3 build.py node_modules/@rive-app/canvas-single motion-port.html
```

The build embeds the browser runtime and its [MIT notice](RIVE-LICENSE). The packaging checks cover object metadata and generated actions. They do not run the game engine.

Motion Port code is available under the [MIT license](LICENSE). Rive remains under its own license. Your files and artwork remain yours.
