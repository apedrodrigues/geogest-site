/* Proteção básica: bloqueia o menu do clique direito (exceto em campos de formulário). Não impede a cópia por quem saiba usar as ferramentas do navegador. */
document.addEventListener('contextmenu',function(e){var t=e.target;if(t&&t.closest&&t.closest('input,textarea,select'))return;e.preventDefault()});

/* Menu recolhido nas páginas-guia (ecrãs pequenos): o botão só aparece por CSS abaixo de 760 px. */
(function(){var n=document.querySelector('header.gh nav');if(!n||document.querySelector('header.gh .mb'))return;
var b=document.createElement('button');b.type='button';b.className='mb';b.setAttribute('aria-label','Abrir menu');b.setAttribute('aria-expanded','false');
n.id=n.id||'nav-gh';b.setAttribute('aria-controls',n.id);
b.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
n.parentNode.insertBefore(b,n);
b.onclick=function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)};
n.addEventListener('click',function(e){if(e.target.closest('a')){n.classList.remove('open');b.setAttribute('aria-expanded','false')}})})();
