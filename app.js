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
 this.innerHTML=`<video muted loop playsinline preload="none" poster="vid/${n}.jpg" data-src="vid/${n}.mp4" aria-label="${esc(t||$('b',this.closest('figure')||document.createElement('i'))?.textContent||(this.closest('#intersect')?'Johnny B e VINDAZ tocando':this.closest('.caso')?.dataset.t||(this.closest('#design')?'Peça animada':'VINDAZ tocando')))}"></video>${t?`<span class="cap">${esc(t)}</span>`:''}${som||calm?`<button aria-pressed="false">${som?'Ouvir':'Pausar'}</button>`:''}`;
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

// Serviços: um clique abre a linha; a peça aberta leva ao projeto
$$('.ln').forEach(l=>$('.mk',l).onclick=()=>$('.ln-v',l).click());
// A faixa do meio da tela abre e acende; a seguinte desliza por cima dela ao chegar. O navegador move tudo junto com a rolagem (ScrollTimeline);
// onde isso não existe, as mesmas animações andam pelo evento de scroll
const faixas=$$('.ln'),svp=$('.sv-p'),svw=$('.sv-w'),raiz=document.documentElement;let anim=[],S0=0,passo=1,fim=1,chave='';
faixas.forEach(l=>l.insertAdjacentHTML('beforeend','<i class="veu" aria-hidden="true"></i>'));
const nativo='ScrollTimeline' in window,andar=()=>{const y=scrollY;if(!nativo)anim.forEach(a=>a.currentTime=Math.min(1,Math.max(0,y/fim))*1000);
 const p=Math.min(faixas.length-1,Math.max(0,(y-S0)/passo));faixas.forEach((l,i)=>l.classList.toggle('recolhida',Math.abs(i-p)>.5))};
const mede=()=>{if(!svp.offsetHeight)return;const pe=innerWidth<672||matchMedia('(orientation:portrait)').matches;
 if(pe)svw.style.setProperty('--A',Math.max(...faixas.map(l=>$('.ln-c',l).offsetHeight))+$('.mk',svp).offsetHeight+56+'px');else svw.style.removeProperty('--A');
 if(calm)return;svw.classList.add('viva');
 const A=faixas[0].offsetHeight,E=A*.4,vh=raiz.clientHeight,topo=svp.getBoundingClientRect().top+scrollY;passo=A-E;fim=raiz.scrollHeight-vh;S0=topo-(vh/2+28-A/2);
 const c=[A,vh,Math.round(topo),fim,pe].join();if(c===chave)return;chave=c;anim.forEach(a=>a.cancel());anim=[];
 const n=faixas.length-1,k=p=>Math.min(1,Math.max(0,(S0+p*passo)/fim));
 const cria=(el,q)=>{const a=el.animate([{...q[0][1],offset:0},...q.map(([p,v])=>({...v,offset:k(p)})),{...q.at(-1)[1],offset:1}],nativo?{timeline:new ScrollTimeline({source:raiz}),fill:'both'}:{duration:1000,fill:'both'});if(!nativo)a.pause();anim.push(a)};
 faixas.forEach((l,i)=>{const v=(a,b,x,y)=>[...(i?[[i-b,{...x,easing:'ease-in-out'}],[i-a,y]]:[[0,y]]),...(i<n?[[i+a,{...y,easing:'ease-in-out'}],[i+b,x]]:[[n,y]])];
  if(i)cria(l,[[i-1,{transform:`translateY(${E}px)`,easing:'ease-in-out'}],[i,{transform:'translateY(0)'}]]);
  cria($('.veu',l),v(.15,.85,{opacity:.55},{opacity:0}));
  $$('.ln-c>p',l).forEach(e=>cria(e,v(.2,.55,{opacity:0},{opacity:1})));
  if(!pe)cria($('.ln-c',l),v(.1,.8,{transform:`translateY(${72-E/2}px)`},{transform:'translateY(0)'}));
  cria($('.mk',l),v(0,1,{transform:pe?'translateY(-84px) scale(.95)':'scale(.94)'},{transform:pe?'translateY(0) scale(1)':'scale(1)'}))});
 andar()};
if(!calm)addEventListener('scroll',andar,{passive:true});
// Tab num botão de faixa recolhida traz a faixa para o meio
faixas.forEach((l,i)=>l.addEventListener('focusin',e=>{if(!calm&&e.target.matches(':focus-visible'))scrollTo({top:S0+i*passo,behavior:'smooth'})}));
new ResizeObserver(mede).observe(document.body);addEventListener('resize',mede);document.fonts?.ready.then(mede);
// O pedido de orçamento já chega com o serviço escolhido
$$('[data-serv]').forEach(a=>a.addEventListener('click',()=>$('#orcamento [name=servico]').value=a.dataset.serv));

// Topo de cada trabalho: a ordem é a da lista em Trabalhos
const obras=$$('.fila>a').map(a=>[a.hash,$('b',a).textContent]),seta='<svg aria-hidden="true"><use href="#i-seta"/></svg>';
obras.forEach(([h],i)=>{const n=obras.length,a=obras[(i+n-1)%n],s=obras[(i+1)%n];
 $(h+' .case').insertAdjacentHTML('afterbegin',`<nav class="cnav" aria-label="Trabalhos"><a class="volta" href="#portfolio">${seta}Todos os trabalhos</a><span>${i+1} de ${n}</span><a class="ant" href="${a[0]}" aria-label="Anterior: ${a[1]}">${seta}</a><a class="seg" href="${s[0]}" aria-label="Próximo: ${s[1]}">${seta}</a></nav>`)});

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
// Topo: no portfólio, currículo e orçamento; no início e no lado DJ, só contato
const topo=$('.topo'),marca=v=>{const p=v.id==='design'||v.id==='curriculo'||v.id.startsWith('c-')?'p':'h';
 $$('.topo [data-m]').forEach(a=>{a.hidden=a.dataset.m!==p;a.hash==='#'+v.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})};
const go=first=>{const de=cur;const id=location.hash.slice(1)||'inicio',el=document.getElementById(id)||$('#inicio'),v=el.closest('.view')||$('#inicio');
 const sw=v.id!==cur;if(sw)$$('video').forEach(o=>{if(!o.muted)mute(o)});views.forEach(x=>x.hidden=x!==v);cur=v.id;document.title=titles[cur]||v.dataset.t+', João Victor';
 if(first!==true&&!clique&&pos[id]!=null)scrollTo({top:pos[id],behavior:'instant'});else if(el===v){if(sw||first!==true)scrollTo(0,0)}else if(id==='portfolio'&&de.startsWith('c-'))$(`.fila a[href="#${de}"]`).scrollIntoView({block:'center'});else el.scrollIntoView();
 topo.hidden=!!$('.bar',v);marca(v);if(v.id==='design')mede()};
history.scrollRestoration='manual';
addEventListener('hashchange',go);go(true);
}

// Currículo: a agulha da linha do tempo acompanha o vídeo na janela do Cavalry
document.querySelectorAll('.jan x-v').forEach(x=>{const v=x.querySelector('video'),i=x.parentNode.querySelector(':scope>i');if(!v)return;const f=()=>{if(v.duration)i.style.left=49.96+49.07*v.currentTime/v.duration+'%';if(!v.paused)requestAnimationFrame(f)};v.addEventListener('play',f)});
