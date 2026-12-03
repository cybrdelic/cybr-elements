# Fire Studio: current comparison evidence

This project contains a WebGL Original (Shallow) renderer and WebGPU Dense and experimental Sparse solvers. The RC20 [release procedure](RELEASE.md) documents the production build; the specialized comparison below is a developer fixture, not a replacement production build.

![Fire-only spill off, fire-only spill on, and white-backlit smoke with the flame hidden, from the same frozen Shallow simulation](evidence/matched-comparison/frozen-controls.png)

| Renderer | Actual-browser orbit preview |
|---|---|
| Original / Shallow | [MP4](evidence/matched-comparison/shallow.mp4) |
| Dense WebGPU | [MP4](evidence/matched-comparison/dense.mp4) |
| Sparse WebGPU (experimental) | [MP4](evidence/matched-comparison/sparse.mp4) |

## What the controls show

The first two stills change only fire-driven spill; the flame itself remains visible. The third reuses the frozen simulation with a white backlight and visible flame suppressed. The warm floor response is small and localized in this dark room. The smoke is present, but it needs the backlight to read clearly.

The three orbit clips follow the same world-space camera and matched neutral-disc fixture, with no logs. They are derived from actual compositor captures and retimed to eight-second playback without inventing interpolated frames. They are not a display-FPS test. The original/Shallow plume is shorter and brighter; the WebGPU variants are taller, darker and show embers. The test does not establish combustion or visual equivalence between solvers.

On the RTX 4060 Laptop, two generic WebGPU pipelines took long enough to hit the 60-second initialization timeout. The scope-limited matched fixture skips unused wood/power branches; those two pipelines each compiled in under 0.25 seconds in the recorded tests. This result does not establish sustained frame rate or apply to the general renderer. The [receipt](evidence/matched-comparison/receipt.json) records exact simulation and capture details.

## Reproduce locally

From the source checkout, run:

```sh
python tools/fire-studio/matched-comparison/stage.py
(cd tools/fire-studio/matched-comparison && node --test verify-specialized.mjs verify-matched-camera.mjs)
python -m http.server --directory tools/fire-studio/matched-comparison/fixture 8767
```

Open the server root with one of the following query strings:

- Original: `?preset=sooty-plume&matchedDisc=1&compare=1&compareStock=1&matchedView=orbit&compareStop=8&timingOnly=1`
- Dense: `?simulation=volume&firePreset=sooty-plume&matchedDisc=1&compare=1&specializeDisc=1&matchedView=orbit&compareStop=8&timingOnly=1`
- Sparse: replace `simulation=volume` with `simulation=sparse`.

The script verifies the reviewed source and writes only to a fresh ignored fixture directory. It links large unchanged assets for read-only serving; the host must permit directory symlinks. Use a trusted local checkout and do not edit linked assets through the fixture. Separate GPU hardware and performance verification remain necessary for other devices.
