// Csak RAM; a hívó soha nem kap exportálható mentési reprezentációt.
export function createPrivateSession(value) {
  let state=value, visible=false;
  return Object.freeze({persistence:'memory-only',cover(){visible=false;},open(){visible=true;},reveal(){return visible?state:null;},clear(){state=null;visible=false;}});
}
