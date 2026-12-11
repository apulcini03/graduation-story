// Disegni originali: geometria monocromatica, senza risorse esterne.
const paths = {
  console: ['M31 10H89Q97 10 97 19V82Q97 92 87 92H33Q23 92 23 82V19Q23 10 31 10Z','M32 20H88V58H32Z','M40 66V84M31 75H49M74 69H82M74 79H82','M41 28H50V37H59V46H78M41 46H49M68 28H79V37'],
  book: ['M16 24Q35 16 60 28Q85 16 104 24V78Q83 70 60 82Q37 70 16 78Z','M60 28V82','M26 34Q40 30 50 36M26 44Q40 40 50 46M70 36Q84 30 94 34M70 46Q84 40 94 44'],
  document: ['M28 14H76L92 30V86H28Z','M76 14V30H92','M40 38H69M40 49H73M40 60H60','M72 76L95 45L103 51L80 82L69 87Z','M95 45L99 39L107 45L103 51'],
  experiment: ['M45 14H75M50 14V45L26 80Q23 88 34 88H86Q97 88 94 80L70 45V14','M39 64H81','M45 75H46M65 70H66M74 81H75','M56 35H57M63 47H64'],
  cap: ['M12 38L60 18L108 38L60 58Z','M30 46V66Q60 86 90 66V46','M104 40V73','M100 73H108V83H100Z'],
};
export function createIllustration(name) {
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 120 100');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('narrative-illustration');
  for(const d of paths[name] || []){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path)}
  return svg;
}
