import sharp from 'sharp';
const dest = "public/models/room-v2";
for (const mode of ["day", "night"]) {
  for (const layer of ['sky','reflection','light']) {
    const src = layer === 'light' ? 'phase6/'+mode : 'room-v2-phase5-5-textures/'+mode+'-'+layer;
    await sharp('blender/'+src+'.png').webp({quality:96, effort:5}).toFile(dest+'/'+mode+'-'+layer+'.webp');
  }
}
