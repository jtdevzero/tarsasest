import {BANK as BASE,BY_ID as BASE_ID,CATEGORIES as BASE_CATS,categoryLabel,filterBank as baseFilter} from './bank.mjs?v=73';
import {WIKIDATA} from './bank/wikidata.mjs';
export {categoryLabel};
// A megőrzött 5000 elemű bank érintetlen marad (a régi összeállítások index szerint hivatkoznak rá); a Wikidata-csomag ehhez adódik hozzá.
const fold=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLocaleLowerCase('hu');
export const BANK=[...BASE,...WIKIDATA];
export const BY_ID=new Map([...BASE_ID,...WIKIDATA.map(q=>[q.id,q])]);
export const CATEGORIES=[...new Set([...BASE_CATS,...WIKIDATA.map(q=>q.category)])].sort((a,b)=>a.localeCompare(b,'hu'));
export function filterBank(filter={}){
 const base=baseFilter(filter),{category='',difficulty='',kind='quiz',search=''}=filter;
 if(kind!=='quiz')return base;
 const label=categoryLabel(category),level=Number(difficulty),query=fold(search);
 return [...base,...WIKIDATA.filter(q=>(!category||q.category===label)&&(!difficulty||q.difficulty===level)&&(!query||fold(q.text).includes(query)))];
}
