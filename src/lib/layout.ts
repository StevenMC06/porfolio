import type { ObjectId } from "./content";

export type Vec3 = [number, number, number];
type Placement = { position?: Vec3; rotation?: Vec3; scale?: Vec3 };
type Surface = { color: string; roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; side?: 0 | 1 | 2; transparent?: boolean; opacity?: number; depthTest?: boolean };
export type Geometry =
  | { kind: "cylinder"; args: [number, number, number, number, number, boolean] }
  | { kind: "torus"; args: [number, number, number, number, number?] }
  | { kind: "plane"; args: [number, number] };
export type LayoutNode =
  | ({ kind: "box"; at: Vec3; size: Vec3 } & Omit<Placement, "position"> & Surface)
  | ({ kind: "ball"; at: Vec3; radius: number } & Omit<Placement, "position"> & Surface)
  | ({ kind: "rod"; at: Vec3; radius?: number; height: number } & Omit<Placement, "position"> & Surface)
  | ({ kind: "group"; children: LayoutChildren } & Placement)
  | ({ kind: "mesh"; geometry: Geometry; material: Surface & { kind: "standard" | "basic" }; castShadow?: boolean } & Placement)
  | { kind: "terminal"; at: Vec3; rotation: Vec3; size: [number, number]; small: boolean }
  | { kind: "pointLight"; position: Vec3; color: string; intensity: number; distance: number; decay?: number };
export type LayoutChildren = LayoutNode | LayoutChildren[];

const box = (props: Omit<Extract<LayoutNode, { kind: "box" }>, "kind">): LayoutNode => ({ kind: "box", ...props });
const ball = (props: Omit<Extract<LayoutNode, { kind: "ball" }>, "kind">): LayoutNode => ({ kind: "ball", ...props });
const rod = (props: Omit<Extract<LayoutNode, { kind: "rod" }>, "kind">): LayoutNode => ({ kind: "rod", ...props });
const pointLight = (props: Omit<Extract<LayoutNode, { kind: "pointLight" }>, "kind">): LayoutNode => ({ kind: "pointLight", ...props });
const group = (placement: Placement, children: LayoutChildren): LayoutNode => ({ kind: "group", ...placement, children });
const mesh = (placement: Placement & { castShadow?: boolean }, geometry: Geometry, material: Surface & { kind: "standard" | "basic" }): LayoutNode => ({ kind: "mesh", ...placement, geometry, material });
const terminal = ({ at, small = false }: { at: Vec3; small?: boolean }): LayoutNode => ({ kind: "terminal", at, small, rotation: [0, -Math.PI / 2, 0], size: small ? [0.36, 0.235] : [0.57, 0.355] });

// Metres. The window is at negative Z; the doorway is at positive Z.
export const objectViews: Record<ObjectId, { camera: Vec3; target: Vec3 }> = {
  "desk": { camera: [-0.6, 1.65, 1.28], target: [1.25, 1.05, 0.28] },
  "laptop": { camera: [0.0, 1.6, 0.98], target: [1.25, 0.95, 0.88] },
  "bookshelf": { camera: [-0.05, 1.5, 0.1], target: [1.42, 1.1, -1.1] },
  "radio": { camera: [0.2, 1.15, 1.2], target: [1.13, 1.055, 2.33] },
  "window": { camera: [0, 1.5, -0.3], target: [0, 1.5, -2.7] },
  "bed": { camera: [0.45, 1.65, 0.3], target: [-1.1, 0.55, -1.15] },
  "clothes": { camera: [0.2, 1.5, 0.8], target: [-1.4, 1.1, 0.6] },
  "coffee-table": { camera: [0.6, 1.5, 1.5], target: [-0.15, 0.55, 0.3] },
  "chess": { camera: [0.7, 1.3, 0.8], target: [0.6, 0.06, -0.35] },
  "julio": { camera: [-0.05, 0.75, -0.15], target: [0.62, 0.2, 0.8] },
};

function shell(): LayoutChildren {
    return [
        box({ at: [0, -0.08, 0], size: [3.65, 0.16, 5.65], color: "#c4ad8d" }),
        Array.from({ length: 14 }, (_, i) => box({ at: [-1.625 + i * 0.25, 0.005, 0], size: [0.245, 0.02, 5.5], color: ["#cbb795", "#d9c5a5", "#c8b18e", "#d1bd9e"][i % 4] })),
        Array.from({ length: 42 }, (_, i) => box({ at: [-1.625 + Math.floor(i / 3) * 0.25, 0.017, -1.8 + (i % 3) * 1.8 + (Math.floor(i / 3) % 2) * 0.45], size: [0.245, 0.001, 0.008], color: "#bca587" })),
        box({ at: [-1.82, 1.35, 0], size: [0.14, 2.7, 5.65], color: "#efeee7" }),
        box({ at: [1.82, 1.35, 0], size: [0.14, 2.7, 5.65], color: "#eaece7" }),
        box({ at: [0, 1.35, 2.82], size: [3.65, 2.7, 0.14], color: "#e9e9df" }),
        box({ at: [-1.72, 0.055, 0], size: [0.035, 0.11, 5.5], color: "#f6f5ed" }),
        box({ at: [1.72, 0.055, 0], size: [0.035, 0.11, 5.5], color: "#f6f5ed" }),
        box({ at: [0, 0.055, 2.72], size: [3.5, 0.11, 0.035], color: "#f6f5ed" }),
        box({ at: [0, 1.35, -2.79], size: [3.5, 2.7, 0.05], color: "#bfd5e4", emissive: "#c2d9ec" }),
        box({ at: [0, 2.67, -2.72], size: [3.5, 0.06, 0.09], color: "#333936" }),
        box({ at: [0, 0.04, -2.72], size: [3.5, 0.08, 0.09], color: "#333936" }),
        [-1.73, -0.57, 0.57, 1.73].map(x => box({ at: [x, 1.35, -2.72], size: [0.045, 2.7, 0.07], color: "#333936" })),
        box({ at: [0, 1.55, -2.71], size: [3.5, 0.035, 0.07], color: "#333936" }),
        [-1, 1].flatMap(side => Array.from({ length: 7 }, (_, i) => box({ at: [side * (1.37 + i * 0.055), 1.32, -2.58 + (i % 2) * 0.045], size: [0.072, 2.62 - (i % 3) * 0.025, 0.12], color: i % 2 ? "#202623" : "#2b302c" }))),
        box({ at: [-0.1, 1.05, 2.72], size: [0.88, 2.1, 0.05], color: "#b3a087" }),
        [-0.57, 0.37].map(x => box({ at: [x, 1.075, 2.68], size: [0.065, 2.15, 0.09], color: "#f5f2e9" })),
        box({ at: [-0.1, 2.15, 2.68], size: [1, 0.06, 0.09], color: "#f5f2e9" }),
        box({ at: [-0.1, 1.46, 2.681], size: [0.64, 0.94, 0.025], color: "#ac987e" }),
        box({ at: [-0.1, 0.47, 2.681], size: [0.64, 0.69, 0.025], color: "#ac987e" }),
        box({ at: [0.21, 0.99, 2.64], size: [0.1, 0.025, 0.045], color: "#42443d", metalness: 0.7 })
    ];
}

function desk(): LayoutChildren {
    return group({ position: [0, 0, 1.08] }, [
        box({ at: [1.29, 0.77, -0.8], size: [0.85, 0.07, 1.85], color: "#202624" }),
        [0.97, 1.62].flatMap(x => [-1.58, -0.03].map(z => box({ at: [x, 0.38, z], size: [0.045, 0.76, 0.045], color: "#242b29" }))),
        box({ at: [1.63, 0.73, -0.8], size: [0.018, 0.018, 1.7], color: "#ac77e5", emissive: "#b976ff" }),
        pointLight({ position: [1.45, 0.65, -0.8], color: "#9a79ff", intensity: 0.25, distance: 1.6 }),
        [-1.25, -0.58].map(z => group({}, [
            box({ at: [1.48, 1.17, z], size: [0.05, 0.41, 0.63], color: "#1b2224", roughness: 0.4 }),
            terminal({ at: [1.451, 1.17, z] }),
            box({ at: [1.49, 0.91, z], size: [0.035, 0.2, 0.04], color: "#272e2c" }),
            box({ at: [1.4, 0.82, z], size: [0.28, 0.025, 0.28], color: "#272e2c" })
        ])),
        box({ at: [1.08, 0.817, -0.94], size: [0.21, 0.015, 0.59], color: "#303a3b" }),
        Array.from({ length: 10 }, (_, i) => box({ at: [1.06, 0.828, -1.19 + i * 0.055], size: [0.15, 0.008, 0.035], color: i % 3 === 0 ? "#9c88ad" : "#899e98" })),
        box({ at: [1.05, 0.82, -0.51], size: [0.22, 0.01, 0.22], color: "#485457" }),
        ball({ at: [1.05, 0.84, -0.51], radius: 0.045, scale: [0.75, 0.5, 1.2], color: "#272c2c" }),
        rod({ at: [1.35, 0.82, -1.6], radius: 0.1, height: 0.025, color: "#d68c43" }),
        rod({ at: [1.35, 1.01, -1.6], radius: 0.012, height: 0.4, color: "#c08a4d" }),
        mesh({ position: [1.3, 1.24, -1.6], rotation: [0, 0, -0.2], castShadow: true }, { kind: "cylinder", args: [0.045, 0.14, 0.16, 32, 1, true] }, { kind: "standard", color: "#c87b35", side: 2 }),
        ball({ at: [1.3, 1.18, -1.6], radius: 0.045, color: "#ffce7d" }),
        pointLight({ position: [1.25, 1.15, -1.6], color: "#ff963e", intensity: 1.1, distance: 2.4, decay: 2 }),
        mesh({ position: [0.84, 0.72, -1.45], rotation: [0, Math.PI / 2, 0] }, { kind: "torus", args: [0.085, 0.012, 8, 24, Math.PI] }, { kind: "standard", color: "#222a2b" }),
        [-1.535, -1.365].map(z => box({ at: [0.84, 0.68, z], size: [0.055, 0.09, 0.045], color: "#202527" })),
        box({ at: [1.46, 0.28, -0.22], size: [0.35, 0.52, 0.38], color: "#202728" }),
        [0.18, 0.35].map(y => mesh({ position: [1.278, y, -0.22], rotation: [0, Math.PI / 2, 0] }, { kind: "torus", args: [0.055, 0.007, 8, 20] }, { kind: "standard", color: "#9a85bc", emissive: "#9a85bc" })),
        box({ at: [0.51, 0.48, -0.95], size: [0.48, 0.1, 0.48], color: "#343d3b" }),
        box({ at: [0.29, 0.78, -0.95], size: [0.075, 0.55, 0.44], color: "#343d3b", rotation: [0, 0, -0.08] }),
        rod({ at: [0.51, 0.25, -0.95], height: 0.45, radius: 0.025, color: "#383d3a" }),
        rod({ at: [0.51, 0.055, -0.95], height: 0.57, radius: 0.0175, rotation: [0, 0, Math.PI / 2], color: "#383d3a", roughness: 0.75 }),
        rod({ at: [0.51, 0.055, -0.95], height: 0.57, radius: 0.0175, rotation: [Math.PI / 2, 0, 0], color: "#383d3a", roughness: 0.75 })
    ]);
}

function laptop(): LayoutChildren {
    return group({ position: [0, 0, 1.08] }, [
        box({ at: [1.08, 0.82, -0.04], size: [0.38, 0.025, 0.43], color: "#9fa7a6", metalness: 0.5 }),
        box({ at: [1.11, 0.837, -0.04], size: [0.18, 0.006, 0.35], color: "#303a3c" }),
        box({ at: [0.96, 0.838, -0.04], size: [0.08, 0.005, 0.12], color: "#bbc0bb" }),
        box({ at: [1.277, 0.96, -0.04], size: [0.024, 0.27, 0.43], color: "#9fa7a6" }),
        terminal({ at: [1.262, 0.96, -0.04], small: true })
    ]);
}

function bookshelf(): LayoutChildren {
    return group({ position: [0, 0, 1] }, [
        box({ at: [1.66, 0.99, -2.12], size: [0.08, 1.96, 0.8], color: "#9b7955" }),
        [-2.55, -1.7].map(z => box({ at: [1.48, 0.99, z], size: [0.48, 1.96, 0.055], color: "#b1926e" })),
        [0.1, 0.57, 1.04, 1.51, 1.98].map(y => box({ at: [1.48, y, -2.12], size: [0.48, 0.045, 0.9], color: "#ba9c76" })),
        Array.from({ length: 21 }, (_, i) => {
            const level = Math.floor(i / 7), height = 0.25 + (i % 3) * 0.04;
            return group({}, [
                box({ at: [1.42, 0.13 + level * 0.47 + height / 2, -2.44 + (i % 7) * 0.105], size: [0.3, height, 0.072], color: ["#c6b29b", "#77362f", "#47585c", "#bd9b51", "#d1c7ae", "#55594d", "#9c6e53"][i % 7] }),
                box({ at: [1.265, 0.13 + level * 0.47 + height * 0.7, -2.44 + (i % 7) * 0.105], size: [0.005, 0.008, 0.045], color: "#e8d9b9" })
            ]);
        }),
        box({ at: [1.43, 1.56, -2.31], size: [0.27, 0.06, 0.32], color: "#c5bda9" }),
        box({ at: [1.43, 1.62, -2.29], size: [0.28, 0.05, 0.29], color: "#7a4438" }),
        rod({ at: [1.42, 1.62, -1.91], radius: 0.085, height: 0.18, color: "#d3c5ae" }),
        [-0.06, 0, 0.06].map((n, i) => ball({ at: [1.42 + n, 1.82 + (i % 2) * 0.04, -1.91], radius: 0.08, scale: [0.6, 1.6, 0.7], color: "#637253" }))
    ]);
}

function bed(): LayoutChildren {
    return [
        box({ at: [-1.12, 0.26, -1.23], size: [1.14, 0.25, 2.08], color: "#252a28" }),
        box({ at: [-1.12, 0.49, -1.23], size: [1.1, 0.24, 2.03], color: "#ece9de" }),
        box({ at: [-1.12, 0.56, -1.03], size: [1.11, 0.17, 1.54], color: "#e6e3d9" }),
        box({ at: [-1.12, 0.58, -0.59], size: [1.13, 0.08, 0.6], color: "#8d3c35" }),
        [-0.75, -0.57, -0.39].map(z => box({ at: [-1.12, 0.624, z], size: [1.14, 0.012, 0.055], color: "#efebe0" })),
        box({ at: [-1.12, 0.57, -0.21], size: [1.14, 0.22, 0.035], color: "#8d3c35" }),
        box({ at: [-1.12, 0.6, -1.96], size: [0.86, 0.14, 0.4], color: "#f6f2e7", rotation: [0, 0, -0.025] }),
        box({ at: [-1.12, 0.61, -2.3], size: [1.18, 0.9, 0.07], color: "#282d29" }),
        [-1.6, -0.64].flatMap(x => [-2.11, -0.36].map(z => box({ at: [x, 0.1, z], size: [0.055, 0.2, 0.055], color: "#252a28" }))),
        box({ at: [-0.36, 0.28, -1.94], size: [0.33, 0.52, 0.38], color: "#baa07c" }),
        box({ at: [-0.36, 0.555, -1.94], size: [0.37, 0.03, 0.42], color: "#ccb28e" }),
        box({ at: [-0.36, 0.585, -1.94], size: [0.2, 0.025, 0.26], color: "#5d6c55" })
    ];
}

function clothes(): LayoutChildren {
    return [
        [-0.01, 1.08].map(z => group({}, [
            rod({ at: [-1.46, 0.85, z], height: 1.68, color: "#303832" }),
            box({ at: [-1.46, 0.04, z], size: [0.46, 0.03, 0.055], color: "#303832" })
        ])),
        rod({ at: [-1.46, 1.68, 0.535], height: 1.12, color: "#303832", rotation: [Math.PI / 2, 0, 0] }),
        Array.from({ length: 5 }, (_, i) => group({}, [
            box({ at: [-1.46, 1.19, 0.12 + i * 0.18], size: [0.34, 0.65 + (i % 2) * 0.15, 0.075], color: ["#c9c3af", "#484e42", "#2d3636", "#b49b7b", "#713e34"][i] }),
            box({ at: [-1.46, 1.48, 0.12 + i * 0.18], size: [0.44, 0.13, 0.075], color: ["#c9c3af", "#484e42", "#2d3636", "#b49b7b", "#713e34"][i] }),
            rod({ at: [-1.46, 1.59, 0.12 + i * 0.18], height: 0.14, radius: 0.006, color: "#bcaa88" })
        ])),
        box({ at: [-1.46, 0.15, 0.42], size: [0.25, 0.15, 0.17], color: "#e2ded1" }),
        box({ at: [-1.46, 0.15, 0.67], size: [0.25, 0.15, 0.17], color: "#e2ded1" })
    ];
}

function car({ at, color, f1 = false }: {
    at: Vec3;
    color: string;
    f1?: boolean;
}): LayoutChildren {
    return group({ position: at }, [
        box({ at: [0, 0.04, 0], size: [0.11, 0.045, 0.24], color: color, metalness: 0.3, roughness: 0.3 }),
        box({ at: [0, 0.075, -0.015], size: [0.085, 0.04, 0.1], color: f1 ? "#323b3b" : "#687d81" }),
        box({ at: [0, 0.085, 0.095], size: [0.15, 0.012, 0.035], color: color }),
        [-0.063, 0.063].flatMap(x => [-0.075, 0.075].map(z => rod({ at: [x, 0.03, z], height: 0.025, radius: 0.031, color: "#242928", rotation: [0, 0, Math.PI / 2] })))
    ]);
}

function coffeeTable(): LayoutChildren {
    return [
        box({ at: [-0.25, 0.43, 0.25], size: [0.86, 0.055, 0.65], color: "#b79870" }),
        [-0.58, 0.08].flatMap(x => [0.02, 0.49].map(z => box({ at: [x, 0.22, z], size: [0.035, 0.43, 0.035], color: "#303b33" }))),
        car({ at: [-0.43, 0.465, 0.3], color: "#d0d2c8" }),
        car({ at: [-0.12, 0.465, 0.31], color: "#913c32", f1: true }),
        group({ position: [-0.25, 0.56, 0.04], rotation: [0, -0.25, 0] }, [
            box({ at: [0, 0, 0], size: [0.035, 0.035, 0.3], color: "#d8dcd7" }),
            box({ at: [0, 0, -0.01], size: [0.32, 0.012, 0.07], color: "#d8dcd7", rotation: [0, 0.15, 0] }),
            box({ at: [0, 0.018, 0.11], size: [0.12, 0.01, 0.055], color: "#d8dcd7" }),
            box({ at: [0, 0.038, 0.12], size: [0.012, 0.07, 0.055], color: "#42606c" })
        ])
    ];
}

function chess(): LayoutChildren {
    return group({ position: [0.65, 0.045, -0.37], rotation: [0, 0.17, 0] }, [
        box({ at: [0, 0, 0], size: [0.47, 0.03, 0.47], color: "#73573d" }),
        Array.from({ length: 64 }, (_, i) => box({ at: [-0.175 + (i % 8) * 0.05, 0.018, -0.175 + Math.floor(i / 8) * 0.05], size: [0.05, 0.005, 0.05], color: (i + Math.floor(i / 8)) % 2 ? "#52604e" : "#ddd2af" })),
        Array.from({ length: 24 }, (_, i) => {
            const black = i < 12, j = i % 12, x = -0.175 + (j % 8) * 0.05;
            const z = black ? -0.175 + Math.floor(j / 8) * 0.05 : 0.175 - Math.floor(j / 8) * 0.05;
            return group({}, [
                rod({ at: [x, 0.041, z], height: 0.035 + (j % 3) * 0.008, radius: 0.012, color: black ? "#292d28" : "#e9debf" }),
                ball({ at: [x, 0.067 + (j % 3) * 0.008, z], radius: 0.014, color: black ? "#292d28" : "#e9debf" })
            ]);
        })
    ]);
}

function julio(): LayoutChildren {
    return group({ position: [0.62, 0, 0.79], rotation: [0, -0.25, 0] }, [
        ball({ at: [0, 0.16, 0], radius: 0.18, scale: [1, 0.68, 1.55], color: "#242b2a" }),
        ball({ at: [-0.02, 0.2, -0.25], radius: 0.12, color: "#232928" }),
        [-0.1, 0.09].map(x => ball({ at: [x, 0.17, -0.25], radius: 0.07, scale: [0.7, 1.3, 0.9], color: "#1e2524" })),
        ball({ at: [-0.02, 0.17, -0.36], radius: 0.066, scale: [1, 0.7, 1], color: "#313734" }),
        ball({ at: [-0.02, 0.186, -0.405], radius: 0.025, color: "#171e1d" }),
        [-0.064, 0.03].map(x => ball({ at: [x, 0.24, -0.335], radius: 0.011, color: "#b09c75" })),
        [-0.1, 0.1].map(x => ball({ at: [x, 0.07, -0.26], radius: 0.055, scale: [0.8, 0.7, 1.6], color: "#262e2b" })),
        Array.from({ length: 28 }, (_, i) => {
            const angle = (i % 7) / 7 * Math.PI * 2;
            return ball({ at: [Math.cos(angle) * 0.13, 0.18 + Math.abs(Math.sin(angle)) * 0.075, -0.16 + Math.floor(i / 7) * 0.1], radius: 0.043, color: i % 3 ? "#28312d" : "#333b35" });
        }),
        ball({ at: [0.1, 0.16, 0.24], radius: 0.07, scale: [0.7, 0.7, 1.3], color: "#26302b" }),
        group({ position: [0.4, 0.13, -0.18] }, [
            ball({ at: [0, 0, 0], radius: 0.12, color: "#398d88" }),
            [0, 1, 2].map(i => mesh({ rotation: [i * Math.PI / 3, Math.PI / 4, i * Math.PI / 3] }, { kind: "torus", args: [0.12, 0.005, 4, 24] }, { kind: "standard", color: "#c6ded2" }))
        ])
    ]);
}

function backgroundFurniture(): LayoutChildren {
    return [
        box({ at: [0.12, 0.028, 0.25], size: [2.28, 0.025, 2.35], color: "#969b90" }),
        [-0.85, -0.72, 1.22, 1.35].map(z => box({ at: [0.12, 0.043, z], size: [2.2, 0.003, 0.014], color: "#b4b7aa" })),
        group({ position: [-1.39, 0, 1.91], rotation: [0, -Math.PI / 2, 0], scale: [0.9, 1, 1] }, [
            box({ at: [0, 0.27, 0], size: [1.72, 0.34, 0.7], color: "#252c2a", roughness: 0.45 }),
            box({ at: [0, 0.65, 0.3], size: [1.72, 0.61, 0.14], color: "#29312d", roughness: 0.45 }),
            [-0.78, 0.78].map(x => box({ at: [x, 0.52, 0], size: [0.16, 0.44, 0.71], color: "#262e2a", roughness: 0.4 })),
            [-0.38, 0.37].map(x => box({ at: [x, 0.47, -0.05], size: [0.69, 0.13, 0.53], color: "#333b34", roughness: 0.4 })),
            box({ at: [-0.5, 0.68, 0.14], size: [0.31, 0.3, 0.1], color: "#b3ad94", rotation: [-0.2, 0, -0.12] })
        ]),
        box({ at: [1.1, 0.45, 2.37], size: [1.1, 0.85, 0.58], color: "#30352f" }),
        box({ at: [1.1, 0.9, 2.37], size: [1.15, 0.055, 0.63], color: "#272e29" }),
        [0.21, 0.46, 0.71].map(y => group({}, [
            box({ at: [1.1, y, 2.065], size: [1.02, 0.22, 0.025], color: "#343b33" }),
            box({ at: [1.1, y + 0.04, 2.04], size: [0.18, 0.015, 0.02], color: "#96977f", metalness: 0.5 })
        ])),
        group({ position: [1.415, 0, -2.17], rotation: [0, Math.PI / 2, 0] }, [
            box({ at: [0, 1.06, 0], size: [0.94, 2.1, 0.65], color: "#e5e5dc" }),
            [-0.23, 0.23].map(x => group({}, [
                box({ at: [x, 1.07, -0.34], size: [0.447, 2.02, 0.03], color: "#efeee6" }),
                box({ at: [x + (x < 0 ? 0.17 : -0.17), 1.0, -0.37], size: [0.018, 0.2, 0.025], color: "#737969" })
            ]))
        ]),
        box({ at: [-1.73, 1.66, -1.13], size: [0.025, 0.62, 0.47], color: "#7e6d55" }),
        box({ at: [-1.71, 1.66, -1.13], size: [0.01, 0.54, 0.39], color: "#d5ccb4" }),
        box({ at: [-1.699, 1.64, -1.13], size: [0.005, 0.26, 0.21], color: "#8b7455" })
    ];
}

function radio(): LayoutChildren {
    return group({ position: [1.13, 0.9225, 2.33] }, [
        box({ at: [0, 0.13, 0], size: [0.46, 0.25, 0.19], color: "#977951" }),
        box({ at: [-0.07, 0.13, -0.102], size: [0.23, 0.19, 0.02], color: "#3e4437" }),
        Array.from({ length: 9 }, (_, i) => box({ at: [-0.17 + i * 0.025, 0.13, -0.115], size: [0.007, 0.17, 0.004], color: "#8d8b6a" })),
        box({ at: [0.13, 0.18, -0.105], size: [0.12, 0.055, 0.015], color: "#d6bd7c", emissive: "#b28b3f" }),
        rod({ at: [0.13, 0.09, -0.115], radius: 0.03, height: 0.025, color: "#d0c39a", rotation: [Math.PI / 2, 0, 0] }),
        rod({ at: [0.13, 0.42, 0], height: 0.3, radius: 0.004, color: "#c1c5b7", rotation: [0, 0, -0.2] })
    ]);
}

export const roomLayout = {
  objectOrder: ["desk", "laptop", "bookshelf", "bed", "clothes", "coffee-table", "chess", "julio", "radio", "window"] as ObjectId[],
  parts: {
    shell: shell(), background: backgroundFurniture(),
    desk: desk(), laptop: laptop(), bookshelf: bookshelf(), bed: bed(), clothes: clothes(),
    "coffee-table": coffeeTable(), chess: chess(), julio: julio(), radio: radio(),
    window: mesh({ position: [0, 1.35, -2.68] }, { kind: "plane", args: [2.5, 2.65] }, { kind: "basic", color: "#c5dbe8", transparent: true, opacity: 0.13 }),
  },
  camera: {
    doorway: { camera: [0.28, 1.8, 2.45] as Vec3, target: [0, 0.9, -0.8] as Vec3 },
    bounds: { min: [-1.53, 0.5, -2.35] as Vec3, max: [1.53, 2.35, 2.55] as Vec3 },
    projection: { fov: 67, near: 0.03, far: 35 },
    controls: { minDistance: 0.45, maxDistance: 4, minPolarAngle: 0.22, maxPolarAngle: Math.PI * 0.64, smoothTime: 0.6, draggingSmoothTime: 0.15, dollySpeed: 0.35, truckSpeed: 0 },
  },
  lighting: {
    background: "#ced8d6",
    ambient: { intensity: 0.65, color: "#e2e9e8" },
    hemisphere: ["#d6e9ff", "#9a8260", 1.2] as [string, string, number],
    daylight: { position: [-1.7, 4.5, -4] as Vec3, color: "#e1efff", intensity: 2.4, "shadow-mapSize": [2048, 2048] as [number, number], "shadow-camera-left": -4, "shadow-camera-right": 4, "shadow-camera-top": 4, "shadow-camera-bottom": -4, "shadow-bias": -0.001 },
    contact: { position: [0, 0.02, 0] as Vec3, opacity: 0.3, scale: 7, blur: 2, far: 2.6, resolution: 256, frames: 1 },
  },
  primitives: { boxRoughness: 0.75, boxEmissiveIntensity: 0.5, ballScale: [1, 1, 1] as Vec3, ballRoughness: 0.9, ballSegments: [32, 20] as [number, number], rodRadius: 0.015, rodSegments: 32, rodRoughness: 0.5 },
  rounding: { radius: 0.03, thinPartLimit: 0.45, smoothness: 2, bevelSegments: 2, steps: 1 },
  hover: { outline: { color: "#bad9cf", opacity: 0.3, thickness: 1.6, transparent: true, angle: 0 }, windowOpacity: 0.23 },
  pixelRatio: [1, 1.5] as [number, number],
};
