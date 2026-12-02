import {inflateSync} from 'node:zlib';

/** Decoder minimo per gli screenshot PNG RGB/RGBA a 8 bit prodotti da CDP. */
export function decodePng(buffer) {
  let offset=8,width,height,channels;
  const chunks=[];
  while(offset<buffer.length){
    const size=buffer.readUInt32BE(offset),type=buffer.toString('ascii',offset+4,offset+8);
    const data=buffer.subarray(offset+8,offset+8+size);
    if(type==='IHDR'){
      width=data.readUInt32BE(0);height=data.readUInt32BE(4);
      if(data[8]!==8||![2,6].includes(data[9])||data[12]!==0)throw Error('PNG non supportato');
      channels=data[9]===6?4:3;
    }
    if(type==='IDAT')chunks.push(data);
    offset+=size+12;
  }
  const raw=inflateSync(Buffer.concat(chunks)),stride=width*channels,pixels=new Uint8Array(stride*height);
  let source=0;
  function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
  for(let y=0;y<height;y++){
    const filter=raw[source++];
    for(let x=0;x<stride;x++){
      const index=y*stride+x,a=x>=channels?pixels[index-channels]:0,b=y?pixels[index-stride]:0,c=y&&x>=channels?pixels[index-stride-channels]:0;
      const prediction=[0,a,b,Math.floor((a+b)/2),paeth(a,b,c)][filter];
      if(prediction===undefined)throw Error('Filtro PNG non supportato');
      pixels[index]=(raw[source++]+prediction)&255;
    }
  }
  return{width,height,channels,pixels};
}

export function compareInk(masked,full){
  const a=decodePng(masked),b=decodePng(full);
  if(a.width!==b.width||a.height!==b.height)throw Error('Screenshot di dimensioni differenti');
  let reference=0,missing=0,difference=0;
  for(let i=0;i<b.width*b.height;i++){
    const x=i*a.channels,y=i*b.channels;
    if(b.pixels[y]>40&&b.pixels[y+1]>30&&b.pixels[y]>b.pixels[y+2]*1.15){
      reference++;
      if(a.pixels[x]<b.pixels[y]-10)missing++;
      difference+=Math.abs(a.pixels[x]-b.pixels[y]);
    }
  }
  return{reference,missing,coverage:reference?1-missing/reference:1,meanDifference:reference?difference/reference:0};
}
