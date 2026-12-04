import {createQuizModel} from './quiz-model.js';
export function createQuizProgress(config,key,storage=()=>globalThis.localStorage){
 let memory;
 try{memory=JSON.parse(storage().getItem(key))}catch{}
 return {
  model:()=>createQuizModel(config,memory),
  save(model){memory=model.serialize();try{storage().setItem(key,JSON.stringify(memory))}catch{}},
  reset(){memory=undefined;try{storage().removeItem(key)}catch{}},
 };
}
