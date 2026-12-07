import { PartAssets } from "./PartAssets";
import { Component, Suspense, type ReactNode } from "react";
import { palette } from "../../styles/palette";
import { Canvas } from "@react-three/fiber";
import { OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
class SceneBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed
      ? (this.props.fallback ?? (
          <div className="scene-fallback">
            <strong>The 3D workspace couldn’t load.</strong>
            <p>
              Try a browser with WebGL enabled. Your project data is preserved.
              You can still use the parts library and editing controls.
            </p>
          </div>
        ))
      : this.props.children;
  }
}
export function SceneCanvas({
  children,
  zoom = 50,
  position = [10, 10, 12],
  label,
  onMiss,
  projection = "orthographic",
  fov = 48,
  far = 150,
  quality = "full",
  renderMode = "always",
  sceneRadius = 18,
  lighting = "studio",
  fallback,
}: {
  children: ReactNode;
  zoom?: number;
  position?: [number, number, number];
  label: string;
  fallback?: ReactNode;
  onMiss?: () => void;
  projection?: "orthographic" | "perspective";
  fov?: number;
  far?: number;
  quality?: "full" | "preview";
  renderMode?: "always" | "demand";
  sceneRadius?: number;
  lighting?: "studio" | "daylight";
}) {
  return (
    <SceneBoundary fallback={fallback}>
      <Canvas
        shadows={quality === "full"}
        frameloop={renderMode}
        dpr={quality === "preview" ? 1 : [1, 1.5]}
        onPointerMissed={onMiss}
        role="img"
        aria-label={label}
        fallback={
          fallback ?? (
            <div className="scene-fallback">
              This 3D view needs WebGL. Please enable hardware acceleration in
              your browser.
            </div>
          )
        }
      >
        {projection === "orthographic" ? (
          <OrthographicCamera
            makeDefault
            position={position}
            zoom={zoom}
            near={0.1}
            far={far}
            onUpdate={(camera) => camera.lookAt(0, 0, 0)}
          />
        ) : (
          <PerspectiveCamera
            makeDefault
            position={position}
            fov={fov}
            near={0.1}
            far={far}
            onUpdate={(camera) => camera.lookAt(0, 0, 0)}
          />
        )}
        <ambientLight intensity={lighting === "daylight" ? 0.6 : 1.5} />
        <hemisphereLight
          args={[
            lighting === "daylight"
              ? palette["ocean-sky"]
              : palette["off-white"],
            lighting === "daylight" ? palette.jade : palette.violet,
            lighting === "daylight" ? 0.85 : 1.3,
          ]}
        />
        <directionalLight
          castShadow
          position={
            lighting === "daylight"
              ? [-sceneRadius * 0.65, sceneRadius * 0.95, -sceneRadius * 0.45]
              : [-5, 12, 5]
          }
          intensity={lighting === "daylight" ? 1.8 : 3}
          color={palette["off-white"]}
          shadow-mapSize={sceneRadius > 20 ? [2048, 2048] : [1024, 1024]}
          shadow-camera-left={-sceneRadius}
          shadow-camera-right={sceneRadius}
          shadow-camera-top={sceneRadius}
          shadow-camera-bottom={-sceneRadius}
          shadow-camera-far={sceneRadius * 6}
          shadow-bias={-0.001}
        />
        <Suspense fallback={null}>
          <PartAssets>{children}</PartAssets>
        </Suspense>
      </Canvas>
    </SceneBoundary>
  );
}
