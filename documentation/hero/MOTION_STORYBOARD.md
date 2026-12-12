# The Spark in the Creative Playground

The hero pairs a three-line typeset campaign headline with a cobalt animation cel. A single piece of lime artwork passes through the hands of a camera-bodied character. Its changing frame communicates what happens to an idea between a first sketch and publication.

## Composition studies

| Study | Silhouette and hierarchy | Decision |
| --- | --- | --- |
| Centre-stage projector | Oversized central lens above a horizontal headline | The tall stack gives the work less room at laptop height. |
| Split campaign poster | Left-aligned grotesk, cobalt italic middle line, framed action to the right | Selected. Type and hands each have their own reading area. The contact sheet beneath the art doubles as a scene selector. |
| Full-bleed workshop | Character and oversized type overlap across a common ground | Letterforms and rig pivots compete at tablet widths. |

## Character construction

Build a tangerine camera shell from a bevelled front plate, short dark side plane, raised shutter dial, optical barrel and inset iris. The crown carries a small viewfinder. The big optical eye fixes the line of sight, even in silhouette. Two rubber-hose limbs have tapered cuffs, cream work gloves, short articulated legs and block-soled shoes. Black ink at joints and under the shell separates overlapping planes. The right hand controls a pen, shutter release, timeline clip and publishing tile. The left hand receives the idea and stabilises the lens.

The front face occupies about 38% of the cel width. Working accents sit within either hand's reach. The shell's optical axis, the angle of the pen and the raked contact sheet lead into the working hand. Against a 64px field, the oversized lens, low block silhouette and separate feet carry the character. Use cream for highlights, orange for the primary casting, dark persimmon for its recessed side and lime for the moving idea.

## Opening choreography

| Seconds | Picture and transition |
| --- | --- |
| 0–0.32 | Display the unchanged source HXM mark centred on ink. Resolve the mark at full size. |
| 0.32–0.9 | Open four crop corners around the mark. The corners echo the print registration on the cel. |
| 0.85–1.6 | Wipe the ink field upwards. Typeset lines enter in succession. Let the two feet, body and reaching hand settle into their first contact. |
| 1.6–1.8 | The opening releases completely. The first cel becomes the active transport position. |

A session flag limits the opening to first entry. A reduced-motion preference, a deep link or keyboard input reveals content immediately. A CSS deadline releases the overlay if JavaScript is interrupted.

## Fifteen-second master loop

| Beat | Acting and object continuity | Eye and hand |
| --- | --- | --- |
| 0–3 s · SCRIPT | A four-point lime idea lands in the open left hand. The pencil in the right hand traces three script marks on a cream frame. | Pupil tracks arriving idea, then turns toward the writing. Wrist follows each mark. |
| 3–6 s · SHOOT | The same frame becomes a viewfinder. The reaching hand pushes the shell's shutter while the other steadies its lens. Focus corners tighten around the lime subject. | Lens rotates and iris briefly contracts at capture. |
| 6–9 s · EDIT | Captured subject holds inside the same frame. Clip strips draw underneath. Hand drags a clip as playhead traverses the strip. | Eye follows the hand down and across. |
| 9–12 s · POST | Frame rotates upright and crops into a phone. Thumb presses the post control. Lime content leaves its frame. | Wrist makes contact, follows the outgoing image and relaxes. |
| 12–15 s · REACH | The image travels along a three-node audience diagram. The outer node returns to the first hand as the next idea. | Open hand and gaze anticipate the return. Last frame and first frame share the pose. |

Use one scoped GSAP timeline with stage labels and reversible seeks. Group transforms carry hands, strokes and optical parts. Moderate easing and a short recoil communicate physical contact. Stage selection displays a held pose. The pause control resumes the held time. The timeline rests outside the viewport and whenever the tab is hidden. Reduced motion exposes every still via stage selection. Busy/hidden and unmount paths disconnect observers and restore scoped styles.

## Responsive composition

Desktop uses a left-aligned poster and a right-hand animation cel with a fixed aspect ratio. Tablet keeps two columns where the headline fits. Narrow layouts stack copy, actions and the same optical cel, keeping a full-size transport and native vertical scroll. Studio controls use the same text on touch and desktop. No essential information depends on motion.