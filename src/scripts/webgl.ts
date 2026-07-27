import * as THREE from 'three';

type Cleanup = () => void;

export const initWebGLHero = async (canvas: HTMLCanvasElement): Promise<Cleanup> => {
  const host = canvas.parentElement;
  if (!host) return () => {};

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
  } catch {
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const geometry = new THREE.PlaneGeometry(2, 2, 32, 32);
  const pointer = new THREE.Vector2(0.68, 0.47);
  const velocity = new THREE.Vector2();
  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uPointer: { value: pointer },
      uVelocity: { value: velocity },
      uAspect: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform vec2 uPointer;
      uniform vec2 uVelocity;
      void main() {
        vUv = uv;
        vec3 p = position;
        float d = distance(uv, uPointer);
        p.z += smoothstep(.7, 0., d) * (.06 + length(uVelocity) * .04);
        p.x += uVelocity.x * smoothstep(.7, 0., d) * .035;
        p.y -= uVelocity.y * smoothstep(.7, 0., d) * .035;
        gl_Position = vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uPointer;
      uniform vec2 uVelocity;
      uniform float uAspect;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      void main() {
        vec2 uv = vUv;
        vec2 p = uv - uPointer;
        p.x *= uAspect;
        float field = exp(-dot(p, p) * 7.0);
        float ring = smoothstep(.23, .01, abs(length(p) - .24 - length(uVelocity) * .025));
        float grain = hash(floor(uv * vec2(1100.0, 700.0))) * .045;
        vec3 charcoal = vec3(.035, .035, .035);
        vec3 warm = vec3(1.0, .19, .035);
        vec3 umber = vec3(.24, .105, .055);
        vec3 color = mix(charcoal, umber, field);
        color = mix(color, warm, ring * .76 + field * .18);
        color += grain;
        gl_FragColor = vec4(color, .98);
      }
    `,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  let visible = true;
  let frame = 0;
  let lastX = pointer.x;
  let lastY = pointer.y;

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (width <= 0 || height <= 0) return;
    renderer.setSize(width, height, false);
    material.uniforms.uAspect!.value = width / height;
    render();
  };

  const render = () => {
    if (!visible || document.hidden) return;
    renderer.render(scene, camera);
    canvas.classList.add('is-ready');
  };

  const settle = () => {
    velocity.multiplyScalar(0.82);
    render();
    if (velocity.lengthSq() > 0.00001) frame = requestAnimationFrame(settle);
    else frame = 0;
  };

  const handlePointer = (event: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = 1 - (event.clientY - rect.top) / rect.height;
    velocity.set(x - lastX, y - lastY);
    pointer.set(x, y);
    lastX = x;
    lastY = y;
    render();
    if (!frame) frame = requestAnimationFrame(settle);
  };

  const handleScroll = () => {
    velocity.y = Math.max(-0.08, Math.min(0.08, window.scrollY * 0.00004));
    render();
    if (!frame) frame = requestAnimationFrame(settle);
  };

  const handleVisibility = () => {
    if (!document.hidden) render();
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) render();
  });
  observer.observe(host);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  window.addEventListener('pointermove', handlePointer, { passive: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('visibilitychange', handleVisibility);
  resize();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    resizeObserver.disconnect();
    window.removeEventListener('pointermove', handlePointer);
    window.removeEventListener('scroll', handleScroll);
    document.removeEventListener('visibilitychange', handleVisibility);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    scene.clear();
    canvas.classList.remove('is-ready');
  };
};
