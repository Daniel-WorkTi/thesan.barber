"use client";

import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";

type Three = typeof ThreeNS;
type RoomEnvCtor = typeof import("three/addons/environments/RoomEnvironment.js").RoomEnvironment;

// Cristal 3D de verdade (WebGL) do rodapé: bipirâmide facetada com reflexos de ambiente,
// núcleo verde luminoso e arestas finas. Gira, flutua e pausa fora da tela.
// O three.js (a maior biblioteca do site) só é baixado quando o rodapé está chegando perto,
// então não pesa na abertura da página.
const SIDES = 6;
const HEIGHT = 1.75; // meia-altura
const RADIUS = 0.92;

// Pedra lapidada: ponta, anel superior, cintura, anel inferior, ponta.
// Os anéis são desencontrados em meio passo => facetas triangulares como numa gema.
function gem(THREE: Three, h: number, r: number) {
  const ring = (y: number, radius: number, offset: number) =>
    Array.from({ length: SIDES }, (_, i) => {
      const a = ((i + offset) / SIDES) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
    });
  const top = new THREE.Vector3(0, h, 0);
  const bottom = new THREE.Vector3(0, -h, 0);
  const upper = ring(h * 0.34, r * 0.66, 0.5);
  const girdle = ring(0, r, 0);
  const lower = ring(-h * 0.34, r * 0.66, 0.5);

  const pos: number[] = [];
  const tri = (a: ThreeNS.Vector3, b: ThreeNS.Vector3, c: ThreeNS.Vector3) => pos.push(...a.toArray(), ...b.toArray(), ...c.toArray());
  for (let i = 0; i < SIDES; i++) {
    const n = (i + 1) % SIDES;
    tri(top, upper[n], upper[i]);
    tri(upper[i], upper[n], girdle[n]);
    tri(upper[i], girdle[n], girdle[i]);
    tri(lower[i], girdle[i], girdle[n]);
    tri(lower[i], girdle[n], lower[n]);
    tri(bottom, lower[i], lower[n]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals(); // não indexado => normais por face (facetas duras)

  // cada faceta com um tom de verde diferente (imita a refração interna da pedra)
  const dark = new THREE.Color(0x145c00);
  const lime = new THREE.Color(0xa8ff2a);
  const colors: number[] = [];
  const faces = pos.length / 9;
  for (let f = 0; f < faces; f++) {
    const k = 0.5 + 0.5 * Math.sin(f * 2.399 + 1.3); // distribuição fixa, sem Math.random
    const c = dark.clone().lerp(lime, 0.05 + 0.95 * Math.pow(k, 1.4));
    for (let v = 0; v < 3; v++) colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return g;
}

export default function Crystal3D({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cleanup: (() => void) | undefined;
    let disposed = false;

    // Sem WebGL (navegador antigo, modo de economia, contexto perdido): mostra o cristal em imagem
    const fallback = () => {
      if (host.querySelector(".crystal3d-fallback")) return;
      const img = document.createElement("img");
      img.src = "/images/brand/crystal.webp";
      img.alt = "";
      img.className = "crystal3d-fallback";
      host.appendChild(img);
    };
    const hasWebGL = () => {
      try {
        const c = document.createElement("canvas");
        const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
        // liberta já o contexto de teste para não ocupar um dos poucos contextos WebGL do browser
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        return !!gl;
      } catch {
        return false;
      }
    };

    let mod: [Three, RoomEnvCtor] | null = null;
    const boot = () => {
      if (disposed || !mod) return;
      try {
        cleanup = mount(mod[0], mod[1]);
      } catch {
        fallback();
      }
    };

    // Cria a cena só quando o rodapé estiver a ~800px de aparecer (three.js também só baixa aí)
    // Celular/tablet (toque): o mesmo cristal em animação pré-renderizada (folha de quadros do
    // próprio 3D). Preparar o 3D na placa de vídeo de um celular trava o scroll por uns
    // instantes quando o rodapé se aproxima; a folha de quadros não custa nada.
    if (window.matchMedia("(pointer: coarse)").matches) {
      host.classList.add("is-sprite");
      host.innerHTML =
        '<span class="crystal3d-sprite"><span class="crystal__sprite"><span class="crystal__row">' +
        '<img src="/images/brand/crystal-spin.webp" alt="" width="4032" height="560" loading="lazy" decoding="async">' +
        "</span></span></span>";
      return () => {
        host.innerHTML = "";
      };
    }

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        if (!hasWebGL()) return fallback();
        Promise.all([import("three"), import("three/addons/environments/RoomEnvironment.js")])
          .then(([THREE, { RoomEnvironment }]) => {
            mod = [THREE, RoomEnvironment];
            boot();
          })
          .catch(fallback);
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(host);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup?.();
    };

    function mount(THREE: Three, RoomEnvironment: RoomEnvCtor) {
      const host = hostRef.current!;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      // celular: resolução 1× (tela pequena, economiza GPU); PC: até 1,5×
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1 : 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping; // mantém o verde saturado
      renderer.toneMappingExposure = 1;
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      // O arranque pesado (reflexo de ambiente + preparar os shaders da GPU) é feito em etapas,
      // nos momentos livres do navegador, para não travar o scroll quando o rodapé se aproxima.
      let dead = false;
      let envTex: ThreeNS.Texture | null = null;
      const idle = (fn: () => void) =>
        "requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 60);

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      camera.position.set(0, 0.35, 8.2);
      camera.lookAt(0, 0, 0);

      const geo = gem(THREE, HEIGHT, RADIUS);
      const shell = new THREE.Mesh(
        geo,
        new THREE.MeshPhysicalMaterial({
          vertexColors: true,
          emissive: 0x0a2a00,
          emissiveIntensity: 0.12,
          metalness: 0.2,
          roughness: 0.03,
          clearcoat: 1,
          clearcoatRoughness: 0.02,
          envMapIntensity: 1.1,
          flatShading: true,
        }),
      );

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: 0xe4ffa8, transparent: true, opacity: 0.4 }),
      );

      const crystal = new THREE.Group();
      crystal.add(shell, edges);
      crystal.rotation.x = 0.12;
      scene.add(crystal);

      // luz forte de um lado e verde no contorno do outro => facetas claras/escuras
      const key = new THREE.DirectionalLight(0xffffff, 3.6);
      key.position.set(-4, 5, 4);
      const rim = new THREE.PointLight(0xb4ff3c, 25, 12);
      rim.position.set(3, -1.5, 2);
      scene.add(key, rim);

      const resize = () => {
        const { width, height } = host.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const clock = new THREE.Clock();
      let raf = 0;
      let visible = false;

      const frame = () => {
        const t = clock.getElapsedTime();
        crystal.rotation.y = t * 0.7;
        crystal.position.y = Math.sin(t * 1.4) * 0.1;
        crystal.rotation.z = Math.sin(t * 0.5) * 0.05;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };

      const start = () => {
        if (raf || reduced) return;
        clock.start();
        raf = requestAnimationFrame(frame);
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
      };

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      });

      // etapa 1: reflexo de ambiente (gerado uma vez; o gerador e a cena auxiliar são liberados já)
      idle(() => {
        if (dead) return;
        const pmrem = new THREE.PMREMGenerator(renderer);
        const room = new RoomEnvironment();
        envTex = pmrem.fromScene(room, 0.03).texture;
        scene.environment = envTex;
        pmrem.dispose();
        room.dispose();
        // etapa 2: prepara os shaders sem bloquear (compilação paralela quando o navegador suporta)
        idle(() => {
          if (dead) return;
          renderer
            .compileAsync(scene, camera)
            .catch(() => {})
            .then(() => {
              if (dead) return;
              if (reduced) {
                crystal.rotation.y = 0.5;
                renderer.render(scene, camera);
              }
              io.observe(host); // só agora começa a animar
            });
        });
      });

      const onVisibility = () => (document.hidden || !visible ? stop() : start());
      document.addEventListener("visibilitychange", onVisibility);

      // Contexto WebGL perdido (GPU reiniciada, muitas abas): para e mostra a imagem; se o
      // navegador devolver o contexto, recria a cena do zero.
      const canvas = renderer.domElement;
      const onLost = (e: Event) => {
        e.preventDefault();
        stop();
        fallback();
      };
      const onRestored = () => {
        host.querySelector(".crystal3d-fallback")?.remove();
        cleanup?.();
        boot();
      };
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", onRestored);

      return () => {
        dead = true;
        stop();
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        scene.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
            o.geometry.dispose();
            (o.material as ThreeNS.Material).dispose();
          }
        });
        envTex?.dispose();
        renderer.dispose();
        renderer.forceContextLoss(); // devolve o contexto ao navegador na hora
        canvas.remove();
      };
    }
  }, []);

  return <div ref={hostRef} className={className} aria-hidden />;
}
