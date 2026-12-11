import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
// STEP 10.6 ships the shared game, while its diagnostic UI remains development-only.
export async function assertArcadeProduction(){
 let source='';for(const file of await readdir(new URL('../../dist/assets/',import.meta.url)))if(/\.(js|css)$/.test(file))source+=await readFile(new URL('../../dist/assets/'+file,import.meta.url),'utf8');
 assert.match(source,/GRADUATION • ARCADE/);assert.match(source,/Missione: Dottoressa/);
 assert.doesNotMatch(source,/ · Mosse | · Celle |Obiettivo finale disponibile nello STEP 10\.5|Simula completamento|demo-intro/);
}
