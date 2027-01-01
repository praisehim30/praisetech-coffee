import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Interactive 3D hero: two takeaway cups with branded sleeves, floating
 * coffee beans and rising steam. Drag to rotate, mouse-move parallax,
 * gentle auto-rotation. Respects prefers-reduced-motion and never blocks
 * page scrolling on touch devices (touch-action: pan-y).
 */
export default function Hero3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.4, 9.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xfff2df, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8b34b, 1.1);
    rim.position.set(-5, 2, -3);
    scene.add(rim);

    const sleeveTexture = (bg: string, ring: string) => {
      const c = document.createElement('canvas');
      c.width = 1024; c.height = 512;
      const g = c.getContext('2d')!;
      g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
      // dotted gold ring + wordmark, repeated so it reads from any angle
      for (const cx of [256, 768]) {
        g.strokeStyle = ring; g.lineWidth = 7;
        g.setLineDash([4, 14]);
        g.beginPath(); g.arc(cx, 218, 148, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        g.lineWidth = 3;
        g.beginPath(); g.arc(cx, 218, 128, 0, Math.PI * 2); g.stroke();
        g.fillStyle = '#f7ead2';
        g.textAlign = 'center';
        g.font = '600 44px Georgia, serif';
        g.fillText('Praisetech', cx, 205);
        g.font = '700 58px Georgia, serif';
        g.fillText('COFFEE', cx, 272);
        g.font = '400 30px Georgia, serif';
        g.fillStyle = ring;
        g.fillText('· est. for mornings ·', cx, 322);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      return tex;
    };

    const makeCup = (body: string, sleeveBg: string, lid: string) => {
      const cup = new THREE.Group();
      const bodyMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.92, 0.64, 2.5, 48, 1, true),
        new THREE.MeshStandardMaterial({ color: body, roughness: 0.55, side: THREE.DoubleSide }),
      );
      cup.add(bodyMesh);
      const bottom = new THREE.Mesh(
        new THREE.CircleGeometry(0.64, 48),
        new THREE.MeshStandardMaterial({ color: body, roughness: 0.7 }),
      );
      bottom.rotation.x = Math.PI / 2;
      bottom.position.y = -1.25;
      cup.add(bottom);
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.885, 0.78, 1.25, 48, 1, true),
        new THREE.MeshStandardMaterial({ map: sleeveTexture(sleeveBg, '#e8b34b'), roughness: 0.8, side: THREE.DoubleSide }),
      );
      sleeve.position.y = -0.12;
      sleeve.rotation.y = Math.PI / 2; // centre one wordmark on the front
      cup.add(sleeve);
      const lidMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.97, 0.94, 0.22, 48),
        new THREE.MeshStandardMaterial({ color: lid, roughness: 0.4 }),
      );
      lidMesh.position.y = 1.36;
      cup.add(lidMesh);
      const lidTop = new THREE.Mesh(
        new THREE.CylinderGeometry(0.78, 0.9, 0.16, 48),
        new THREE.MeshStandardMaterial({ color: lid, roughness: 0.4 }),
      );
      lidTop.position.y = 1.54;
      cup.add(lidTop);
      return cup;
    };

    const group = new THREE.Group();
    scene.add(group);

    const cupA = makeCup('#f4ead8', '#2e1a0e', '#241207');
    cupA.position.set(-1.05, -0.15, 0.35);
    cupA.rotation.z = 0.1;
    group.add(cupA);

    const cupB = makeCup('#c89b6a', '#3b2314', '#2e1a0e');
    cupB.position.set(1.15, 0.25, -0.45);
    cupB.rotation.z = -0.07;
    cupB.scale.setScalar(1.08);
    group.add(cupB);

    // Coffee beans: flattened ellipsoids scattered around the cups
    const beanGeo = new THREE.SphereGeometry(0.17, 20, 16);
    const beanMat = new THREE.MeshStandardMaterial({ color: '#5a3418', roughness: 0.45 });
    const beans: THREE.Mesh[] = [];
    const beanSeeds = [
      [-2.5, 1.7, 0.6], [-2.9, 0.2, -0.4], [-1.9, -1.9, 0.9], [0.1, 2.15, -0.7],
      [2.6, 1.5, 0.5], [2.95, -0.5, -0.2], [1.8, -2.0, 0.7], [-0.4, -2.25, -0.5],
      [0.4, 0.9, 1.5], [-3.1, 1.1, 1.1],
    ];
    beanSeeds.forEach(([x, y, z], i) => {
      const bean = new THREE.Mesh(beanGeo, beanMat);
      bean.scale.set(1, 0.72, 1.35);
      bean.position.set(x, y, z);
      bean.rotation.set(i * 0.7, i * 1.3, i * 0.4);
      bean.userData = { baseY: y, phase: i * 0.9 };
      group.add(bean);
      beans.push(bean);
    });

    // Steam: soft sprite particles rising from each lid
    const steamCanvas = document.createElement('canvas');
    steamCanvas.width = steamCanvas.height = 128;
    const sg = steamCanvas.getContext('2d')!;
    const grad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(255,250,240,0.85)');
    grad.addColorStop(1, 'rgba(255,250,240,0)');
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 128, 128);
    const steamTex = new THREE.CanvasTexture(steamCanvas);
    const steam: THREE.Sprite[] = [];
    for (let i = 0; i < 26; i++) {
      const mat = new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false });
      const s = new THREE.Sprite(mat);
      const fromA = i % 2 === 0;
      s.userData = {
        x: (fromA ? -1.05 : 1.15) + (Math.random() - 0.5) * 0.5,
        z: (fromA ? 0.35 : -0.45) + (Math.random() - 0.5) * 0.4,
        t: Math.random(),
        speed: 0.14 + Math.random() * 0.12,
        sway: Math.random() * Math.PI * 2,
      };
      group.add(s);
      steam.push(s);
    }

    // Soft ground shadow blob
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(2.6, 40),
      new THREE.MeshBasicMaterial({ color: 0x3b2314, transparent: true, opacity: 0.14 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -2.05;
    shadow.scale.set(1, 0.45, 1);
    group.add(shadow);

    let targetRotY = -0.25;
    let targetRotX = 0.04;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velocity = 0;

    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY; velocity = 0;
      el.style.cursor = 'grabbing';
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        targetRotY += dx * 0.012;
        targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.006, -0.35, 0.45);
        velocity = dx * 0.012;
      } else if (!reduced && e.pointerType === 'mouse') {
        const r = mount.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        targetRotY = -0.25 + nx * 0.38;
        targetRotX = 0.04 + ny * 0.16;
      }
    };
    const onUp = () => { dragging = false; el.style.cursor = 'grab'; };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    const resize = () => {
      const w = mount.clientWidth || 320;
      const h = mount.clientHeight || 320;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = w < 480 ? 11.4 : 9.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      if (!reduced) {
        if (!dragging) {
          targetRotY += velocity;
          velocity *= 0.95;
          targetRotY += 0.0016; // gentle auto-rotate
        }
        cupA.position.y = -0.15 + Math.sin(t * 1.1) * 0.07;
        cupB.position.y = 0.25 + Math.sin(t * 0.95 + 1.4) * 0.07;
        cupA.rotation.y = Math.sin(t * 0.4) * 0.14;
        cupB.rotation.y = Math.cos(t * 0.35) * 0.14;
        beans.forEach((b) => {
          b.position.y = b.userData.baseY + Math.sin(t * 1.3 + b.userData.phase) * 0.12;
          b.rotation.y += 0.008;
          b.rotation.x += 0.004;
        });
        steam.forEach((s) => {
          s.userData.t += s.userData.speed * 0.016 * 3.2;
          if (s.userData.t > 1) s.userData.t = 0;
          const k = s.userData.t;
          s.position.set(
            s.userData.x + Math.sin(t * 1.6 + s.userData.sway + k * 4) * 0.16 * k,
            1.75 + k * 1.7,
            s.userData.z,
          );
          const size = 0.35 + k * 0.95;
          s.scale.set(size, size, 1);
          (s.material as THREE.SpriteMaterial).opacity = Math.sin(k * Math.PI) * 0.4;
        });
      }
      group.rotation.y += (targetRotY - group.rotation.y) * 0.07;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.07;
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
      mount.removeChild(el);
    };
  }, []);

  return (
    <div className="hero3d" ref={mountRef} role="img"
      aria-label="Interactive 3D Praisetech Coffee takeaway cups with floating coffee beans and steam. Drag to rotate." />
  );
}
