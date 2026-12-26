// A színt a játék azonosítója adja, a szűrés és a sorrend nem módosítja.
export function hue(id){
 const key=id.replace(/^(solo\/|fest-|play-online\/)/,'');
 const signature={activity:168,act:168,activity18:333,adult:333,league:43,arena:195,party5:264,pair:350,home:267};
 return Object.hasOwn(signature,key)?signature[key]:Array.from(key).reduce((n,c)=>(n*31+c.codePointAt(0))%360,233);
}
