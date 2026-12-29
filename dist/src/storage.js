import {decodeSave,emptySave,saveLayout,recordCompletion,SAVE_LIMIT} from "./save-model.js";
export const SAVE_KEY="parcel-panic-save-v2";
// The only private-payload browser storage boundary. Never enumerate the origin.
export function saveSnapshot(device){return (device??localStorage).getItem(SAVE_KEY);}
export function loadSave(device){try{return decodeSave((device??localStorage).getItem(SAVE_KEY));}catch{return null;}}
export function persistSave(save,device){
 try{
  const storage=device??localStorage,raw=JSON.stringify(save);
  if(raw.length>SAVE_LIMIT)return false;
  storage.setItem(SAVE_KEY,raw);
  return storage.getItem(SAVE_KEY)===raw;
 }catch{return false;}
}
export function clearSave(){try{localStorage.removeItem(SAVE_KEY);return localStorage.getItem(SAVE_KEY)===null;}catch{return false;}}

// Only the active contract is replaced. Compare it to what this tab actually read.
export function openDesigns(device){
 let baseline,known;
 function snapshot(){
  const raw=saveSnapshot(device);
  if(raw===baseline&&known)return {raw,data:known};
  const data=raw===null?emptySave():decodeSave(raw);
  return {raw,data};
 }
 function read(){
  try{
   const {raw,data}=snapshot();
   if(!data)return null;
   baseline=raw;
   known=data;
   return raw===null?null:known;
  }catch{return null;}
 }
 const initial=read();
 function save(id,layout,assisted,win){
  try{
   const {raw,data}=snapshot();
   if(!data||!known)return {ok:false};
   if(raw!==baseline && (raw===null ||
       JSON.stringify(data.entries[id])!==JSON.stringify(known.entries[id])))return {ok:false,conflict:true};
   const next=win?recordCompletion(data,win):saveLayout(data,id,layout,assisted);
   if(!persistSave(next,device))return {ok:false};
   known=next;
   baseline=JSON.stringify(next);
   return {ok:true,save:next};
  }catch{return {ok:false};}
 }
 return {initial,read,save,readable:baseline!==undefined};
}
