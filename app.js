// Índice: menu mobile + animação de entrada (respeita prefers-reduced-motion via CSS).
document.addEventListener("DOMContentLoaded",()=>{
  const burger=document.querySelector(".burger"),menu=document.querySelector(".menu");
  if(burger&&menu)burger.addEventListener("click",()=>{const o=menu.classList.toggle("open");burger.setAttribute("aria-expanded",o);});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add("on")}),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
});


// Interações visuais: reveal em cascata, parallax leve, spotlight/tilt e contadores.
// Só transform/opacity; desliga com reduced-motion e ponteiro grosso (mobile).
if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",()=>{
  const reduzido=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fino=window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Cascata nos cards de cada grade
  document.querySelectorAll(".grid").forEach(g=>{
    [...g.children].forEach((el,i)=>el.style.setProperty("--atraso",(i*0.08)+"s"));
  });

  // Parallax discreto do visual do hero
  const visual=document.querySelector(".hero-visual");
  if(visual&&!reduzido){
    let tick=false;
    window.addEventListener("scroll",()=>{
      if(tick) return; tick=true;
      requestAnimationFrame(()=>{
        const y=Math.min(window.scrollY,600);
        visual.style.setProperty("--parallax",(y*0.045).toFixed(1));
        tick=false;
      });
    },{passive:true});
  }

  // Spotlight + tilt sutil nos cards (desktop)
  if(fino&&!reduzido){
    document.querySelectorAll(".card").forEach(card=>{
      card.addEventListener("pointermove",e=>{
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
        card.style.setProperty("--mx",(x*100)+"%");
        card.style.setProperty("--my",(y*100)+"%");
        card.style.transform=`translateY(-6px) perspective(900px) rotateX(${((.5-y)*4).toFixed(2)}deg) rotateY(${((x-.5)*4).toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave",()=>{card.style.transform="";});
    });
  }

  // Contadores genéricos (números da oferta/modelos, rotulados no HTML)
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
