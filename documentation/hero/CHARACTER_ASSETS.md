# The Spark

The original layered source is [spark-studio.svg](../../src/hero/spark-studio.svg). Its full canvas measures 600 × 470 source units. The stand-alone SVG contains the neutral cel. The hero imports the same source and uses scoped GSAP targets for the acting.

| Layer | Construction and pivot |
| --- | --- |
| Casting | Front plate, side bevel, perforated grip, corner hardware, flash, viewfinder, dial and optical mount. The casting rocks minimally during its first appearance. |
| Optics | Stacked concentric barrel, glass, optical highlights and iris. The eye and barrel pivot around 209, 211 inside the casting's rotated local space. |
| Arms | Two cubic Bézier strokes with fixed shoulder points. An arm's final coordinate and glove position share one timed reach. |
| Gloves | Cream and warm-grey shapes. Left wrist attaches at 115, 217 and right wrist at 434, 180 in neutral. The parent rotation origin is set once so it stays local through successive reaches. |
| Feet | Rubber legs, asymmetric block soles, tread and laces. Both contact the same ground shadow. |
| Idea and tools | Lime four-point idea, striped pencil, storyboard frame, optical focus corners, two edit tracks and playhead, publishing frame, progress stroke and three audience nodes. |

The source illustration and motion are original work for this sample. The generated study explores casting materials and proportion. The shipped SVG is drawn as independent planes and joints. Both the character and proposed campaign headline are sample art direction awaiting client review.

## Review material

- [ImageGen casting and turnarounds](../concept/spark-study.png)
- [Expression, proportion and silhouette studies](character-form-studies.html)
- [Five held poses from the running site](character-action-studies.html)
- [Choreography and responsive composition](MOTION_STORYBOARD.md)
- [Desktop print](hero-design-proof.png) and [phone treatment](hero-mobile-proof.png)
- [Wrist alignment and headline clearance](rig-check.json)

Run `node documentation/hero/capture-studies.mjs` in the sample against local port 5174 to reproduce the stills. The script checks hand registration before exporting the action sheet. The art is separate from the agency portfolio and client marks.