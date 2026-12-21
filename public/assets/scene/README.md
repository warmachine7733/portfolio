# Cabin scene layers (cut from the reference pack, .swarm/refs)

All home layers share one coordinate system: the ref 01 hero, 1672 x 540 px (src/scene/Stage.tsx).

| File | Source | Crop / notes |
|---|---|---|
| home/hull.webp | 01-home-master-scene.png | (0,0)-(1672,540). Intro text inpainted (OpenCV Telea), nav panel replaced by mirrored rows, ginger cat removed (wall inpainted, desk rows interpolated), clock digit window blanked (live digits drawn in HTML), goals-note handwriting inpainted (live list in Caveat). Porthole glass (rounded rect x 727-1556, y ≤ 313, r 115) is transparent; the note stays opaque. Books, headphones, mug, clock body, lantern, vines and desk stay in this plate. |
| home/ocean.webp | 01 | (712,0)-(1572,330), nav area mirror-filled, manta inpainted out. |
| home/manta.webp | 01 | (900,120)-(1135,232), polygon cut; animated gliding across the glass. |
| cat/body.webp, head.webp, ear.webp, tail.webp | 02-work-projects.png | (182,726)-(610,896), grabCut + feather; brown/grey/white tabby. All four share the 428x170 canvas. Body has the head interior inpainted so the head can lift. |
| frame/map-desk.webp | 04-about-experience.png | (0,790)-(1672,941); certifications panel area tiled from clean wall, ref 04 cat removed (animated cat placed on top). |

Build scripts lived in the agent scratchpad (Pillow + numpy + opencv-python-headless).
