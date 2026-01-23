import { Suspense, useRef, useEffect, useState } from 'react';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader';
import * as THREE from 'three';
import { Target } from '../services/api';

interface ModelViewerProps {
  target: Target;
}

function Model({ target }: { target: Target }) {
  const groupRef = useRef<THREE.Group>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    setIsLoading(true);
    
    const loadModel = async () => {
      try {
        if (target.materialPath) {
          // Load with materials
          const mtlLoader = new MTLLoader();
          const materials = await new Promise<MTLLoader.MaterialCreator>((resolve, reject) => {
            mtlLoader.load(
              target.materialPath!,
              (materials) => {
                materials.preload();
                resolve(materials);
              },
              undefined,
              reject
            );
          });

          const objLoader = new OBJLoader();
          objLoader.setMaterials(materials);
          
          const object = await new Promise<THREE.Group>((resolve, reject) => {
            objLoader.load(
              target.modelPath,
              resolve,
              undefined,
              reject
            );
          });

          // Set double-sided materials
          object.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              if (child.material instanceof THREE.Material) {
                child.material.side = THREE.DoubleSide;
              }
            }
          });

          setModel(object);
        } else {
          // Load without materials
          const objLoader = new OBJLoader();
          const object = await new Promise<THREE.Group>((resolve, reject) => {
            objLoader.load(
              target.modelPath,
              resolve,
              undefined,
              reject
            );
          });

          // Apply default material
          object.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = new THREE.MeshStandardMaterial({
                color: 0x888888,
                roughness: 0.7,
                metalness: 0.3,
                side: THREE.DoubleSide,
              });
            }
          });

          setModel(object);
        }
      } catch (error) {
        console.error('Failed to load model:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadModel();
  }, [target]);

  // Calculate bounding box and center/scale the model
  useEffect(() => {
    if (model) {
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      
      // Scale to fit in viewport (target size ~3-4 units)
      const newScale = 3.5 / maxDim;
      setScale(newScale);
      
      // Center the model
      setPosition([-center.x * newScale, -center.y * newScale, -center.z * newScale]);
    }
  }, [model]);

  if (isLoading) {
    return null; // Or return a loading indicator
  }

  if (!model) {
    return null;
  }

  return (
    <group ref={groupRef} scale={scale} position={position}>
      <primitive object={model} />
    </group>
  );
}

export default function ModelViewer({ target }: ModelViewerProps) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={75} />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={0.4} />
      <Suspense fallback={null}>
        <Model target={target} />
      </Suspense>
      <OrbitControls
        enablePan={false}
        minDistance={2}
        maxDistance={20}
        autoRotate={false}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  );
}
