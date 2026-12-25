import {parseGIF,decompressFrame} from 'gifuct-js';
function canvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d',{willReadFrequently:true})
}
function valid(w,h){if(w<1||h<1||w*h>8000000||w>8192||h>8192)throw Error('图像尺寸超过处理范围。')}
export async function encode(f,img,fit,ms){
 if(f.size>24000000)throw Error('文件超过 24 MB。')
 let buf=await f.arrayBuffer(),gif=String.fromCharCode(...new Uint8Array(buf,0,Math.min(3,buf.byteLength)))==='GIF'?parseGIF(buf):null
 let w=gif?gif.lsd.width:img.naturalWidth,h=gif?gif.lsd.height:img.naturalHeight
 valid(w,h)
 let frames=gif?gif.frames.filter(x=>x.image):[null],n=frames.length
 if(!n||n>141)throw Error('检测到 '+n+' 帧，键盘支持 1 至 141 帧。请先缩短动画。')
 if(n*w*h>120000000)throw Error('请先缩小 GIF 尺寸。')
 let src=canvas(w,h),dst=canvas(240,135),out=new Uint8Array(Math.ceil((256+64800*n)/4096)*4096),scale=Math[fit==='cover'?'max':'min'](240/w,135/h)
 out[0]=n
 for(let i=0;i<n;i++){
  let fr=frames[i],patch,prior
  if(gif){
   const d=fr.image.descriptor
   valid(d.width,d.height)
   if(d.left+d.width>w||d.top+d.height>h)throw Error('帧超出画布范围。')
   patch=decompressFrame(fr,gif.gct,true)
   if(patch.disposalType===3)prior=src.getImageData(0,0,w,h)
   let layer=canvas(d.width,d.height)
   layer.putImageData(new ImageData(patch.patch,d.width,d.height),0,0)
   src.drawImage(layer.canvas,d.left,d.top)
   layer.canvas.width=1
  }else src.drawImage(img,0,0)
  out[i+1]=Math.max(1,Math.min(255,Math.round((ms||patch?.delay||100)/2)))
  dst.fillStyle='black';dst.fillRect(0,0,240,135)
  dst.drawImage(src.canvas,(240-scale*w)/2,(135-scale*h)/2,scale*w,scale*h)
  let pixels=dst.getImageData(0,0,240,135).data,k=256+64800*i
  for(let j=0;j<pixels.length;j+=4){
   let rgb=(pixels[j]>>3)<<11|(pixels[j+1]>>2)<<5|(pixels[j+2]>>3)
   out[k++]=rgb&255;out[k++]=rgb>>8
  }
  if(prior)src.putImageData(prior,0,0)
  else if(patch?.disposalType===2){let d=patch.dims;src.clearRect(d.left,d.top,d.width,d.height)}
  if(!window.studioChecking&&i%8===7)await new Promise(r=>setTimeout(r,0))
 }
 return out
}
export function binary(buf){
 let chunks=[]
 for(let i=0;i<buf.length;i+=24576)chunks.push(btoa(String.fromCharCode(...buf.subarray(i,i+24576))))
 return chunks.join('')
}
export { GIFEncoder, quantize, applyPalette } from 'gifenc';
