import { useState, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, useGLTF, useAnimations } from "@react-three/drei";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import * as THREE from "three";

function CharacterModel() {
  const group = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(
    "https://unpkg.com/three@0.160.0/examples/models/gltf/RobotExpressive.glb"
  );
  const { actions, names } = useAnimations(animations, group);

  // Play idle animation on load
  useState(() => {
    if (actions['Idle']) {
      actions['Idle']?.play();
    }
  });

  const playAnimation = (name: string) => {
    // Fade out all other animations
    names.forEach((animName) => {
      if (animName !== name) {
        actions[animName]?.fadeOut(0.5);
      }
    });
    // Play selected animation
    actions[name]?.reset().fadeIn(0.5).play();
  };

  const stopAll = () => {
    names.forEach((name) => {
      actions[name]?.stop();
    });
  };

  // Expose controls to parent
  (window as any).playAnimation = playAnimation;
  (window as any).stopAll = stopAll;

  return <primitive ref={group} object={scene} />;
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} />
      <meshPhongMaterial color="#999999" depthWrite={false} />
    </mesh>
  );
}

const CharacterAnimation = () => {
  const handlePlayWalk = () => {
    (window as any).playAnimation?.('Walking');
  };

  const handlePlayIdle = () => {
    (window as any).playAnimation?.('Idle');
  };

  const handleStopAll = () => {
    (window as any).stopAll?.();
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="fixed top-0 w-full z-50 glass-card border-0 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-xl font-display font-bold gradient-text">3D Character Animation</h1>
          <div className="w-24"></div>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-6">
        <div className="container mx-auto max-w-6xl">
          <Card className="glass-card p-6 border-white/10 mb-6">
            <div className="flex flex-wrap gap-3 justify-center">
              <Button
                onClick={handlePlayWalk}
                className="bg-gradient-primary hover:scale-105 transition-transform"
              >
                Walk
              </Button>
              <Button
                onClick={handlePlayIdle}
                className="bg-gradient-primary hover:scale-105 transition-transform"
              >
                Idle
              </Button>
              <Button
                onClick={handleStopAll}
                variant="destructive"
                className="hover:scale-105 transition-transform"
              >
                Stop All
              </Button>
            </div>
          </Card>

          <Card className="glass-card p-0 border-white/10 overflow-hidden">
            <div style={{ width: "100%", height: "70vh" }}>
              <Canvas
                camera={{ position: [2, 5, 10], fov: 50 }}
                shadows
                style={{ background: "#eeeeee" }}
              >
                <color attach="background" args={["#eeeeee"]} />
                <fog attach="fog" args={["#eeeeee", 20, 100]} />

                {/* Lighting */}
                <hemisphereLight
                  args={["#ffffff", "#444444", 3]}
                  position={[0, 20, 0]}
                />
                <directionalLight
                  args={["#ffffff", 3]}
                  position={[0, 20, 10]}
                  castShadow
                />

                {/* Scene */}
                <Ground />
                <CharacterModel />

                {/* Controls */}
                <OrbitControls target={[0, 1, 0]} />
              </Canvas>
            </div>
          </Card>

          <Card className="glass-card p-6 border-white/10 mt-6">
            <h2 className="text-lg font-display font-bold mb-3">About This Demo</h2>
            <p className="text-muted-foreground mb-2">
              This interactive 3D character animation demo uses Three.js and React Three Fiber.
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>Click and drag to rotate the camera</li>
              <li>Scroll to zoom in and out</li>
              <li>Use the buttons above to control character animations</li>
              <li>Model: RobotExpressive from Three.js examples</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CharacterAnimation;
