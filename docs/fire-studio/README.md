# Fire Studio

Three browser fire renderers, one matched scene. Compare the thin WebGL **Shallow** volume with WebGPU **Dense** and **Sparse**, then isolate what each plume contributes to room light and smoke.

<p align="center">
  <a href="evidence/matched-comparison/shallow.mp4"><img src="evidence/matched-comparison/readme-hero.gif" alt="Fire Studio Shallow solver in the same scene and camera used for all variants" width="100%" /></a><br />
  <sub><b>Original / Shallow</b> &middot; 8-second browser capture of the matched orbit &middot; <a href="evidence/matched-comparison/shallow.mp4">Watch full clip (MP4)</a></sub>
</p>

## Gallery
<table>
  <tr>
    <td align="center" width="33%">
      <a href="evidence/matched-comparison/shallow.mp4"><img src="evidence/matched-comparison/readme-detail-a.jpg" alt="Shallow · Flame" width="300" /></a><br />
      <b>Shallow · Flame</b><br />
      <sub>Burner and near-room spill in the Original capture.</sub>
    </td>
    <td align="center" width="33%">
      <a href="evidence/matched-comparison/shallow.mp4"><img src="evidence/matched-comparison/readme-detail-b.jpg" alt="Shallow · Profile" width="300" /></a><br />
      <b>Shallow · Profile</b><br />
      <sub>A second angle from the matched orbit.</sub>
    </td>
    <td align="center" width="33%">
      <a href="evidence/matched-comparison/frozen-controls.png"><img src="evidence/matched-comparison/frozen-controls.png" alt="Fire spill and smoke" width="300" /></a><br />
      <b>Fire spill and smoke</b><br />
      <sub>Three light controls applied to one frozen Shallow state.</sub>
    </td>
  </tr>
</table>

[Watch Dense WebGPU](evidence/matched-comparison/dense.mp4) · [Watch experimental Sparse WebGPU](evidence/matched-comparison/sparse.mp4)

## Highlights

- **Same view for three solvers.** The camera, exposed round burner, and scene stayed fixed. The clips use actual compositor frames retimed to eight seconds, not interpolated frames or a display-FPS score.
- **Separate smoke from firelight.** In the frozen test, the flame lights the nearby floor; a separate backlight makes the smoke readable.
- **Repeat the matched run.** The fixture omits unrelated scene branches at shader compile time. It is a developer comparison, not the [production release](RELEASE.md).

## Quick start and verification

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


## Project layout

- [`RELEASE.md`](RELEASE.md) — production entry and release procedure.
- [`../../tools/fire-studio/matched-comparison/`](../../tools/fire-studio/matched-comparison/) — matched scene and verification scripts.
- [Capture receipt](evidence/matched-comparison/receipt.json) — settings, exact solver variants and timing scope.