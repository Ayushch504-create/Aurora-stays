import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/** Loads the supplied Aurora GLB directly into Three.js (not a pre-rendered GIF). */
export default function VillaViewer({ onProgress, onReady, onError }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return undefined;

    let disposed = false;
    let animationFrame = 0;
    let model;
    let resizeObserver;

    const scene = new THREE.Scene();
    scene.background = null;
    scene.fog = new THREE.Fog('#eee9df', 42, 100);

    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 180);
    camera.position.set(16, 9, 19);

    // WebGL is not available in every browser/GPU configuration. Keep the
    // React page alive and let the styled preview image act as a fallback.
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (error) {
      console.error('WebGL is unavailable; showing the villa preview image instead:', error);
      onError?.(error);
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'villa-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D view of the Aurora Signature Villa. Drag to rotate.');
    host.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfffbf2, 0x8d897d, 2.25));

    const keyLight = new THREE.DirectionalLight(0xffe7c8, 3.4);
    keyLight.position.set(12, 18, 11);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -20;
    keyLight.shadow.camera.right = 20;
    keyLight.shadow.camera.top = 20;
    keyLight.shadow.camera.bottom = -20;
    keyLight.shadow.bias = -0.00015;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6eee5, 1.55);
    fillLight.position.set(-14, 8, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf2d7aa, 1.8);
    rimLight.position.set(2, 11, -17);
    scene.add(rimLight);

    // A subtle studio ground anchors the real GLB model in the scene.
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.MeshStandardMaterial({ color: '#dcd4c5', roughness: 0.92, metalness: 0.02 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3.58;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.42;
    controls.minPolarAngle = 0.48;
    controls.maxPolarAngle = 1.48;
    controls.target.set(0, 0, 0);

    const resize = () => {
      if (disposed) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    if ('ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    const loader = new GLTFLoader();
    loader.load(
      '/models/aurora-signature-villa.glb',
      (gltf) => {
        if (disposed) return;
        model = gltf.scene;
        model.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        const size = bounds.getSize(new THREE.Vector3());
        model.position.sub(center);
        model.traverse((node) => {
          if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
            if (node.material) {
              const materials = Array.isArray(node.material) ? node.material : [node.material];
              materials.forEach((material) => {
                if (material.map) material.map.colorSpace = THREE.SRGBColorSpace;
                if (material.transparent) material.depthWrite = false;
                material.needsUpdate = true;
              });
            }
          }
        });
        scene.add(model);

        const maxDim = Math.max(size.x, size.y, size.z);
        const distance = maxDim * 0.76;
        camera.position.set(distance * 0.76, distance * 0.43 + 1.15, distance * 0.91);
        camera.near = Math.max(0.1, maxDim / 100);
        camera.far = maxDim * 15;
        camera.updateProjectionMatrix();
        controls.target.set(0, 0.85, 0);
        controls.update();
        onProgress?.(100);
        onReady?.();
      },
      (event) => {
        if (event.lengthComputable && event.total > 0) {
          onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        } else {
          onProgress?.((value) => Math.min(94, value + 3));
        }
      },
      (error) => {
        if (disposed) return;
        console.error('Could not load Aurora villa GLB:', error);
        onError?.(error);
      }
    );

    const render = () => {
      if (disposed) return;
      animationFrame = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      controls.dispose();
      if (model) {
        model.traverse((node) => {
          if (node.isMesh) {
            node.geometry?.dispose();
            const mats = Array.isArray(node.material) ? node.material : [node.material];
            mats?.forEach((mat) => mat?.dispose());
          }
        });
      }
      ground.geometry.dispose();
      ground.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onProgress, onReady, onError]);

  return <div className="villa-viewer" ref={mountRef} />;
}
