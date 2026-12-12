import gsap from 'gsap'

export const stages = ['Script', 'Shoot', 'Edit', 'Post', 'Reach'] as const
export const stillTimes = [1.85, 4.85, 7.68, 10.95, 13.4]
export const motion = { settle: 'power3.out', travel: 'power2.inOut', contact: 'back.out(1.12)' }

type Wrist = [number, number, number]
type Elbow = [number, number, number, number]
const joints = { left: [178, 222, 115, 217], right: [369, 208, 434, 180] }

export function buildSparkTimeline(onStage: (stage: number) => void) {
  let currentStage = -1
  const tl = gsap.timeline({
    paused: true, repeat: -1,
    defaults: { duration: 0.48, ease: motion.travel },
    onUpdate() {
      const next = Math.min(4, Math.floor(tl.time() / 3))
      if (next !== currentStage) {
        currentStage = next
        onStage(next)
      }
    },
  })

  function reach(side: 'left' | 'right', wrist: Wrist, elbow: Elbow, at: number, duration = 0.48) {
    const [shoulderX, shoulderY, baseX, baseY] = joints[side]
    const [x, y, angle] = wrist
    const [cx1, cy1, cx2, cy2] = elbow
    tl.to('.sp-' + side + '-arm', {
      attr: { d: `M${shoulderX} ${shoulderY}C${cx1} ${cy1} ${cx2} ${cy2} ${x} ${y}` }, duration,
    }, at)
    tl.to('.sp-' + side + '-hand', {
      x: x - baseX, y: y - baseY, rotation: angle,
      duration,
    }, at)
  }
  function gaze(x: number, y: number, at: number) {
    tl.to('.sp-pupil', { x, y, duration: 0.32, ease: motion.settle }, at)
  }
  function blink(at: number) {
    tl.to('.sp-eye', { scaleY: 0.08, svgOrigin: '209 211', yoyo: true, repeat: 1, duration: 0.085 }, at)
  }
  function changeDrawing(from: string, to: string, at: number) {
    tl.to(from, { opacity: 0, duration: 0.27 }, at)
    tl.to(to, { opacity: 1, duration: 0.32 }, at + 0.11)
  }

  // Set pivots on the neutral rig once. Recalculating world-space pivots after
  // each reach would move the origin relative to the already-rotated hand.
  gsap.set('.sp-left-hand', { svgOrigin: '115 217' })
  gsap.set('.sp-right-hand', { svgOrigin: '434 180' })

  stages.forEach((stage, index) => tl.addLabel(stage.toLowerCase(), index * 3))
  tl.set('.sp-write, .sp-upload, .sp-wire', { attr: { 'stroke-dashoffset': 1 } }, 0)

  // Catch, transfer the idea to the board, then trace the marks with the pencil.
  gaze(-12, -5, 0)
  reach('left', [117, 203, -8], [147, 252, 127, 245], 0.05)
  tl.to('.sp-idea', { x: 8, y: 22, scale: 0.72, svgOrigin: '104 162', duration: 0.48 }, 0)
  tl.to('.sp-idea', { x: 67, y: -65, scale: 0.78, duration: 0.38, ease: 'power2.out' }, 0.62)
  tl.to('.sp-idea', { x: 326, y: -44, scale: 0.38, opacity: 0, duration: 0.55, ease: 'power2.in' }, 1)
  reach('left', [130, 192, 23], [144, 245, 111, 233], 0.59)
  gaze(5, -4, 0.8)
  reach('right', [431, 184, -7], [415, 243, 403, 209], 0.92)
  reach('right', [450, 185, 0], [426, 238, 419, 204], 1.42, 0.44)
  reach('right', [440, 191, -5], [424, 245, 414, 211], 1.92, 0.24)
  reach('right', [452, 193, 1], [433, 244, 418, 210], 2.16, 0.3)
  tl.to('.sp-write', { attr: { 'stroke-dashoffset': 0 }, duration: 1.12 }, 1.24)

  // The shell is the camera. Its left hand braces the barrel and the right presses its button.
  changeDrawing('.sp-script', '.sp-shoot', 2.84)
  tl.to('.sp-pencil', { scale: 0.2, opacity: 0, svgOrigin: '0 0', duration: 0.26 }, 2.75)
  reach('left', [166, 239, 60], [128, 271, 130, 267], 2.88, 0.68)
  reach('right', [308, 98, -96], [443, 194, 401, 79], 2.94, 0.77)
  gaze(-1, 0, 3.38)
  tl.to('.sp-panel', { rotation: -9, svgOrigin: '461 127', y: 1 }, 3)
  tl.fromTo('.sp-focus', { scale: 1.36, transformOrigin: '50% 50%' }, { scale: 0.82, duration: 0.72, immediateRender: false }, 3.5)
  tl.to('.sp-lens', { rotation: 27, svgOrigin: '209 211', duration: 0.68 }, 3.62)
  reach('right', [308, 105, -84], [443, 191, 397, 87], 4.46, 0.16)
  tl.to('.sp-shutter', { y: 2.8, duration: 0.12, repeat: 1, yoyo: true }, 4.49)
  blink(4.5)
  tl.to('.sp-shoot', { opacity: 0.25, yoyo: true, repeat: 1, duration: 0.1 }, 4.5)
  reach('right', [313, 97, -95], [443, 191, 394, 77], 4.72, 0.3)

  // Lower the captured frame into reach. Scrub the clip with the working glove.
  changeDrawing('.sp-shoot', '.sp-edit', 5.84)
  tl.to('.sp-panel', { x: 0, y: 36, rotation: -15, duration: 0.64 }, 5.85)
  reach('right', [432, 182, -24], [429, 241, 402, 210], 5.9, 0.72)
  reach('left', [126, 218, -13], [150, 261, 127, 251], 6.02, 0.58)
  gaze(6, 7, 6.05)
  reach('right', [472, 179, -12], [454, 250, 439, 191], 6.85, 1.02)
  tl.to('.sp-clip', { x: 17, duration: 0.9 }, 6.86)
  tl.to('.sp-playhead', { x: 67, duration: 1.48, ease: 'none' }, 7.04)
  blink(8.32)

  // The same board narrows into the publishing frame. Compress and release at contact.
  changeDrawing('.sp-edit', '.sp-post', 8.82)
  tl.to('.sp-panel', { x: -9, y: 14, scaleX: 0.65, scaleY: 1.32, rotation: -9, duration: 0.65 }, 8.84)
  reach('right', [460, 184, -38], [417, 240, 432, 211], 9, 0.55)
  reach('right', [452, 163, -45], [420, 233, 432, 184], 9.65, 0.26)
  reach('right', [450, 175, -26], [414, 236, 425, 200], 9.96, 0.37)
  tl.to('.sp-upload', { attr: { 'stroke-dashoffset': 0 }, duration: 0.92 }, 9.95)
  gaze(6, -4, 10.48)
  tl.to('.sp-panel', { y: -1, scaleX: 0.58, scaleY: 1.15, duration: 0.33 }, 11.05)

  // The published frame becomes an audience node. Its return arc closes the cycle.
  tl.to('.sp-panel', { x: -47, y: 15, scaleX: 0.12, scaleY: 0.15, duration: 0.56 }, 11.54)
  tl.to('.sp-panel', { opacity: 0, duration: 0.22 }, 12)
  tl.to('.sp-network', { opacity: 1, duration: 0.48 }, 11.88)
  tl.to('.sp-wire', { attr: { 'stroke-dashoffset': 0 }, duration: 0.96 }, 11.96)
  reach('right', [418, 154, -42], [424, 218, 410, 182], 11.73, 0.68)
  reach('left', [116, 205, -12], [145, 249, 124, 248], 12.28)
  gaze(7, -7, 12.12)
  tl.set('.sp-idea', { x: 374, y: -106, scale: 0.48, opacity: 0 }, 12.26)
  tl.to('.sp-idea', { opacity: 1, duration: 0.4 }, 12.38)
  tl.to('.sp-idea', { x: 209, y: -119, scale: 0.65, duration: 0.65, ease: 'sine.inOut' }, 13.4)
  tl.to('.sp-idea', { x: 0, y: 0, scale: 1, duration: 0.88, ease: 'sine.inOut' }, 14.05)
  tl.to('.sp-network', { opacity: 0, duration: 0.46 }, 13.82)
  gaze(0, 0, 14.26)
  tl.set('.sp-panel', { x: 0, y: 0, scale: 0.88, rotation: 0 }, 14.04)
  tl.set('.sp-post', { opacity: 0 }, 14.04)
  tl.set('.sp-script', { opacity: 1 }, 14.04)
  tl.set('.sp-write', { attr: { 'stroke-dashoffset': 1 } }, 14.04)
  tl.to('.sp-panel', { scale: 1, opacity: 1, duration: 0.63 }, 14.13)
  tl.to('.sp-pencil', { scale: 1, opacity: 1, duration: 0.48 }, 14.46)
  tl.to('.sp-lens', { rotation: 0, duration: 0.42 }, 14.38)
  reach('right', [434, 180, 0], [428, 242, 412, 190], 14.16, 0.7)
  reach('left', [115, 217, 0], [143, 250, 122, 256], 14.26, 0.57)
  tl.to({}, { duration: 0.05 }, 14.95)
  return tl
}