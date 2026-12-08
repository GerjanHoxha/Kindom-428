// pages
const pages=['home','leadership','why','news','migration'];
const show=()=>{const h=location.hash.slice(1),p=pages.includes(h)?h:'home';
  document.querySelectorAll('[data-p]').forEach(e=>e.classList.toggle('on',e.dataset.p===p));
  document.querySelectorAll('.links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+p));
  scrollTo(0,0);};
addEventListener('hashchange',show);show();
