export const victoryConfig = Object.freeze({
  asset: 'assets/images/arcade/avatar-laurea-victory.png', width:704, height:1344,
  anchor: Object.freeze({x:.5,y:.045,width:.82,capOriginY:.71875,tilt:-4,drop:.2}),
  timing: Object.freeze({darken:.4,zoom:.8,capReveal:.4,descent:1,celebration:.9,message:.5}),
  effects:Object.freeze({starsIn:.25,starsOut:.35}),
  title:'MISSION COMPLETE!',text:'Finalmente Dottoressa!',
});
export const assetURL = (path, base = import.meta.env?.BASE_URL || '/') => base + path;
export const validVictoryAsset = image => image.naturalWidth===victoryConfig.width && image.naturalHeight===victoryConfig.height;
