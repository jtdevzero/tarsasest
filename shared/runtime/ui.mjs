import {updateThemeColor} from '../core/theme.mjs';
export const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const button=(label,action,kind='primary',attrs='')=>`<button type="button" class="${kind}" data-action="${action}" ${attrs}>${esc(label)}</button>`;
export const header=(title,exitLabel='Kilépés')=>`<header class="game-head"><strong>${esc(title)}</strong><div class="row">${button('◐','theme','secondary','aria-label="Világos és sötét nézet váltása"')}${button(exitLabel,'exit','secondary')}</div></header>`;
// Háromfokú dobogó a végeredményhez. players: [{name,score,rank,figure}] rangsor szerint; a figure megbízható HTML (klubfigura).
// Díszítő elem (aria-hidden): a teljes, felolvasható rangsor mindig külön listában is szerepel.
export function podium(players){const top=players.filter(p=>p.rank<=3).slice(0,3);if(!top.length)return '';return `<div class="podium" aria-hidden="true">${top.map((p,i)=>`<div class="podium-place place-${p.rank} slot-${i}"><div class="podium-figure">${p.figure||`<span class="podium-initial">${esc([...String(p.name)][0]||'?')}</span>`}</div><span class="podium-name">${esc(p.name)}</span><div class="podium-step"><b>${p.rank}</b><small>${esc(p.score)} pont</small></div></div>`).join('')}</div>`;}
export function toggleTheme(){const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;updateThemeColor();try{localStorage.setItem('tarsas.theme.v1',next);}catch{}}
export function exitDialog(root,{title,description,confirm='Kilépés',onConfirm}){
  const dialog=document.createElement('dialog');dialog.className='game-dialog';dialog.setAttribute('aria-labelledby','game-exit-title');dialog.innerHTML=`<h2 id="game-exit-title">${esc(title)}</h2><p>${esc(description)}</p><div class="stack">${button('Maradok','stay')}${button(confirm,'leave','secondary')}</div>`;
  dialog.addEventListener('click',event=>{const action=event.target.closest('[data-action]')?.dataset.action;if(action==='stay'){dialog.close();dialog.remove();}if(action==='leave'){dialog.close();dialog.remove();onConfirm();}});
  dialog.addEventListener('cancel',()=>dialog.remove());root.append(dialog);dialog.showModal();return ()=>{dialog.close();dialog.remove();};
}
// Külön termékbeállítás; nincs automatikus hang a privát páros felületen.
let audio=null;const oscillators=new Set();
function preferences(options){if(options)return options;try{return JSON.parse(localStorage.getItem('tarsasest.feedback.club.v1'))||{};}catch{return {};}}
export function prepareFeedback(options){
  if(!preferences(options).sound)return null;
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;if(!audio||audio.state==='closed')audio=new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});return audio;}catch{return null;}
}
export function releaseFeedback(){for(const o of oscillators)try{o.stop();}catch{}oscillators.clear();if(audio)audio.close().catch(()=>{});audio=null;}
export function feedback(kind='tap',options=null){
  const settings=preferences(options);
  if(settings?.haptic)try{navigator.vibrate?.(kind==='end'?[30,50,30]:12);}catch{}
  if(!settings?.sound)return;
  try{const ctx=prepareFeedback(settings);if(!ctx)return;const o=ctx.createOscillator(),gain=ctx.createGain();o.type='sine';o.frequency.value=kind==='end'?440:kind==='correct'?740:560;gain.gain.setValueAtTime(.035,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.12);o.connect(gain);gain.connect(ctx.destination);oscillators.add(o);o.start();o.stop(ctx.currentTime+.12);o.onended=()=>oscillators.delete(o);}catch{}
}
