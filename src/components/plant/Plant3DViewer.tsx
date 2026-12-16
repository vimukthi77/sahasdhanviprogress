"use client";

import React, { useState, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text, Float } from "@react-three/drei";
import * as THREE from "three";
import { formatPercent } from "@/lib/utils";
import Link from "next/link";
import {
  RotateCcw,
  Play,
  Pause,
  Layers,
  Sparkles,
  Eye,
  Sliders,
  Maximize2,
  HardHat,
  Activity,
  CheckCircle2,
} from "lucide-react";

export interface ThreeDItem {
  itemNumber: number;
  itemNumberFormatted: string;
  name: string;
  category: string;
  overallProgress: number;
  civilProgress: number;
  mechanicalProgress: number;
  electricalProgress: number;
  status: "Not Started" | "In Progress" | "Delayed" | "Completed";
  threeDPosition: {
    x: number;
    y: number;
    z: number;
    scaleX?: number;
    scaleY?: number;
    scaleZ?: number;
    type?: string;
    color?: string;
  };
}

interface Plant3DViewerProps {
  items: ThreeDItem[];
  initialBuildProgress?: number;
  autoplayBuild?: boolean;
}

// Striped Stack Material Shader / Helper (Alternating Red & White Aviation Bands)
function StripedStackMesh({
  position,
  height,
  radius,
  buildProgress,
}: {
  position: [number, number, number];
  height: number;
  radius: number;
  buildProgress: number;
}) {
  const bands = 7;
  const bandHeight = height / bands;
  const currentHeight = Math.max(0.1, height * Math.min(1, Math.max(0, (buildProgress - 40) / 60)));

  return (
    <group position={position}>
      {/* Foundation ring */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[radius * 1.5, radius * 1.8, 0.8, 24]} />
        <meshStandardMaterial color="#475569" roughness={0.8} />
      </mesh>

      {/* Stack Segments with alternating Red and White */}
      {buildProgress > 40 && (
        <group position={[0, 0.8, 0]}>
          {Array.from({ length: bands }).map((_, i) => {
            const isRed = i % 2 === 0;
            const segY = (i + 0.5) * bandHeight;
            const currentSegHeight = Math.min(
              bandHeight,
              Math.max(0, currentHeight - i * bandHeight)
            );
            if (currentSegHeight <= 0) return null;

            return (
              <mesh key={i} position={[0, segY, 0]}>
                <cylinderGeometry args={[radius * 0.9, radius, currentSegHeight, 24]} />
                <meshStandardMaterial
                  color={isRed ? "#dc2626" : "#f8fafc"}
                  roughness={0.3}
                  metalness={0.1}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

// Tree Cluster Component
function Tree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 2.4, 8]} />
        <meshStandardMaterial color="#451a03" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.2, 0]}>
        <sphereGeometry args={[1.5, 12, 12]} />
        <meshStandardMaterial color="#166534" roughness={0.6} />
      </mesh>
      <mesh position={[0.4, 4.2, 0.2]}>
        <sphereGeometry args={[1.1, 10, 10]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
    </group>
  );
}

// Animated Steam / Vapor particle puff above cooling tower & stacks
function AnimatedSteam({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      const t = clock.getElapsedTime();
      meshRef.current.position.y = position[1] + (t % 3) * 1.2;
      meshRef.current.scale.setScalar(1 + (t % 3) * 0.5);
      const mat = meshRef.current.material as THREE.MeshStandardMaterial;
      if (mat) mat.opacity = Math.max(0, 0.4 - (t % 3) * 0.13);
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[1.2, 12, 12]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.35} roughness={1} />
    </mesh>
  );
}

// Realistic Power Plant 3D Digital Twin Environment & Geometry
function AdvancedPlantScene({
  buildProgress,
  selectedItemId,
  onSelectItem,
  filterDept,
}: {
  buildProgress: number; // 0 to 100
  selectedItemId: number | null;
  onSelectItem: (itemNumber: number) => void;
  filterDept: string;
}) {
  // Ground build animation parameters:
  // 0 - 20%: Foundation excavation & ground slabs
  // 20 - 55%: Heavy steel & structural halls
  // 55 - 80%: Tanks, mechanical equipment, cooling cells, transformers
  // 80 - 100%: Piping bridges, louvers, striped stacks, energized lighting
  const fProgress = Math.min(1, Math.max(0, buildProgress / 20));
  const sProgress = Math.min(1, Math.max(0, (buildProgress - 20) / 35));
  const mProgress = Math.min(1, Math.max(0, (buildProgress - 55) / 25));
  const eProgress = Math.min(1, Math.max(0, (buildProgress - 75) / 25));

  return (
    <group>
      {/* 1. SCENIC BACKDROP: Mountain Range & Coastal Ocean Water */}
      {/* Background Mountain Peaks */}
      <group position={[-50, 0, -50]}>
        <mesh position={[-20, 16, -10]}>
          <coneGeometry args={[42, 36, 16]} />
          <meshStandardMaterial color="#443525" roughness={0.9} />
        </mesh>
        <mesh position={[18, 20, -18]}>
          <coneGeometry args={[48, 42, 16]} />
          <meshStandardMaterial color="#3d2f21" roughness={0.9} />
        </mesh>
        <mesh position={[55, 14, -22]}>
          <coneGeometry args={[38, 30, 16]} />
          <meshStandardMaterial color="#4a3b2b" roughness={0.9} />
        </mesh>
      </group>

      {/* Coastal Ocean Water Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[45, -0.3, 20]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial
          color="#0369a1"
          roughness={0.1}
          metalness={0.8}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Coastal Rocky Shoreline */}
      <mesh position={[5, -0.2, 42]} rotation={[0, 0.1, 0]}>
        <boxGeometry args={[110, 0.8, 6]} />
        <meshStandardMaterial color="#78716c" roughness={0.9} />
      </mesh>

      {/* Main Power Plant Ground / Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0, -2]} receiveShadow>
        <planeGeometry args={[115, 78]} />
        <meshStandardMaterial color="#166534" roughness={0.85} />
      </mesh>

      {/* Asphalt Access Roads */}
      <group position={[-15, 0.05, -2]}>
        {/* Main Spine Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 8]}>
          <planeGeometry args={[108, 6.5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* North Tank Access Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -26]}>
          <planeGeometry args={[108, 5.5]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Transverse Cross Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12, 0, -9]}>
          <planeGeometry args={[5.5, 38]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
      </group>

      {/* Perimeter Security Fence */}
      <lineSegments position={[-15, 1.2, -2]}>
        <edgesGeometry args={[new THREE.BoxGeometry(112, 2.4, 74)]} />
        <lineBasicMaterial color="#64748b" linewidth={1.5} />
      </lineSegments>

      {/* Trees and Landscaping Foliage */}
      <group>
        <Tree position={[-65, 0, -20]} scale={1.2} />
        <Tree position={[-63, 0, -12]} scale={1.1} />
        <Tree position={[-62, 0, 4]} scale={1.3} />
        <Tree position={[-60, 0, 16]} scale={1.2} />
        <Tree position={[-58, 0, 26]} scale={1.4} />
        <Tree position={[-38, 0, 30]} scale={1.1} />
        <Tree position={[-20, 0, 31]} scale={1.2} />
        <Tree position={[2, 0, 28]} scale={1.0} />
        <Tree position={[18, 0, 22]} scale={1.1} />
      </group>

      {/* 2. POWER ISLAND: STEAM TURBINE (ST) HALL (Item 71 & 19) */}
      <group
        position={[2, 0, 4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectItem(71);
        }}
      >
        {/* Foundation Slab */}
        <mesh position={[0, 0.4 * fProgress, 0]}>
          <boxGeometry args={[26, 0.8 * fProgress, 18]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>

        {/* Main ST Building Body (Beige / Industrial Grey) */}
        {sProgress > 0 && (
          <mesh position={[0, 6 * sProgress + 0.4, 0]}>
            <boxGeometry args={[25, 12 * sProgress, 17]} />
            <meshStandardMaterial
              color={selectedItemId === 71 ? "#38bdf8" : "#94a3b8"}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
        )}

        {/* Pitched Roof */}
        {sProgress >= 0.8 && (
          <mesh position={[0, 13, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[14, 2.8, 4]} />
            <meshStandardMaterial color="#64748b" roughness={0.5} />
          </mesh>
        )}

        {/* Blue Steam Output Pipe Bridge */}
        {eProgress > 0 && (
          <group position={[-13, 3, 0]}>
            <mesh position={[-4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.9, 0.9, 8, 16]} />
              <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.3} />
            </mesh>
            <mesh position={[-8, -1.5, 0]}>
              <cylinderGeometry args={[0.9, 0.9, 3, 16]} />
              <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.3} />
            </mesh>
          </group>
        )}
      </group>

      {/* 3. GAS TURBINE (GT) HALL & AIR INTAKE FILTER HOUSE (Item 70 & 24) */}
      <group
        position={[-28, 0, -4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectItem(70);
        }}
      >
        {/* Foundation */}
        <mesh position={[0, 0.4 * fProgress, 0]}>
          <boxGeometry args={[22, 0.8 * fProgress, 18]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>

        {/* Main GT Hall Enclosure */}
        {sProgress > 0 && (
          <mesh position={[0, 5.5 * sProgress + 0.4, 0]}>
            <boxGeometry args={[21, 11 * sProgress, 17]} />
            <meshStandardMaterial
              color={selectedItemId === 70 ? "#38bdf8" : "#a8a29e"}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
        )}

        {/* PROMINENT AIR INTAKE FILTER HOUSE with WHITE TIERED LOUVERS */}
        {mProgress > 0 && (
          <group position={[-11, 7 * mProgress, 0]}>
            {/* Filter House Casing */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[4.5, 7 * mProgress, 10]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
            </mesh>
            {/* Louver Blades */}
            {Array.from({ length: 5 }).map((_, li) => (
              <mesh key={li} position={[-2.4, (li - 2) * 1.2, 0]} rotation={[0, 0, 0.3]}>
                <boxGeometry args={[0.3, 0.8, 9.6]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.2} />
              </mesh>
            ))}
          </group>
        )}

        {/* Blue Ducting & Connection to Switchyard */}
        {eProgress > 0 && (
          <mesh position={[-5, 2.5, 9]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1, 1, 6, 16]} />
            <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.3} />
          </mesh>
        )}
      </group>

      {/* 4. HRSG BOILER ISLAND & STRIPED EXHAUST STACKS (Item 11 & 17) */}
      <group position={[0, 0, -22]}>
        {/* HRSG Main Structure (Green steel framework) */}
        <mesh
          position={[0, 5.5 * sProgress + 0.4, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(11);
          }}
        >
          <boxGeometry args={[20, 11 * sProgress, 12]} />
          <meshStandardMaterial
            color={selectedItemId === 11 ? "#38bdf8" : "#1e3a2b"}
            roughness={0.5}
            metalness={0.3}
          />
        </mesh>

        {/* HRSG MAIN TALL EXHAUST STACK (With Red and White Bands!) */}
        <StripedStackMesh
          position={[6, 0, 0]}
          height={24}
          radius={1.6}
          buildProgress={buildProgress}
        />

        {/* AUXILIARY BYPASS STACK (Item 17 - Also Striped!) */}
        <StripedStackMesh
          position={[-6, 0, 0]}
          height={18}
          radius={1.4}
          buildProgress={buildProgress}
        />

        {/* Steam vapor puff when operational */}
        {buildProgress >= 90 && (
          <>
            <AnimatedSteam position={[6, 26, 0]} />
            <AnimatedSteam position={[-6, 20, 0]} />
          </>
        )}
      </group>

      {/* 5. MULTI-CELL MECHANICAL COOLING TOWER (Item 21) */}
      <group
        position={[28, 0, 4]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectItem(21);
        }}
      >
        {/* Cooling Tower Concrete Basin */}
        <mesh position={[0, 0.4 * fProgress, 0]}>
          <boxGeometry args={[24, 0.8 * fProgress, 20]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>

        {/* Main Cooling Body with Louvered Wall Structure */}
        {sProgress > 0 && (
          <mesh position={[0, 4 * sProgress + 0.4, 0]}>
            <boxGeometry args={[23, 8 * sProgress, 19]} />
            <meshStandardMaterial
              color={selectedItemId === 21 ? "#38bdf8" : "#475569"}
              roughness={0.6}
            />
          </mesh>
        )}

        {/* Circular Exhaust Fan Cowls (Row of 6 circular cells) */}
        {mProgress > 0 && (
          <group position={[0, 8.5 * mProgress, 0]}>
            {[-7, 0, 7].map((cx, i) =>
              [-5, 5].map((cz, j) => (
                <group key={`${i}-${j}`} position={[cx, 0, cz]}>
                  <mesh position={[0, 0.8, 0]}>
                    <cylinderGeometry args={[2.2, 2.5, 1.6, 20]} />
                    <meshStandardMaterial color="#1e293b" roughness={0.4} />
                  </mesh>
                  {buildProgress >= 85 && <AnimatedSteam position={[cx, 2.5, cz]} />}
                </group>
              ))
            )}
          </group>
        )}
      </group>

      {/* 6. STORAGE TANK FARM (Items 01, 02, 07, 45 - Dark Green Industrial Tanks) */}
      <group position={[28, 0, -24]}>
        {/* LPG Tank 1 (Item 01) */}
        <group
          position={[-7, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(1);
          }}
        >
          <mesh position={[0, 0.3 * fProgress, 0]}>
            <cylinderGeometry args={[6.5, 6.8, 0.6 * fProgress, 28]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {mProgress > 0 && (
            <mesh position={[0, 4.5 * mProgress + 0.3, 0]}>
              <cylinderGeometry args={[6.2, 6.2, 9 * mProgress, 32]} />
              <meshStandardMaterial
                color={selectedItemId === 1 ? "#38bdf8" : "#164e33"}
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
          )}
          {mProgress >= 0.8 && (
            <mesh position={[0, 9.5, 0]}>
              <coneGeometry args={[6.3, 1.8, 32]} />
              <meshStandardMaterial color="#14532d" roughness={0.4} />
            </mesh>
          )}
        </group>

        {/* LPG Tank 2 (Item 02) */}
        <group
          position={[9, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectItem(2);
          }}
        >
          <mesh position={[0, 0.3 * fProgress, 0]}>
            <cylinderGeometry args={[5.2, 5.5, 0.6 * fProgress, 28]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {mProgress > 0 && (
            <mesh position={[0, 4 * mProgress + 0.3, 0]}>
              <cylinderGeometry args={[5, 5, 8 * mProgress, 32]} />
              <meshStandardMaterial
                color={selectedItemId === 2 ? "#38bdf8" : "#164e33"}
                roughness={0.4}
                metalness={0.3}
              />
            </mesh>
          )}
          {mProgress >= 0.8 && (
            <mesh position={[0, 8.4, 0]}>
              <coneGeometry args={[5.1, 1.6, 32]} />
              <meshStandardMaterial color="#14532d" roughness={0.4} />
            </mesh>
          )}
        </group>
      </group>

      {/* 7. HIGH VOLTAGE SWITCHYARD & TRANSFORMER AREA (Items 32, 39, 49, 50) */}
      <group
        position={[-15, 0, 22]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectItem(32);
        }}
      >
        {/* Crushed Gravel Switchyard Yard */}
        <mesh position={[0, 0.1 * fProgress, 0]}>
          <boxGeometry args={[44, 0.2 * fProgress, 16]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.9} />
        </mesh>

        {/* Yard Perimeter Chainlink Fence */}
        <lineSegments position={[0, 1, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(43, 2, 15)]} />
          <lineBasicMaterial color="#475569" />
        </lineSegments>

        {/* Blue Main Transformers (Item 32 & 39) */}
        {eProgress > 0 && (
          <>
            {/* GT Main Step-Up Transformer */}
            <group position={[-12, 1.8 * eProgress, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[5, 3.6 * eProgress, 4]} />
                <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.3} />
              </mesh>
              {/* Radiator Fins */}
              <mesh position={[0, 0, 2.5]}>
                <boxGeometry args={[4.2, 3 * eProgress, 0.8]} />
                <meshStandardMaterial color="#1e40af" metalness={0.3} />
              </mesh>
              {/* High Voltage Bushings */}
              {[-1.2, 0, 1.2].map((bx, bi) => (
                <mesh key={bi} position={[bx, 2.4, 0]}>
                  <cylinderGeometry args={[0.2, 0.35, 1.4, 12]} />
                  <meshStandardMaterial color="#78350f" roughness={0.3} />
                </mesh>
              ))}
            </group>

            {/* ST Main Transformer */}
            <group position={[10, 1.8 * eProgress, 0]}>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[5, 3.6 * eProgress, 4]} />
                <meshStandardMaterial color="#0284c7" metalness={0.4} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0, 2.5]}>
                <boxGeometry args={[4.2, 3 * eProgress, 0.8]} />
                <meshStandardMaterial color="#1e40af" metalness={0.3} />
              </mesh>
              {[-1.2, 0, 1.2].map((bx, bi) => (
                <mesh key={bi} position={[bx, 2.4, 0]}>
                  <cylinderGeometry args={[0.2, 0.35, 1.4, 12]} />
                  <meshStandardMaterial color="#78350f" roughness={0.3} />
                </mesh>
              ))}
            </group>

            {/* Steel Gantry Towers (Lattice Framework) */}
            {[-4, 2].map((gx, gi) => (
              <group key={gi} position={[gx, 0, -2]}>
                <mesh position={[-2, 4, 0]}>
                  <cylinderGeometry args={[0.15, 0.2, 8, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
                </mesh>
                <mesh position={[2, 4, 0]}>
                  <cylinderGeometry args={[0.15, 0.2, 8, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
                </mesh>
                <mesh position={[0, 8, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.2, 0.2, 4.4, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.6} />
                </mesh>
              </group>
            ))}
          </>
        )}
      </group>
    </group>
  );
}

export function Plant3DViewer({
  items,
  initialBuildProgress = 100,
  autoplayBuild = false,
}: Plant3DViewerProps) {
  const [buildProgress, setBuildProgress] = useState<number>(initialBuildProgress);
  const [isPlaying, setIsPlaying] = useState<boolean>(autoplayBuild);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [filterDept, setFilterDept] = useState<string>("All");

  // Autoplay build sequence animation loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setBuildProgress((prev) => {
          if (prev >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return Math.min(100, prev + 1 * playbackSpeed);
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  const selectedItem = items.find((i) => i.itemNumber === selectedItemId);

  const getBuildStageLabel = (p: number) => {
    if (p < 20) return "Stage 1: Groundwork, Site Grading & Piling Foundations";
    if (p < 55) return "Stage 2: Heavy Steel Erection & Turbine Hall Structures";
    if (p < 80) return "Stage 3: HRSG, Cooling Tower & Tank Shell Assembly";
    if (p < 95) return "Stage 4: Electrical Switchyard, Air Intake Louvers & Stacks";
    return "Stage 5: Commissioning, Steam Flow & Operational Plant";
  };

  return (
    <div className="relative w-full h-[760px] bg-navy-950 rounded-3xl border border-slate-200/80 overflow-hidden shadow-float flex flex-col select-none">
      {/* Top Floating Controls Strip */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2 bg-navy-900/90 p-2 rounded-[22px] border border-white/90 backdrop-blur-md shadow-float pointer-events-auto">
          <span className="text-xs font-semibold text-ink px-2 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            Sahasdhanvi 350 MW CCPP Digital Twin
          </span>

          {/* Jump to Project Real Progress */}
          <button
            onClick={() => {
              setIsPlaying(false);
              setBuildProgress(29.2); // Current MongoDB overall project progress
            }}
            className="px-3 py-1 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 text-cyan-700 border border-blue-500/40 text-xs font-semibold"
          >
            Sync with Live Project (29.2%)
          </button>
        </div>

        {/* View Camera Mode Presets */}
        <div className="flex items-center gap-2 bg-navy-900/90 p-1.5 rounded-[22px] border border-white/90 backdrop-blur-md shadow-float pointer-events-auto text-xs">
          <button
            onClick={() => setBuildProgress(100)}
            className="px-2.5 py-1 rounded-lg text-ink-soft hover:text-ink"
          >
            Completed Plant
          </button>
          <button
            onClick={() => {
              setBuildProgress(0);
              setIsPlaying(true);
            }}
            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5 shadow-md "
          >
            <Play className="w-3.5 h-3.5" /> Replay Build
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas */}
      <Canvas
        camera={{ position: [55, 38, 55], fov: 42 }}
        shadows
        className="w-full h-full cursor-grab active:cursor-grabbing"
      >
        <color attach="background" args={["#e9ecea"]} />
        <fog attach="fog" args={["#e9ecea", 80, 220]} />
        <ambientLight intensity={0.7} />
        {/* Warm Golden Hour Sun Light (matching the uploaded image) */}
        <directionalLight
          position={[-60, 45, -50]}
          intensity={1.8}
          color="#fef08a"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[40, 25, 40]} intensity={0.6} color="#bae6fd" />
        <pointLight position={[0, 15, 0]} intensity={1.2} color="#f59e0b" />

        <AdvancedPlantScene
          buildProgress={buildProgress}
          selectedItemId={selectedItemId}
          onSelectItem={(id) => setSelectedItemId(id)}
          filterDept={filterDept}
        />

        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.05}
          minDistance={12}
          maxDistance={160}
          target={[-5, 4, 0]}
        />
      </Canvas>

      {/* BOTTOM CONSTRUCTION BUILD ANIMATION CONTROLLER */}
      <div className="absolute bottom-4 left-4 right-4 z-20 bg-navy-900/95 p-4 rounded-[22px] border border-white/90 backdrop-blur-md shadow-float space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-9 h-9 rounded-xl bg-brand-blue hover:bg-brand-deep text-white flex items-center justify-center shadow-soft transition-transform active:scale-95"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            <div>
              <span className="text-[10px] font-semibold text-cyan-600 uppercase tracking-wider block">
                Ground-to-Build Construction Timeline
              </span>
              <span className="text-xs font-semibold text-ink">
                {getBuildStageLabel(buildProgress)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <div className="flex items-center gap-1 bg-navy-950 px-2.5 py-1 rounded-lg border border-slate-200/80">
              <span className="text-ink-muted">Progress:</span>
              <strong className="text-cyan-600 font-semibold">{Math.round(buildProgress)}%</strong>
            </div>

            <button
              onClick={() => setPlaybackSpeed(playbackSpeed === 1 ? 2 : playbackSpeed === 2 ? 4 : 1)}
              className="px-2.5 py-1 rounded-lg bg-navy-800 hover:bg-navy-700 text-ink-soft border border-slate-200"
            >
              {playbackSpeed}x Speed
            </button>
          </div>
        </div>

        {/* Interactive Timeline Scrub Bar */}
        <div className="space-y-1">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={buildProgress}
            onChange={(e) => {
              setIsPlaying(false);
              setBuildProgress(Number(e.target.value));
            }}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />

          <div className="flex justify-between text-[10px] text-ink-muted font-mono">
            <span>0% Site Ground</span>
            <span>25% Foundations</span>
            <span>50% Steel Structures</span>
            <span>75% Equipment</span>
            <span>100% Operational</span>
          </div>
        </div>
      </div>

      {/* Equipment Selection Inspector Drawer */}
      {selectedItem && (
        <div className="absolute top-16 right-4 bottom-28 w-96 bg-navy-900/95 border border-white/90 rounded-[22px] shadow-float p-5 z-30 flex flex-col backdrop-blur-xl animate-in slide-in-from-right-10">
          <div className="flex items-start justify-between pb-3 border-b border-slate-200/80">
            <div>
              <span className="text-xs font-semibold text-cyan-600 uppercase tracking-wider">
                Item #{selectedItem.itemNumberFormatted}
              </span>
              <h3 className="text-base font-semibold text-ink leading-tight mt-0.5">
                {selectedItem.name}
              </h3>
              <span className="text-xs text-ink-muted">{selectedItem.category}</span>
            </div>
            <button
              onClick={() => setSelectedItemId(null)}
              className="text-ink-muted hover:text-ink text-lg p-1"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-4 custom-scrollbar text-xs">
            <div className="bg-navy-950/80 p-3 rounded-xl border border-slate-200/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-ink-muted">Current Physical Progress</span>
                <span className="text-ink font-mono font-semibold text-sm">
                  {formatPercent(selectedItem.overallProgress)}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full rounded-full"
                  style={{ width: `${selectedItem.overallProgress}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-semibold text-ink-soft">Department Breakdown</span>
              <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-200/80 flex justify-between">
                <span className="text-amber-600 font-medium">Civil Foundation:</span>
                <span className="font-mono text-ink">{formatPercent(selectedItem.civilProgress)}</span>
              </div>
              <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-200/80 flex justify-between">
                <span className="text-cyan-600 font-medium">Mechanical Installation:</span>
                <span className="font-mono text-ink">{formatPercent(selectedItem.mechanicalProgress)}</span>
              </div>
              <div className="bg-navy-950/60 p-2.5 rounded-lg border border-slate-200/80 flex justify-between">
                <span className="text-purple-600 font-medium">Electrical & Switchyard:</span>
                <span className="font-mono text-ink">{formatPercent(selectedItem.electricalProgress)}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200/80">
            <Link
              href={`/plant/construction-items/${selectedItem.itemNumber}`}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-brand-blue hover:bg-brand-deep text-white text-xs font-semibold transition-colors"
            >
              Open Equipment Management Details →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
