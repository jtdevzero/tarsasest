// Full-document adapter: no old runtime is imported and no game/session storage is touched.
const club=new URL('../../',import.meta.url),pair=location.pathname.includes('/paros/');
function mount(){document.documentElement.dataset.nexus=pair?'pair':'club';const header=document.querySelector('header.top');if(!header||header.querySelector('.club-return'))return;const link=document.createElement('a');link.className='club-return';link.href=new URL(pair?'#pair-games':'#games',club).href;link.textContent='Klub';link.setAttribute('aria-label',pair?'Vissza a páros játéktárba':'Vissza a klub játéktárába');header.append(link);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
