// Native controls preserve the browser's user gesture for clipboard access.
(() => {
  const canvas = document.querySelector('#game');
  const controls = document.createElement('form');
  controls.hidden = true;
  controls.autocomplete = 'off';
  const style = document.createElement('style');
  style.textContent = `
    #keep-invite {position:fixed;gap:3%;align-items:stretch;margin:0}
    #keep-invite:not([hidden]){display:flex}
    #keep-invite>*{width:48.5%;min-width:0;border:1px solid #fff6;border-radius:8px;
      color:#112136;font:700 clamp(14px,3.2dvh,26px) system-ui;padding:0 3px;text-align:center}
    #keep-invite button{background:#69e4b9;cursor:pointer;touch-action:manipulation}
    #keep-invite button+button{background:#ffc148}
    #keep-invite input{font-size:max(16px,3.5dvh);background:#fff6de;letter-spacing:.1em;text-transform:uppercase}
    #keep-invite button:active{filter:brightness(.85)}
    @media(orientation:portrait){#keep-invite{visibility:hidden}}
  `;
  document.head.append(style);
  controls.id = 'keep-invite';
  // Keep the game's document-level touch handlers from cancelling native form taps.
  for (const event of ['touchstart','touchmove','touchend','pointerdown','pointerup','mousedown','mouseup','click']) {
    controls.addEventListener(event,e=>e.stopPropagation());
  }
  document.body.append(controls);
  let mode = 0;
  function place(){
    const rect = canvas.getBoundingClientRect();
    const host = mode === 1;
    Object.assign(controls.style,{
      left:rect.x + rect.width * .279 + 'px', width:rect.width * .442 + 'px',
      top:rect.y + rect.height * (host ? .519 : .599) + 'px',
      height:rect.height * (host ? .085 : .095) + 'px'
    });
  }
  new ResizeObserver(place).observe(canvas);
  window.addEventListener('resize',place);
  function clean(text){
    const value = text.trim().split('#festung=').pop().replace(/[\s\u200b-\u200d\ufeff-]/g,'').toUpperCase();
    return value;
  }
  function button(label,value){
    const el = document.createElement('button');
    el.textContent = label;
    el.type = value ? 'button' : 'submit';
    if(value) el.onclick = async () => {
      try {
        await navigator.clipboard.writeText(value);
        el.textContent = 'Kopiert!';
        setTimeout(()=>el.textContent=label,1800);
      } catch {
        window.prompt('Zum Kopieren markieren',value);
      }
    };
    controls.append(el);
  }
  window.keepInviteUI=(state,code)=>{
    window.pendingKeepCode=null;
    mode=state;
    controls.onsubmit=null;
    controls.replaceChildren();
    controls.hidden=!mode;
    if(!mode){canvas.focus({preventScroll:true});return}
    if(mode===1){
      button('Code kopieren',code);
      button('Link kopieren',location.origin+location.pathname+'#festung='+code);
    }else{
      const input=document.createElement('input');
      input.setAttribute('aria-label','Festungscode');
      input.placeholder='CODE';
      input.spellcheck=false;
      input.autocapitalize='characters';
      input.enterKeyHint='go';
      input.maxLength=6;
      input.value=clean(code || (location.hash.match(/^#festung=([a-z0-9]{6})$/i)||[])[1] || '');
      if(location.hash.startsWith('#festung=')) history.replaceState(null,'',location.pathname+location.search);
      input.oninput=()=>{const v=clean(input.value);if(v!==input.value)input.value=v;input.setCustomValidity('')};
      input.onpaste=e=>{
        if(!e.clipboardData)return;
        e.preventDefault();
        const value=clean(e.clipboardData.getData('text/plain'));
        if(!/^[A-Z0-9]{6}$/.test(value)){
          input.setCustomValidity('Bitte einen sechsstelligen Code oder den Einladungslink einfügen.');
          input.reportValidity();
          return;
        }
        input.setCustomValidity('');
        input.value=value;
      };
      controls.append(input);
      button('Beitreten');
      controls.onsubmit=e=>{
        e.preventDefault();
        const value=clean(input.value);
        if(!/^[A-Z0-9]{6}$/.test(value)){
          input.setCustomValidity('Bitte den sechsstelligen Code eingeben.');
          input.reportValidity();
          return;
        }
        input.blur();
        window.pendingKeepCode=value;
      };
    }
    place();
  };
})();
