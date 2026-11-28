const MAX_IMAGE_BYTES=5*1024*1024;
const MAX_SCAN_SIDE=2200;

export function validIdentityImages(files){
  return files.length>=1&&files.length<=2&&files.every(file=>
    file.size>0&&file.size<=MAX_IMAGE_BYTES&&
    (/^image\/(jpeg|png)$/i.test(file.type)||(!file.type&&/\.(jpe?g|png)$/i.test(file.name)))
  );
}

export async function prepareIdentityImage(file,signal){
  signal.throwIfAborted();
  const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
  const canvas=document.createElement('canvas');
  try{
    signal.throwIfAborted();
    const scale=Math.min(1,MAX_SCAN_SIDE/Math.max(bitmap.width,bitmap.height));
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d',{alpha:false});
    if(!context)throw new Error('Image canvas unavailable');
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.imageSmoothingQuality='high';
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.92));
    signal.throwIfAborted();
    if(!image||image.type!=='image/jpeg')throw new Error('Image encoding failed');
    return image;
  }finally{
    bitmap.close();
    canvas.width=0;
    canvas.height=0;
  }
}
