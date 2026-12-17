'use strict';
const get = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const links = all('nav a');
const menu = get('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  get('nav').classList.toggle('open',open);
}
menu.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.getAttribute('aria-expanded')==='true'){setMenu(false);menu.focus()}
});
const sections = links.map(a=>get(a.hash));
function highlight(){
  let active = 0;
  sections.forEach((s,i)=>{if (s.getBoundingClientRect().top<=innerHeight*.33)active=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)active=links.length-1;
  links.forEach((a,i)=>{
    if(i===active)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
highlight();

const images = all('.stage img');
const modes = all('.modes button');
let view=0;
modes.forEach((button,i)=>{
  button.addEventListener('click',()=>{
    view=i;
    get('.stage').dataset.layer=button.dataset.view;
    images.forEach((img,j)=>{img.hidden=i!==j});
    modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    get('#view-note').textContent=images[i].dataset.description;
  });
  button.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    const next=modes[(i+(e.key==='ArrowRight'?1:-1)+modes.length)%modes.length];
    next.focus(); next.click();
  });
});
const dialog = get('dialog');
get('.zoom').addEventListener('click',()=>{
  const src=images[view];
  get('dialog img').src=src.src;
  get('dialog img').alt=src.alt;
  get('dialog p').textContent=src.dataset.description;
  dialog.showModal();
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});

const slider = get('#slider');
const presets = all('[data-preset]');
function updateGrasp(){
  const target=Number(slider.value);
  const gap=Math.max(76,target);
  get('#target').value=target;
  get('#actual').value=gap;
  slider.setAttribute('aria-valuetext',target+' millimeters target, '+gap+' millimeters actual');
  get('#jaw-shape').setAttribute('transform','translate('+(76-gap)+' 0)');
  get('#target-lines').setAttribute('transform','scale('+(target/68)+' 1)');
  presets.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.preset)===target)));
}
presets.forEach(b=>b.addEventListener('click',()=>{
  slider.value=b.dataset.preset;
  updateGrasp();
}));
slider.addEventListener('input',updateGrasp);
updateGrasp();

const copyButton=get('#copy');
let resetCopy;
copyButton.addEventListener('click',async()=>{
  const text=get('code');
  try{
    await navigator.clipboard.writeText(text.textContent);
    get('#copy span').textContent=copyButton.dataset.copied;
  }catch{
    const range=document.createRange();
    range.selectNodeContents(text);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    get('#copy span').textContent=copyButton.dataset.fallback;
  }
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>get('#copy span').textContent='Copy',2600);
});
