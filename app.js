{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const embed=(()=>{try{return self!==top}catch{return true}})();

// Remixes na ordem escolhida pelo VINDAZ (não é alfabética)
const SC='https://soundcloud.com/intersect166/';
const R=[
 ['Band d’Glock','VINDAZ Remix, 130 BPM','glock','band-dglock-free-download'],
 ['Dracula','Tame Impala, 130 BPM','dracula','tame-impala-dracula-intersect'],
 ['Circus','Britney Spears, 130 BPM','circus','britney-spears-circus'],
 ['1, 2 Step','Ciara, 130 BPM','step','ciara-1-2-step-intersect-remix'],
 ['Elektro','Outwork, 124 BPM','elektro','elektro-vindaz-intersect-remix'],
 ['Keep Their Heads Ringin','Dr. Dre, 126 BPM','ringin','dr-dre-keep-your-heads-ringing']];
// Os dois remixes com vídeo em Faixas não se repetem nos discos
$('[data-remixes]').innerHTML=R.filter(r=>!['glock','ringin'].includes(r[2])).map(([t,a,i,u])=>`<a href="${SC+u}"><img loading="lazy" src="img/dk-${i}.jpg" alt="Disco de ${t}"><b>${t}</b><span>${a}</span></a>`).join('');
$('[data-free]').innerHTML=R.map(([t,a,i,u])=>`<div class="tr o"><img loading="lazy" src="img/dk-${i}.jpg" alt=""><div><b>${t}</b><span>${a}</span></div><a class="btn" href="${SC+u}">Baixar no SoundCloud</a></div>`).join('');
// Player: um aberto por vez. O som vem do SoundCloud; dentro do visualizador do Claude (embed) ficam só os links
$$('[data-player]').forEach(pl=>{
pl.innerHTML=R.map(([t,a,i,u],k)=>`<li><button data-k="${k}" aria-label="Ouvir ${t}" aria-expanded="false"><img loading="lazy" src="img/dk-${i}.jpg" alt=""><i aria-hidden="true"></i></button><div><b>${t}</b><span>${a}</span></div><a href="${SC+u}">SoundCloud</a></li>`).join('');
const quadro=document.createElement('iframe');quadro.allow='autoplay; encrypted-media';quadro.loading='lazy';
const toca=(k,auto)=>{const li=pl.children[k],on=li.classList.contains('on');
 [...pl.children].forEach(x=>{x.classList.remove('on');$('button',x).setAttribute('aria-expanded','false')});
 if(on){quadro.src='about:blank';quadro.hidden=true;return}
 quadro.hidden=false;quadro.title=R[k][0]+' no SoundCloud';
 quadro.src='https://w.soundcloud.com/player/?url='+encodeURIComponent(SC+R[k][3])+`&color=%235d7482&auto_play=${auto}&hide_related=true&show_comments=false&show_playcount=false&show_user=false&show_reposts=false&show_artwork=false&show_teaser=false&buying=false&sharing=false&download=false`;
 if(auto)$$('video').forEach(o=>o.muted||mute(o));li.append(quadro);li.classList.add('on');$('button',li).setAttribute('aria-expanded','true')};
if(embed)pl.classList.add('off');else{pl.onclick=e=>{const b=e.target.closest('button');if(b)toca(+b.dataset.k,true)};toca(0,false)}});

// Promos: a lista vem de promos/promos.js, gerado pelo "Atualizar promos.command"
const P=self.PROMOS||[];
const PH=P.length?P.map(p=>`<div class="tr"><img loading="lazy" src="${esc(p.capa||'img/int-av.jpg')}" alt=""><div><b>${esc(p.titulo)}</b><span>${esc([p.artista,p.bpm&&p.bpm+' BPM',p.tom,p.duracao,p.formato,p.tamanho].filter(Boolean).join(', '))}</span></div><a class="btn dl" href="${esc(p.arquivo)}" download>Baixar</a>${p.previa?`<audio controls preload="none" src="${esc(p.previa)}"></audio>`:''}</div>`).join('')
 :'';
$$('[data-promos]').forEach(x=>x.innerHTML=PH);

// Sábados: uma coluna por noite, só as escolhidas pelo VINDAZ (28/12/2026)
const S=[['10.10',24,3],['24.10',18,3],['21.11',9,3],['05.12',4,3]];
$('[data-wall]').innerHTML=[...S].reverse().map(([d,a,n])=>`<div><b>${d}</b>${Array.from({length:n},(_,k)=>`<img data-z width="640" height="800" loading="lazy" src="img/sab${String(a+k).padStart(2,'0')}.jpg" alt="Flyer do sábado ${d}, atração ${k+1}">`).join('')}</div>`).join('');

// Vídeos: tocam mudos quando aparecem; um som por vez
const mute=v=>{v.muted=true;const b=v.parentNode.querySelector('button');if(b&&v.parentNode.hasAttribute('som')){b.textContent='Ouvir';b.setAttribute('aria-pressed','false')}};
// Se o celular recusa o play automático (Modo Pouca Energia), entra um loop leve em imagem, vid/m/, feito por ferramentas/loops-celular.sh
const vis=new Set(),tira=v=>{v.mv?.remove();v.mv=null};
const roda=v=>{if(!v.src)v.src=v.dataset.src;if(v.parado||!v.paused)return;v.play().then(()=>tira(v),e=>{if(e.name!=='NotAllowedError'||v.mv||!vis.has(v))return;
 const i=v.mv=new Image();i.alt='';i.className=v.className+' mv';if(v.dataset.v)i.dataset.v=v.dataset.v;i.style.objectPosition=getComputedStyle(v).objectPosition;i.onerror=()=>tira(v);i.src=v.dataset.src.replace('vid/','vid/m/').replace('.mp4','.webp');v.after(i)})};
const seen=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){vis.add(v);roda(v)}else{vis.delete(v);tira(v);v.pause();if(!v.muted)mute(v)}}),{threshold:.2});
// Longe da tela o vídeo é descarregado: muitos abertos seguravam a conexão e os próximos não carregavam
const longe=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(!e.isIntersecting&&v.src){v.pause();v.removeAttribute('src');v.load()}}),{rootMargin:'60% 0px'});
// Um toque na tela ou a volta para a aba libera o vídeo de verdade
['touchend','click','pageshow'].forEach(n=>addEventListener(n,()=>vis.forEach(roda),{passive:true}));
document.addEventListener('visibilitychange',()=>document.hidden||vis.forEach(roda));
customElements.define('x-v',class extends HTMLElement{connectedCallback(){
 if(this.firstChild)return;const n=this.getAttribute('n'),t=this.getAttribute('t'),som=this.hasAttribute('som');
 this.style.aspectRatio=this.getAttribute('r');
 this.innerHTML=`<video muted loop playsinline preload="none" poster="vid/${n}.jpg" data-src="vid/${n}.mp4" aria-label="${esc(t||$('b',this.closest('figure')||document.createElement('i'))?.textContent||(this.closest('#intersect')?'Johnny B e VINDAZ tocando':'VINDAZ tocando'))}"></video>${t?`<span class="cap">${esc(t)}</span>`:''}${som||calm?`<button aria-pressed="false">${som?'Ouvir':'Pausar'}</button>`:''}`;
 const v=$('video',this),b=$('button',this);v.muted=true;seen.observe(v);longe.observe(v);
 if(b)b.onclick=()=>{if(!som){v.parado=!v.parado;b.textContent=v.parado?'Tocar':'Pausar';if(v.parado){v.pause();tira(v)}else roda(v);return}
  if(v.muted){$$('video').forEach(o=>o!==v&&!o.muted&&mute(o));v.muted=false;v.play().then(()=>tira(v),()=>{});b.textContent='Tirar som';b.setAttribute('aria-pressed','true')}else mute(v)}
}});
// Vídeos de fundo: versão deitada ou em pé, tocam só quando aparecem
$$('video.bg[data-v]').forEach(v=>{v.muted=true;v.dataset.src=`vid/${v.dataset.v}${innerWidth>innerHeight?'w':''}.mp4`;seen.observe(v);longe.observe(v)});

// Ficha técnica nas capas. Lente só nas capas largas (nas caixas-porta ela cortava na borda); segue o mouse e volta ao lugar quando ele sai
$$('.capa').forEach(c=>{const h=document.createElement('div');h.className='hud';h.setAttribute('aria-hidden','true');
 h.innerHTML=(c.matches('.porta')?'':'<div class="meio"></div><div class="lente"><i></i></div>')+'<p>VINDAZ / Intersect<br>Ribeirão Preto, BR</p><p>21.18° S 47.81° W<br>2026</p>';$('.bg,.foto',c).after(h);
 const l=$('.lente',h);if(l&&!calm&&matchMedia('(hover:hover)').matches){
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();l.style.left=e.clientX-r.left+'px';l.style.top=e.clientY-r.top+'px'});
  c.addEventListener('pointerleave',()=>l.style.left=l.style.top='')}});

// Ampliar imagens
const Z=$('#zoom');
$$('img[data-z]').forEach(i=>{i.tabIndex=0;i.setAttribute('role','button');if(!i.hasAttribute('loading'))i.loading='lazy'});
const open=i=>{const z=$('img',Z);z.src=i.src;z.alt=i.alt;Z.showModal()};
addEventListener('click',e=>{if(e.target.matches?.('img[data-z]'))open(e.target);else if(Z.contains(e.target))Z.close()});
addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('img[data-z]')){e.preventDefault();open(e.target)}});

// Serviços: a rolagem abre uma linha por vez; o mouse também abre. Toque numa linha fechada leva até ela, na aberta vai para o trabalho
const sw=$('.sv-w'),ln=$$('.ln');let ab=0,ul=0,mp=''; // mp: o navegador avisa "mouse moveu" quando só a página rolou; vale apenas se a posição mudou

const abre=i=>{if(i!==ab){ab=i;ln.forEach((l,k)=>l.classList.toggle('on',k===i))}},curso=()=>sw.offsetHeight-innerHeight+56;
addEventListener('scroll',()=>{const d=curso();if(d<=0)return;const i=Math.max(0,Math.min(ln.length-1,Math.floor((56-sw.getBoundingClientRect().top)/d*ln.length)));if(i!==ul)abre(ul=i)},{passive:true});
ln.forEach((l,i)=>{l.addEventListener('pointermove',e=>{const p=e.screenX+','+e.screenY;if(e.pointerType==='mouse'&&mp&&p!==mp)abre(i);mp=p});l.addEventListener('focusin',()=>l.matches(':focus-within:has(:focus-visible)')&&abre(i));
 l.addEventListener('click',e=>{if(l.classList.contains('on')||curso()<=0)return;e.preventDefault();scrollTo({top:scrollY+sw.getBoundingClientRect().top-56+curso()*(i+.5)/ln.length,behavior:calm?'instant':'smooth'})})});

// Copiar bio
$$('[data-copy]').forEach(b=>b.onclick=async()=>{const t=b.textContent;try{await navigator.clipboard.writeText($('#'+b.dataset.copy).innerText);b.textContent='Copiado'}catch{getSelection().selectAllChildren($('#'+b.dataset.copy));b.textContent='Texto selecionado'}setTimeout(()=>b.textContent=t,1800)});
if(embed)$$('.dl').forEach(d=>d.classList.add('off'));

// Data some depois da festa
$$('[data-ate]').forEach(g=>{if(Date.now()>new Date(g.dataset.ate))g.remove()});


// Pedido de orçamento: vai para a planilha dele (ferramentas/orcamentos.gs). Sem endereço configurado, abre o e-mail já preenchido
const ORC='https://script.google.com/macros/s/AKfycbx5h2ZUGK7xZ31CecdyCqGRlTXpvTUBXc2QxFL6dW8dZ1WHwtk3H8faBBY7NFcMt0-yuQ/exec';
const fo=$('#orcamento'),fs=$('.orc-s');
fo.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(fo)),b=$('button',fo);if(d.site)return;
 const mail=()=>{location.href='mailto:vindaz.dj@gmail.com?subject='+encodeURIComponent('Orçamento: '+d.servico)+'&body='+encodeURIComponent(`Nome: ${d.nome}\nContato: ${d.contato}\nServiço: ${d.servico}\nPrazo: ${d.prazo}\n\n${d.mensagem}`)};
 if(!ORC){mail();fs.textContent='Abri o seu e-mail com o pedido pronto. É só enviar.';return}
 b.disabled=true;fs.textContent='Enviando…';
 try{const r=await(await fetch(ORC,{method:'POST',body:new URLSearchParams(d)})).json();if(!r.ok)throw 0;fo.reset();fs.textContent='Pedido recebido. Respondo pelo contato que você informou.'}
 catch{fs.textContent='O envio falhou. Abri o seu e-mail com o pedido preenchido; é só enviar.';mail()}
 b.disabled=false};

// Páginas por hash
const views=$$('.view');let cur='inicio',clique=false;const pos={};
// Ao voltar de um trabalho, a página abre onde a pessoa estava
addEventListener('click',e=>{if(e.target.closest?.('a[href^="#"]')){pos[location.hash.slice(1)||'inicio']=scrollY;clique=true;setTimeout(()=>clique=false,300)}},true);

const titles={inicio:'VINDAZ | João Victor',curriculo:'Currículo, João Victor',promos:'Promos, VINDAZ',design:'Portfólio, João Victor',dj:'VINDAZ, DJ e produtor',contato:'Contato, VINDAZ','press-kit':'Press kit, VINDAZ',intersect:'Intersect, selo de VINDAZ e Johnny B'};
const go=first=>{const id=location.hash.slice(1)||'inicio',el=document.getElementById(id)||$('#inicio'),v=el.closest('.view')||$('#inicio');
 const sw=v.id!==cur;if(sw)$$('video').forEach(o=>{if(!o.muted)mute(o)});views.forEach(x=>x.hidden=x!==v);cur=v.id;document.title=titles[cur]||v.dataset.t+', João Victor';
 if(first!==true&&!clique&&pos[id]!=null)scrollTo({top:pos[id],behavior:'instant'});else if(el===v){if(sw||first!==true)scrollTo(0,0)}else el.scrollIntoView()};
history.scrollRestoration='manual';
addEventListener('hashchange',go);go(true);
}
