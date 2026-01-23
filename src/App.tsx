import { useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import ModelViewer from './components/ModelViewer'
import { apiService, Target } from './services/api'

function App() {
  const [target, setTarget] = useState<Target | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load Ceres (id = 1)
    apiService.getTarget(1)
      .then((data) => {
        setTarget(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load target:', err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Dark blue/purple gradient background
  const backgroundGradient = 'linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 50%, #16213e 100%)';

  if (loading) {
    return (
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        background: backgroundGradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: '18px'
      }}>
        Loading Ceres model...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        background: backgroundGradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#ff6b6b',
        fontSize: '18px'
      }}>
        Error: {error}
      </div>
    );
  }

  if (!target) {
    return null;
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: backgroundGradient }}>
      <Canvas
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <ModelViewer target={target} />
      </Canvas>
    </div>
  )
}

export default App
