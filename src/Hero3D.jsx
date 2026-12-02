import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Procedural 3D building that "constructs" itself floor by floor. Drag to rotate.
export default function Hero3D() {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    camera.position.set(9, 6.5, 11)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    el.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xfff4e6, 0xb48a64, 0.9))
    const sun = new THREE.DirectionalLight(0xffffff, 1.6)
    sun.position.set(8, 14, 6)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 })
    scene.add(sun)

    const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o })
    const M = {
      ground: mat(0xf1e4d3), slab: mat(0xd9d4cc), col: mat(0xb9b2a8), brick: mat(0xc2410c, { roughness: 0.9 }),
      glass: mat(0x7cc3e6, { transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.3 }),
      roof: mat(0x7c2d12), steel: mat(0x555b63, { metalness: 0.6, roughness: 0.4 }), crane: mat(0xf5b301),
    }
    const box = (w, h, d, m, x, y, z, parent) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b
    }

    const ground = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 0.3, 64), M.ground)
    ground.position.y = -0.15; ground.receiveShadow = true; scene.add(ground)
    const grid = new THREE.GridHelper(15, 15, 0xc9b79c, 0xe0d2bd); grid.position.y = 0.01; scene.add(grid)

    // Building: 4 floors, each a group so it can "rise" in sequence.
    const W = 4.4, D = 3.2, H = 1.25, floors = []
    for (let f = 0; f < 4; f++) {
      const g = new THREE.Group()
      g.position.y = f * H
      box(W, 0.14, D, M.slab, 0, 0, 0, g)
      for (const x of [-W / 2 + 0.12, 0, W / 2 - 0.12]) for (const z of [-D / 2 + 0.12, D / 2 - 0.12])
        box(0.16, H - 0.14, 0.16, M.col, x, H / 2, z, g)
      // walls: brick on lower two floors, glass above
      const wm = f < 2 ? M.brick : M.glass
      box(W - 0.2, H - 0.3, 0.06, wm, 0, H / 2, D / 2 - 0.12, g)
      box(W - 0.2, H - 0.3, 0.06, wm, 0, H / 2, -D / 2 + 0.12, g)
      box(0.06, H - 0.3, D - 0.2, wm, W / 2 - 0.12, H / 2, 0, g)
      box(0.06, H - 0.3, D - 0.2, wm, -W / 2 + 0.12, H / 2, 0, g)
      if (f < 2) for (const x of [-1.2, 0, 1.2]) box(0.6, 0.5, 0.08, M.glass, x, H / 2, D / 2 - 0.1, g)
      g.userData.t0 = 0.35 + f * 0.55
      floors.push(g); scene.add(g)
    }
    const roof = new THREE.Group(); roof.position.y = 4 * H
    box(W + 0.3, 0.16, D + 0.3, M.roof, 0, 0.08, 0, roof)
    box(1, 0.5, 0.8, M.slab, -1.2, 0.4, 0.3, roof)
    roof.userData.t0 = 0.35 + 4 * 0.55; floors.push(roof); scene.add(roof)

    // Tower crane
    const crane = new THREE.Group(); crane.position.set(3.6, 0, -2.6)
    box(0.22, 7.2, 0.22, M.crane, 0, 3.6, 0, crane)
    const arm = new THREE.Group(); arm.position.y = 7.2; crane.add(arm)
    box(5.2, 0.18, 0.18, M.crane, -1.4, 0, 0, arm)
    box(0.9, 0.5, 0.5, M.steel, 1.4, -0.1, 0, arm)
    const hook = box(0.02, 1.6, 0.02, M.steel, -3, -0.9, 0, arm)
    box(0.5, 0.35, 0.5, M.brick, -3, -1.85, 0, arm)
    scene.add(crane)

    const controls = new OrbitControls(camera, renderer.domElement)
    Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, minPolarAngle: 0.7, maxPolarAngle: 1.45,
      autoRotate: !reduce, autoRotateSpeed: 1.1 })
    controls.target.set(0, 2.6, 0)

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    const clock = new THREE.Clock()
    let raf, visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 }); io.observe(el)
    const ease = (t) => 1 - Math.pow(1 - t, 3)
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const t = clock.getElapsedTime()
      for (const g of floors) {
        const k = reduce ? 1 : ease(Math.min(1, Math.max(0, (t - g.userData.t0) / 0.7)))
        g.scale.y = Math.max(k, 0.001); g.visible = k > 0.001
        g.children.forEach((c) => { c.castShadow = true })
      }
      if (!reduce) { arm.rotation.y = Math.sin(t * 0.3) * 0.5; hook.position.y = -0.9 + Math.sin(t * 0.9) * 0.15 }
      controls.update()
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose()
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose() })
      Object.values(M).forEach((m) => m.dispose())
      renderer.dispose(); renderer.domElement.remove()
    }
  }, [])

  return <div className="hero3d" ref={ref} role="img" aria-label="Interactive 3D model of a building under construction. Drag to rotate." />
}
