// Row-major positions are explicit so sorting, filtering and new titles never shift artwork.
export const covers = [
  'impostor','never','likely','bomb','wolf','codes','taboo','act','wave','story','bluff','scale',
  'estimate','dreams','activity18','homlok','harry-potter','atkozott','quickfive','arcade',
  'fest-melody','fest-rebus','fest-era','fest-atlas','fest-vault','fest-casebook','fest-echo',
  'fest-tale','fest-recall','fest-derby','closer','radar','truth','match','honest','quiz',
  'memories','future','bucket','spin','dice','jackpot','wish','scene','pair-banner','arena','party18'
];
const online=['online-quiz','online-picture','online-poll','online-party-likely','online-party-bluff','online-party-bid','online-party-draw','online-party-race'];
const featured=[...Array.from({length:8},(_,i)=>'table-'+i),'party18','arena','pair-banner','activity-hub'];
export function cover(id){
  const special=featured.indexOf(id);
  if(special>=0)return `<div aria-hidden="true" class="nx-cover deck-club col-${special%4} row-${Math.floor(special/4)}"></div>`;
  const n=id.startsWith('online-')&&online.includes(id)?48+online.indexOf(id):covers.indexOf(id);
  if(n<0)return '';
  return `<div aria-hidden="true" class="nx-cover deck-${Math.floor(n/12)} col-${n%4} row-${Math.floor(n/4)%3}"></div>`;
}
