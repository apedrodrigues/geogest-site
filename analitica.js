/* Medição de audiência sem cookies (opcional). Deixe vazio para desativar.
   Opções recomendadas, ambas sem cookies e sem dados pessoais:
   - Plausible:  {tipo:'plausible', dominio:'o-seu-dominio.pt'}
   - GoatCounter: {tipo:'goatcounter', url:'https://O-SEU-CODIGO.goatcounter.com/count'}
   Se usar, confirme os termos do fornecedor e mantenha a menção na Política de Privacidade. */
(function(){
 var A={tipo:'',dominio:'',url:''};
 if(!A.tipo)return;
 var s=document.createElement('script');s.defer=true;
 if(A.tipo==='plausible'){s.src='https://plausible.io/js/script.js';s.setAttribute('data-domain',A.dominio)}
 else if(A.tipo==='goatcounter'){s.src='https://gc.zgo.at/count.js';s.setAttribute('data-goatcounter',A.url)}
 else return;
 document.head.appendChild(s);
 window.ggEvento=function(n){
  if(A.tipo==='plausible'&&window.plausible)window.plausible(n);
  else if(A.tipo==='goatcounter'&&window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:n,title:n,event:true});
 };
})();
