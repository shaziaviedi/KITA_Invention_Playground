import { Component, Suspense, type ReactNode } from "react";
import { palette } from "../../styles/palette";
import { Canvas } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
class SceneBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="scene-fallback">
        <strong>The 3D workspace couldn’t load.</strong>
        <p>
          Try a browser with WebGL enabled. Your project data is preserved. You
          can still use the parts library and editing controls.
        </p>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function SceneCanvas({
  children,
  zoom = 50,
  position = [10, 10, 12],
  label,
  onMiss,
}: {
  children: ReactNode;
  zoom?: number;
  position?: [number, number, number];
  label: string;
  onMiss?: () => void;
}) {
  return (
    <SceneBoundary>
      <Canvas
        shadows
        dpr={[1, 1.75]}
        onPointerMissed={onMiss}
        role="img"
        aria-label={label}
        fallback={
          <div className="scene-fallback">
            This 3D view needs WebGL. Please enable hardware acceleration in
            your browser.
          </div>
        }
      >
        <OrthographicCamera
          makeDefault
          position={position}
          zoom={zoom}
          near={0.1}
          far={150}
          onUpdate={(camera) => camera.lookAt(0, 0, 0)}
        />
        <ambientLight intensity={1.5} />
        <hemisphereLight args={[palette["off-white"], palette.violet, 1.3]} />
        <directionalLight
          castShadow
          position={[-5, 12, 5]}
          intensity={3}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.001}
        />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
