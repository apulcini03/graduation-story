import { readMotionDuration } from './motion.js';
import { createSignatureGraphic, createNativeSignatureGraphic } from './signature-layout.js';

export function readSignatureTiming(scope) {
  return Object.fromEntries(Object.entries({ before: 'pause', min: 'min', max: 'max', character: 'character', after: 'settle' })
    .map(([name,token])=>[name,readMotionDuration(scope,`--duration-signature-${token}`)]));
}

export function signatureDuration(text, timing) {
  const length = Array.from(text.normalize('NFC').replace(/\s/g,'')).length;
  return Math.min(timing.max,Math.max(timing.min,length*timing.character));
}

/** Segmento della timeline principale, mai una timeline autonoma. */
export function createSignatureAnimation({ element, scope, pathProvider, forceFallback = false }) {
  let graphic;
  let layout;
  let active = false;
  let shown = false;
  let progress = 0;
  let total = 0;
  let mode = 'static';
  let saved;
  const observer = new ResizeObserver(refresh);

  function removeGraphic() { graphic?.node.remove(); graphic = undefined; }
  function update(value) {
    if (!active) return;
    progress = Math.max(0,Math.min(1,value));
    element.dataset.signatureProgress = String(progress);
    if (mode === 'svg') {
      let remaining = progress*total;
      for (const path of graphic.paths) {
        const drawn = Math.min(path.length,Math.max(0,remaining));
        path.node.style.visibility = drawn>0 ? 'visible' : 'hidden';
        path.node.setAttribute('stroke-dashoffset',Math.max(0,path.length-drawn));
        remaining -= path.length;
      }
    } else {
      const padding = parseFloat(layout.style.fontSize);
      graphic.spans.forEach((span,index)=>{
        const fraction=Math.max(0,Math.min(1,progress*graphic.spans.length-index));
        span.style.visibility=fraction>0?'visible':'hidden';
        const width=span.getBoundingClientRect().width;
        span.style.clipPath=fraction===1?'none':`inset(${-padding}px ${width+padding-fraction*(width+padding*2)}px ${-padding}px ${-padding}px)`;
        span.style.webkitClipPath=span.style.clipPath;
      });
    }
  }

  function build() {
    removeGraphic();
    try {
      if(forceFallback) throw new Error('Fallback richiesto');
      graphic = createSignatureGraphic(element,{pathProvider});
      layout = graphic.layout;
      total = graphic.paths.reduce((sum,path)=>sum+path.length,0);
      mode = 'svg';
      delete element.dataset.signatureFallback;
      element.style.opacity = '0';
      element.style.visibility = 'hidden';
    } catch (error) {
      mode = 'clip';
      element.dataset.signatureFallback=error.message;
      graphic=createNativeSignatureGraphic(element);
      layout=graphic.layout;
    }
    element.style.opacity='0';element.style.visibility='hidden';
    if(shown)graphic.node.style.visibility='visible';
    element.dataset.signatureMode = mode;
    element.dataset.signatureLines = String(layout.lines.length);
    update(progress);
  }

  function refresh() {
    if(!active) return;
    const box=element.getBoundingClientRect();
    const style=getComputedStyle(element);
    const font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if(layout&&Math.abs(box.width-layout.box.width)<.1&&Math.abs(box.height-layout.box.height)<.1&&font===layout.font) return;
    // L'overlay è assoluto: ricostruire le maschere non modifica la composizione.
    build();
  }
  function onFonts() { if(active) build(); }

  function cancel() {
    active = false;
    observer.disconnect();
    document.fonts?.removeEventListener?.('loadingdone',onFonts);
    removeGraphic();
    if(saved) for(const [property,value] of saved) {
      if(value) element.style.setProperty(property,value);
      else element.style.removeProperty(property);
    }
    saved = undefined;
    delete element.dataset.signatureProgress;
    delete element.dataset.signatureMode;
    delete element.dataset.signatureLines;
    delete element.dataset.signatureFallback;
    progress = 0;
    shown = false;
  }

  function finish() {
    if(active) update(1);
    active = false;
    observer.disconnect();
    document.fonts?.removeEventListener?.('loadingdone',onFonts);
    element.style.opacity = '1';
    element.style.visibility = 'visible';
    element.style.removeProperty('clip-path');
    element.style.removeProperty('-webkit-clip-path');
    removeGraphic();
    element.dataset.signatureProgress = '1';
  }

  return {
    prepare() {
      cancel();
      saved = ['opacity','visibility','clip-path','-webkit-clip-path'].map(property=>[property,element.style.getPropertyValue(property)]);
      active = true;
      build();
      observer.observe(element);
      document.fonts?.addEventListener?.('loadingdone',onFonts);
    },
    appendTo(timeline, phase) {
      const timing = readSignatureTiming(scope);
      const pen = { value: 0 };
      timeline.addLabel('signature-pause')
        .call(()=>phase('signature-pause'))
        .to({}, {duration:timing.before})
        .addLabel('signature')
        .call(()=>{
          phase('signature');
          shown = true;
          update(0);
          graphic.node.style.visibility='visible';
        })
        .to(pen,{value:1,duration:signatureDuration(element.textContent,timing),ease:'none',onUpdate:()=>update(pen.value)})
        .addLabel('signature-settle')
        .call(()=>{update(1);phase('signature-settle');})
        .to({}, {duration:timing.after});
    },
    finish, cancel, destroy: cancel,
  };
}
