// Lógica pura (testável em Node) + interface. Sem framework.
function gerarDias(hoje, qtd){
  const dias=[]; const d=new Date(hoje); d.setHours(0,0,0,0);
  while(dias.length<qtd){ d.setDate(d.getDate()+1);
    if(d.getDay()!==0) dias.push(new Date(d)); } // domingo fechado (exemplo)
  return dias;
}
function gerarHorarios(dataISO, semente){
  // Horários determinísticos por data+profissional: alguns "ocupados" de exemplo.
  const base=["08:00","09:00","10:00","11:00","13:00","14:00","15:00","16:00","17:00"];
  let h=0; const txt=dataISO+semente;
  for(const c of txt) h=(h*31+c.charCodeAt(0))%997;
  return base.map((hora,i)=>({hora, livre: ((h+i*7)%4)!==0}));
}
function validarNome(n){ return typeof n==="string" && n.trim().split(/\s+/).length>=2; }
function validarWhats(w){ const d=String(w||"").replace(/\D/g,""); return d.length===10||d.length===11; }
function montarMensagem(d){
  return encodeURIComponent("Olá! Quero solicitar um agendamento.\nNome: "+d.nome+"\nEspecialidade: "+d.especialidade+"\nProfissional: "+d.profissional+"\nData: "+d.data+" às "+d.hora+"\nConvênio: "+d.convenio);
}
if(typeof module!=="undefined") module.exports={gerarDias,gerarHorarios,validarNome,validarWhats,montarMensagem};

if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",()=>{
  // Menu mobile
  const burger=document.querySelector(".burger"), menu=document.querySelector(".menu");
  if(burger&&menu) burger.addEventListener("click",()=>{
    const open=menu.classList.toggle("open");
    burger.setAttribute("aria-expanded",open);
  });
  // Animação de entrada
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("on")}),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

  // Busca/filtro em tempo real
  const busca=document.querySelector("[data-busca]");
  const cards=[...document.querySelectorAll("[data-card]")];
  const chips=[...document.querySelectorAll(".chip")];
  let categoria="todos";
  function filtrar(){
    const termo=(busca?busca.value:"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    cards.forEach(c=>{
      const texto=c.textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
      const okTexto=texto.includes(termo);
      const okCat=categoria==="todos"||c.dataset.categoria===categoria;
      const mostrar=okTexto&&okCat; c.style.display=mostrar?"":"none"; if(mostrar){c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop");}
    });
  }
  if(busca) busca.addEventListener("input",filtrar);
  chips.forEach(ch=>ch.addEventListener("click",()=>{
    chips.forEach(x=>x.setAttribute("aria-pressed","false"));
    ch.setAttribute("aria-pressed","true"); categoria=ch.dataset.filtro; filtrar();
  }));

  // Agendamento simulado
  const form=document.querySelector("#agendamento");
  if(!form) return;
  const estado={data:null,hora:null};
  const selEsp=form.querySelector("#especialidade");
  const selProf=form.querySelector("#profissional");
  const boxDias=form.querySelector("#dias"), boxHoras=form.querySelector("#horarios");
  const resumo=form.querySelector("#resumo"), erro=form.querySelector("#erro");
  const profissionais=JSON.parse(form.dataset.profissionais);

  function atualizarProfissionais(){
    selProf.innerHTML="";
    (profissionais[selEsp.value]||[]).forEach(p=>{
      const o=document.createElement("option");o.value=p;o.textContent=p;selProf.appendChild(o);
    });
    estado.hora=null; renderHorarios();
  }
  function renderDias(){
    boxDias.innerHTML="";
    gerarDias(new Date(),7).forEach(d=>{
      const b=document.createElement("button");b.type="button";b.className="day";
      b.textContent=d.toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"});
      b.dataset.iso=d.toISOString().slice(0,10);
      b.setAttribute("aria-pressed","false");
      b.addEventListener("click",()=>{
        boxDias.querySelectorAll(".day").forEach(x=>x.setAttribute("aria-pressed","false"));
        b.setAttribute("aria-pressed","true");
        estado.data=b.dataset.iso; estado.hora=null; renderHorarios();
      });
      boxDias.appendChild(b);
    });
  }
  function renderHorarios(){
    boxHoras.innerHTML="";
    if(!estado.data){boxHoras.innerHTML="<p>Escolha um dia primeiro.</p>";return;}
    gerarHorarios(estado.data,selProf.value).forEach(({hora,livre})=>{
      const b=document.createElement("button");b.type="button";b.className="time";
      b.textContent=hora;b.disabled=!livre;b.setAttribute("aria-pressed","false");
      b.classList.add("pop"); b.style.animationDelay=(boxHoras.children.length*0.04)+"s";
      b.addEventListener("click",()=>{
        boxHoras.querySelectorAll(".time").forEach(x=>x.setAttribute("aria-pressed","false"));
        b.setAttribute("aria-pressed","true"); estado.hora=hora;
      });
      boxHoras.appendChild(b);
    });
  }
  selEsp.addEventListener("change",atualizarProfissionais);
  selProf.addEventListener("change",()=>{estado.hora=null;renderHorarios();});
  renderDias(); atualizarProfissionais();

  form.addEventListener("submit",e=>{
    e.preventDefault();
    const nome=form.querySelector("#nome").value;
    const whats=form.querySelector("#whats").value;
    const convenio=form.querySelector("#convenio").value;
    if(!validarNome(nome)){erro.textContent="Informe nome e sobrenome.";erro.classList.remove("shake");void erro.offsetWidth;erro.classList.add("shake");form.querySelector("#nome").focus();return;}
    if(!validarWhats(whats)){erro.textContent="Informe um WhatsApp válido com DDD.";erro.classList.remove("shake");void erro.offsetWidth;erro.classList.add("shake");form.querySelector("#whats").focus();return;}
    if(!estado.data||!estado.hora){erro.textContent="Escolha dia e horário.";erro.classList.remove("shake");void erro.offsetWidth;erro.classList.add("shake");return;}
    erro.textContent="";
    const botao=form.querySelector('button[type="submit"]');
    const textoBotao=botao.textContent;
    botao.disabled=true;
    botao.innerHTML='<span class="spinner" aria-hidden="true"></span> Preparando resumo…';
    setTimeout(()=>{ botao.disabled=false; botao.textContent=textoBotao; mostrarResumo(); },450);
    function mostrarResumo(){
    const dataFmt=new Date(estado.data+"T12:00:00").toLocaleDateString("pt-BR");
    const dados={nome:nome.trim(),especialidade:selEsp.value,profissional:selProf.value,data:dataFmt,hora:estado.hora,convenio};
    resumo.className="resumo on";
    resumo.innerHTML="<h3>Confira sua solicitação</h3><p><strong>"+dados.nome+"</strong><br>"+dados.especialidade+" com "+dados.profissional+"<br>"+dados.data+" às "+dados.hora+" · Convênio: "+dados.convenio+"</p><p>Demonstração: nada é enviado automaticamente. Ao clicar abaixo, o WhatsApp abre com a mensagem pronta.</p><a class='btn' target='_blank' rel='noopener' href='https://wa.me/5511991836260?text="+montarMensagem(dados)+"'>Enviar pelo WhatsApp</a>";
    resumo.scrollIntoView({behavior:"smooth",block:"nearest"});
    }
  });
});
}



// Flagship: nav que ganha fundo, parallax nas fotos, storytelling sticky e contadores.
// Só transform/opacity; desliga com reduced-motion.
if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",()=>{
  const reduzido=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Cascata dentro de cada grade
  document.querySelectorAll(".grid,.esp-grid,.numeros-grid,.hero-texto").forEach(g=>{
    [...g.children].forEach((el,i)=>el.style.setProperty("--atraso",(i*0.09)+"s"));
  });

  // Nav translúcida -> vidro branco ao rolar
  const topo=document.querySelector(".topo");
  const fotosParallax=[...document.querySelectorAll("[data-parallax]")];
  let tick=false;
  function aoRolar(){
    if(topo) topo.classList.toggle("rolou",window.scrollY>40);
    if(reduzido||window.innerWidth<=900) return; // parallax desligado no mobile
    fotosParallax.forEach(img=>{
      const r=img.parentElement.getBoundingClientRect();
      if(r.bottom<0||r.top>window.innerHeight) return;
      const progresso=(window.innerHeight-r.top)/(window.innerHeight+r.height)-0.5;
      img.style.setProperty("--parallax",(progresso*120*Number(img.dataset.parallax)).toFixed(1));
    });
  }
  window.addEventListener("scroll",()=>{
    if(tick) return; tick=true;
    requestAnimationFrame(()=>{aoRolar();tick=false;});
  },{passive:true});
  aoRolar();

  // Storytelling: foto sticky troca conforme o passo entra no centro da tela
  const passos=document.querySelectorAll(".passo");
  const fotos=document.querySelectorAll(".historia-foto img");
  if(passos.length&&fotos.length){
    const ioP=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting) return;
      passos.forEach(p=>p.classList.toggle("ativo",p===e.target));
      fotos.forEach(f=>f.classList.toggle("ativa",f.dataset.foto===e.target.dataset.passo));
    }),{rootMargin:"-42% 0px -42% 0px"});
    passos.forEach(p=>ioP.observe(p));
  }

  // Contadores genéricos do modelo (rotulados no HTML)
  const contadores=document.querySelectorAll("[data-count]");
  if(contadores.length){
    const ioC=new IntersectionObserver(es=>es.forEach(e=>{
      if(!e.isIntersecting) return; ioC.unobserve(e.target);
      const alvo=Number(e.target.dataset.count);
      if(reduzido||alvo===0){e.target.textContent=alvo;return;}
      const inicio=performance.now(), dur=1100;
      (function passo(t){
        const p=Math.min((t-inicio)/dur,1);
        e.target.textContent=Math.round(alvo*(1-Math.pow(1-p,3)));
        if(p<1) requestAnimationFrame(passo);
      })(inicio);
    }),{threshold:.5});
    contadores.forEach(el=>ioC.observe(el));
  }
});
}
