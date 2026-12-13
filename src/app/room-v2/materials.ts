import * as T from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { emission, lights } from "../../../public/models/room-v2/interactions.json";

// Only batch rigid siblings within the same pivot. Keep all selectable
// objects, skin bindings and the source GLB hierarchy independent.
function batch(root: T.Object3D) {
  const groups = new Map<string,T.Mesh[]>();
  root.traverse(mesh => {
    if (!(mesh instanceof T.Mesh) || mesh instanceof T.SkinnedMesh || mesh.children.length ||
        mesh.userData.interactionId || mesh.material.transparent || !mesh.parent) return;
    const key = [mesh.parent.uuid, mesh.material.uuid, ...Object.keys(mesh.geometry.attributes)].join("/");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(mesh);
  });
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const [first] = group;
    const geometry = mergeGeometries(group.map(mesh => {
      mesh.updateMatrix();
      return mesh.geometry.clone().applyMatrix4(mesh.matrix);
    }));
    if (!geometry) continue;
    const merged = new T.Mesh(geometry, first.material);
    merged.name = first.name + " batch";
    merged.castShadow = first.castShadow;
    merged.receiveShadow = true;
    first.parent!.add(merged);
    group.forEach(mesh => mesh.removeFromParent());
  }
}

export function prepareRoom(source: T.Group, textures: T.Texture[]) {
  const root = clone(source);
  const blend = { value: 0 };
  for (const texture of textures) {
    texture.flipY = false;
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }
  const [day, night, sky, dusk, reflection, evening] = textures;
  day.channel = night.channel = 1;
  const pane = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { blend, sky: {value: sky}, dusk: {value: dusk}, reflection: {value: reflection}, evening: {value: evening} },
    vertexShader: `
      varying vec2 paneUv;
      varying float incidence;
      void main() {
        paneUv=uv;
        incidence=abs(normalize(normalMatrix*normal).z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 paneUv;
      varying float incidence;
      uniform float blend;
      uniform sampler2D sky, dusk, reflection, evening;
      void main() {
        vec3 city=mix(texture2D(sky,paneUv).rgb,texture2D(dusk,paneUv).rgb,blend);
        vec3 room=mix(texture2D(reflection,paneUv).rgb,texture2D(evening,paneUv).rgb,blend);
        float fresnel=.035+.965*pow(1.-incidence,5.);
        float gain=min(mix(.13,.21,blend),fresnel*mix(1.94,3.3,blend));
        gl_FragColor=vec4(city+(1.-city)*room*gain,1.);
        #include <colorspace_fragment>
      }`,
  });
  const materials = new Map<string,T.MeshStandardMaterial>();
  const emitters: Array<(t:number)=>void> = [];
  root.traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return;
    if (mesh.userData.windowSurface) {
      mesh.material = pane;
      return;
    }
    const baked = Boolean(mesh.userData.lightmap_receiver);
    mesh.castShadow = !baked;
    mesh.receiveShadow = true;
    const original = mesh.material as T.MeshStandardMaterial;
    const key = original.uuid + baked;
    if (!materials.has(key)) {
      const mat = original.clone();
      materials.set(key, mat);
      const values = emission[mat.name as keyof typeof emission];
      if (values) {
        const [a,b] = values.map(v => new T.Color().fromArray(v));
        mat.emissiveIntensity = 1;
        emitters.push(t => mat.emissive.lerpColors(a,b,t));
      }
      if (!baked && !values) {
        // Broad softbox reflection on dark finishes and warm return from the floor.
        mat.onBeforeCompile = shader => {
          shader.uniforms.blend = blend;
          shader.fragmentShader = "uniform float blend;\n" + shader.fragmentShader.replace("#include <opaque_fragment>", `
            float rim = pow(1.-abs(dot(normal,geometryViewDir)), 2.);
            vec3 bounce = mix(vec3(1.,.91,.87),vec3(.48,.50,.74),blend);
            outgoingLight += bounce*(.013+.023*rim+.011*normal.y)*(1.+metalnessFactor);
            #include <opaque_fragment>`);
        };
      }
      if (mat.name.endsWith("Mandarin enamel")) {
        emitters.push(t => mat.emissive.setRGB(.39*t,.073*t,.005*t));
      }
      if (baked) {
        mat.lightMap = day;
        mat.onBeforeCompile = shader => {
          shader.uniforms.blend = blend;
          shader.uniforms.eveningMap = {value:night};
          shader.fragmentShader = `uniform float blend; uniform sampler2D eveningMap;\n` +
            shader.fragmentShader.replace("#include <shadowmap_pars_fragment>",
              "#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>")
            .replace("#include <opaque_fragment>", `
              vec3 light=mix(texture2D(lightMap,vLightMapUv).rgb, texture2D(eveningMap,vLightMapUv).rgb, blend);
              outgoingLight=diffuseColor.rgb*light*mix(1.58,1.69,blend)*mix(.60,1.,getShadowMask()) + reflectedLight.directDiffuse*blend*.24;
              #include <opaque_fragment>`);
        };
      }
    }
    mesh.material = materials.get(key)!;
  });
  batch(root);
  const fill = new T.HemisphereLight(0xffffff, 0xffdec1);
  const sun = new T.DirectionalLight();
  sun.position.set(-2.05,7,-2.6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:.1,far:14});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.radius = 10;
  // The preview only changes light intensity. Refresh on any future pose change.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  sun.shadow.normalBias = .008;
  sun.shadow.bias = -.00025;
  root.add(fill,sun);
  function lamp(name:string,color:number,power:number,range:number) {
    const bulb = new T.PointLight(color,0,range);
    bulb.position.fromArray(lights.night.find(l => l.name === name)!.position);
    root.add(bulb);
    emitters.push(t => bulb.intensity = power*t);
  }
  lamp("Amber pool",0xff8028,.79,1.45);
  lamp("Violet bias",0x9a54ff,.085,.75);
  lamp("Blue bias",0x348aff,.09,.75);
  lamp("Bedside glow",0xff9350,.30,1.2);
  lamp("Silver fur edge",0xa9cfff,.26,1.15);
  lamp("Shelf bounce",0xffac68,.59,1.85);
  lamp("Evening fill",0xffd39b,.67,2.6);
  const warm = new T.Color(0xffefd9), cool = new T.Color(0x8faeff);
  const white = new T.Color(0xffffff), blue = new T.Color(0xa1b4e9);
  let start=0, from=0, to=0;
  return {
    root, blend,
    transition(night:boolean, instant:boolean) {
      start = performance.now();
      to = Number(night);
      from = instant ? to : blend.value;
    },
    update() {
      const progress = T.MathUtils.smoothstep(performance.now()-start,0,850);
      const t = blend.value = T.MathUtils.lerp(from,to,progress);
      fill.color.lerpColors(white,blue,t);
      fill.groundColor.lerpColors(warm,cool,t);
      fill.intensity = 2.09-.71*t;
      sun.color.lerpColors(warm,cool,t);
      sun.intensity = 2.3-1.24*t;
      emitters.forEach(fn => fn(t));
      return progress < 1 && from !== to;
    }
  };
}
