/* Celya : JS du thème clair (lot « refonte premium », 14/11/2026).
   GTM (GTM-KF9QCKB2) ne se charge QU'APRÈS le consentement (localStorage
   'celya-consent'), jamais d'iframe noscript. GA4 est configuré DANS GTM.
   Aucun pixel en dur : tout événement passe par dataLayer, et seulement si le
   visiteur a accepté les cookies.

   Budget navigateur : une seule boucle requestAnimationFrame (RAF), qui ne
   tourne que lorsqu'il y a du travail ; un seul écouteur scroll et un seul
   resize, passifs (onScroll / onResize) ; aucune mesure de mise en page dans
   la boucle : tout passe par vrect() / drect(), en cache ; les animations CSS
   hors écran sont en pause (.anim-off), la vidéo du héros aussi. */

(function(){
  var LANG=(document.documentElement.lang||'fr').slice(0,2);
  var BLOG=/\/(blog|lp)\//.test(location.pathname); /* blog/ et lp/ sont un niveau sous la racine de la langue : le lien cookies remonte d'un cran */
  var HAS_IO='IntersectionObserver' in window;
  var REDUCE=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CONSENT_KEY='celya-consent';

  /* ---- ordonnanceur : une seule boucle rAF, qui ne tourne que si quelqu'un a du travail ---- */
  var RAF=(function(){
    var q=[],id=null;
    function frame(now){id=null;var run=q;q=[];for(var i=0;i<run.length;i++)run[i](now);}
    return function(fn){if(q.indexOf(fn)<0)q.push(fn);if(id===null)id=requestAnimationFrame(frame);};
  })();

  /* ---- mesures en cache ----
     vrect(el) : rectangle dans le viewport, valable jusqu'au prochain scroll/resize.
     drect(el) : position dans le document + taille, valable jusqu'au prochain resize. */
  var VR=new Map(),DR=new Map();
  function vrect(el){var r=VR.get(el);if(!r){r=el.getBoundingClientRect();VR.set(el,r);}return r;}
  function drect(el){var r=DR.get(el);if(!r){var b=el.getBoundingClientRect();r={top:b.top+scrollY,left:b.left+scrollX,width:b.width,height:b.height};DR.set(el,r);}return r;}

  /* ---- un seul écouteur scroll, un seul resize, passifs, rythmés par RAF ---- */
  var scrollFns=[],resizeFns=[];
  function onScroll(fn){scrollFns.push(fn);}
  function onResize(fn){resizeFns.push(fn);}
  function scrolled(){VR.clear();for(var i=0;i<scrollFns.length;i++)scrollFns[i]();}
  function resized(){VR.clear();DR.clear();for(var i=0;i<resizeFns.length;i++)resizeFns[i]();}
  addEventListener('scroll',function(){RAF(scrolled);},{passive:true});
  addEventListener('resize',function(){RAF(resized);},{passive:true});
  addEventListener('load',function(){RAF(resized);});

  /* ---- année du pied de page ---- */
  document.querySelectorAll('.yr').forEach(function(e){e.textContent=new Date().getFullYear();});

  /* ---- menu mobile : les liens sont écrits dans le HTML (SEO) ; ici, l'ouverture seule ----
     Lot du 23/11/2026 : le bouton devient une croix (CSS, aria-expanded) et
     son aria-label passe de « Menu » à « Fermer » ; un appui sur le voile ou
     sur un lien ferme le menu, comme Échap ; la page derrière ne défile pas et
     la barre d'appel du bas se cache (celya.css, body.mnav-open). */
  (function(){
    var btn=document.querySelector('.burger');if(!btn)return;
    var nav=document.getElementById('mnav'),veil=document.querySelector('.mnav-veil'),lab=btn.querySelector('.burger-l');
    function set(open){
      document.body.classList.toggle('mnav-open',open);document.documentElement.classList.toggle('mnav-open',open);btn.setAttribute('aria-expanded',open?'true':'false');
      var l=btn.getAttribute(open?'data-close':'data-open');if(l){btn.setAttribute('aria-label',l);if(lab)lab.textContent=l;}
    }
    /* un seul écouteur, délégué : le bouton ouvre ou ferme ; le voile ou un lien du panneau ferment */
    document.addEventListener('click',function(e){
      var x=e.target;if(!x.closest)return;
      if(x.closest('.burger')===btn)set(btn.getAttribute('aria-expanded')!=='true');
      else if(document.body.classList.contains('mnav-open')&&(x===veil||(nav&&nav.contains(x)&&x.closest('a'))))set(false);
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.body.classList.contains('mnav-open')){set(false);btn.focus();}});
    onResize(function(){if(innerWidth>1180)set(false);}); /* même seuil que celya.css */
  })();

  /* ---- rien ne s'anime hors écran : chaque élément animé est observé, et
     reçoit .anim-off dès qu'il sort du viewport (le CSS met alors son animation
     en pause). Vérifiable : document.getAnimations() ne rend que des animations
     en pause hors écran. ---- */
  (function(){
    if(!HAS_IO||!document.getAnimations)return;
    var seen=[];
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){e.target.classList.toggle('anim-off',!e.isIntersecting);});
    });
    /* une scène qui se joue à plusieurs éléments ([data-anim-root], la scène
       « Un appel, de bout en bout ») se met en pause d'un bloc : sinon ses
       morceaux se figeraient chacun à leur heure et ne seraient plus en phase.
       Elle ne tourne que lorsque son téléphone est entier à l'écran (ou le
       remplit) : aucune de ses étapes ne s'anime alors hors écran.
       data-anim-root="any" (la carte du héros des accueils, 28/11/2026) : en
       marche dès qu'une partie est à l'écran, en pause quand plus rien ne l'est. */
    var roots=document.querySelectorAll('[data-anim-root]');
    if(roots.length){
      var rio=new IntersectionObserver(function(es){
        es.forEach(function(e){
          var r=e.target._animRoot,full=r.getAttribute('data-anim-root')==='any'?e.isIntersecting:e.intersectionRatio>=0.99||(e.rootBounds&&e.intersectionRect.height>=e.rootBounds.height-2);
          r.classList.toggle('anim-off',!full);
        });
      },{threshold:[0,0.5,0.9,0.99,1]});
      roots.forEach(function(r){var ph=r.querySelector('.phone')||r;seen.push(r);r.classList.add('anim-off');ph._animRoot=r;rio.observe(ph);});
    }
    document.getAnimations().forEach(function(a){
      var t=a.effect&&a.effect.target;
      if(!t||t.nodeType!==1||seen.indexOf(t)>=0)return;
      if(t.closest&&t.closest('[data-anim-root]'))return;
      if(typeof CSSAnimation!=='undefined'&&!(a instanceof CSSAnimation))return;
      /* une animation pilotée par le défilement (animation-timeline, accueils
         du 28/11/2026) n'avance que si l'on défile : rien ne tourne hors écran */
      if(a.timeline&&typeof DocumentTimeline!=='undefined'&&!(a.timeline instanceof DocumentTimeline))return;
      seen.push(t);t.classList.add('anim-off');io.observe(t);
    });
  })();

  /* ---- héros vidéo des pages d'atterrissage (retour du 15/11/2026) ----
     1. la source et le poster sont choisis UNE fois, au chargement : version
        mobile sous 720 px de large, version ordinateur au-dessus ;
     2. prefers-reduced-motion : poster seul, aucune lecture ;
     3. hors écran : pause (.anim-off), reprise au retour.
     Aucun effet au défilement : celui des accueils (15/11/2026) a disparu avec
     leur ancien héros le 28/11/2026. Les pages garages (02/12/2026) ont la
     photo du métier à la place de la vidéo : rien à faire ici. */
  (function(){
    var hero=document.querySelector('[data-hv]');if(!hero)return;
    var v=hero.querySelector('video');if(!v)return;
    var mob=innerWidth<720;
    v.poster=v.getAttribute(mob?'data-poster-m':'data-poster-d');
    if(REDUCE){v.removeAttribute('autoplay');v.pause();return;}
    v.src=v.getAttribute(mob?'data-src-m':'data-src-d');
    function play(){var p=v.play();if(p&&p.catch)p.catch(function(){});}
    play();
    if(HAS_IO)new IntersectionObserver(function(es){
      var on=es[0].isIntersecting;
      v.classList.toggle('anim-off',!on);
      if(on)play();else v.pause();
    }).observe(hero);
  })();

  /* ---- héros des accueils (lot du 28/11/2026) ----
     Téléphone (≤ 720 px) : la photo, aucune vidéo ne se charge. Au-dessus : la
     vidéo, poster et source posés une fois au chargement ; prefers-reduced-
     motion : poster seul ; hors écran : pause, reprise au retour. La
     transition au défilement est en CSS seul (animation-timeline) : aucun
     écouteur, aucune mesure ici. */
  (function(){
    var v=document.querySelector('.nh-v');if(!v||innerWidth<=720)return;
    /* l'adresse se compose à partir d'une liste fermée (720 ou 1080, data-q),
       jamais recopiée depuis la page (CodeQL : « DOM text reinterpreted as HTML ») */
    var q=v.getAttribute('data-q')==='1080'?'1080':'720';
    v.poster='/assets/hero/hero-ordinateur-poster.webp';
    if(REDUCE)return;
    v.src='/assets/hero/hero-ordinateur-'+q+'.mp4';
    function play(){var p=v.play();if(p&&p.catch)p.catch(function(){});}
    play();
    if(HAS_IO)new IntersectionObserver(function(es){
      var on=es[0].isIntersecting;
      v.classList.toggle('anim-off',!on);
      if(on)play();else v.pause();
    }).observe(v);
  })();

  /* ---- accueils : la barre d'accès rapide (téléphone, 28/11/2026) ----
     Elle paraît dès que le héros est passé ; l'entrée de la section à l'écran
     est surlignée (aria-current) et ramenée au centre de la barre. Un toucher
     suit simplement le lien. IntersectionObserver seulement. */
  (function(){
    var q=document.querySelector('.nt-quick'),hero=document.querySelector('.nh');if(!q||!hero||!HAS_IO)return;
    new IntersectionObserver(function(es){q.classList.toggle('on',!es[0].isIntersecting);}).observe(hero);
    var links=[].slice.call(q.querySelectorAll('a')),secs=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
    var so=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;
        var i=secs.indexOf(e.target),a=links[i];
        links.forEach(function(l,k){l.classList.toggle('cur',k===i);if(k===i)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');});
        if(a&&q.scrollWidth>q.clientWidth)q.scrollTo({left:a.offsetLeft-(q.clientWidth-a.offsetWidth)/2,behavior:REDUCE?'auto':'smooth'});
      });
    },{rootMargin:'-45% 0px -50% 0px'});
    secs.forEach(function(x){if(x)so.observe(x);});
  })();

  /* ---- accueils : « Ce que Janet fait pour vous », l'index (ordinateur, 28/11/2026) ----
     Des radios, sans JS ; au survol d'un intitulé, sa radio se coche (un seul
     écouteur, délégué, sur l'index). */
  (function(){
    var f=document.querySelector('.nt-fait');if(!f)return;
    f.addEventListener('mouseover',function(e){
      var l=e.target.closest&&e.target.closest('.nt-fl'),r=l&&document.getElementById(l.htmlFor);
      if(r&&!r.checked)r.checked=true;
    });
  })();

  /* ---- accueils : le post-it de la fiche apparaît une fois (28/11/2026) ---- */
  (function(){
    var pi=document.querySelector('.nt-postit');if(!pi)return;
    if(!HAS_IO){pi.classList.add('in');return;}
    var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){pi.classList.add('in');o.disconnect();}},{threshold:0.3});
    o.observe(pi);
  })();

  /* ---- replis « sur téléphone seulement » : ouverts au-dessus de 720 px ---- */
  (function(){
    var ds=document.querySelectorAll('details.fold-m');if(!ds.length)return;
    var wide=null;
    function sync(){var w=innerWidth>=720;if(w===wide)return;wide=w;ds.forEach(function(d){d.open=w;});}
    sync();onResize(sync);
  })();

  /* ---- vidéo : rien ne se charge avant le clic ---- */
  document.querySelectorAll('.vid-play').forEach(function(b){
    b.addEventListener('click',function(){
      var box=b.closest('.vid'),v=box.querySelector('video');if(!v)return;
      box.classList.add('playing');v.controls=true;v.preload='auto';
      var p=v.play();if(p&&p.catch)p.catch(function(){});
      v.focus();
    });
  });

  /* ---- barre d'appel mobile : visible quand les boutons du héros ne le sont plus ---- */
  (function(){
    var bar=document.querySelector('.mbar');if(!bar)return;
    var hero=document.querySelector('[data-hero]')||document.querySelector('main .cta-pair');
    var root=document.documentElement;
    if(!hero||!HAS_IO){root.classList.add('mbar-on');return;}
    /* au-dessus ou dans l'écran : barre cachée ; défilé au-delà : barre affichée.
       La section du héros est observée aussi (28/11/2026) : sur un petit écran,
       les boutons du héros des accueils sont sous le premier écran, et un saut
       (lien d'ancre) les fait passer de dessous à dessus sans jamais croiser
       l'écran ; la section, elle, le quitte, et l'état se relit. */
    var hio=new IntersectionObserver(function(){root.classList.toggle('mbar-on',hero.getBoundingClientRect().bottom<0);});
    hio.observe(hero);var hsec=hero.closest('section');if(hsec&&hsec!==hero)hio.observe(hsec);
    /* 23/11/2026 : elle se cache aussi tant qu'un [data-mbar-hide] est à l'écran
       (pages d'atterrissage : le formulaire, que son second bouton ouvre, et la
       scène qui suit le doigt) */
    var hide=document.querySelectorAll('[data-mbar-hide]');if(!hide.length)return;
    var seen=[];
    var mio=new IntersectionObserver(function(es){
      es.forEach(function(e){var i=seen.indexOf(e.target);if(e.isIntersecting){if(i<0)seen.push(e.target);}else if(i>=0)seen.splice(i,1);});
      root.classList.toggle('mbar-hide',seen.length>0);
    });
    hide.forEach(function(h){mio.observe(h);});
  })();

  /* ---- la scène qui suit le doigt (pages d'atterrissage, 23/11/2026) ----
     Le téléphone se fixe à l'écran (sticky, celya.css) pendant environ 2,75
     hauteurs d'écran. À chaque défilement, trois variables sur la section :
     --t (l'instant, en secondes de la boucle de 15 s), --p (l'écran affiché, à
     virgule pendant le glissement, sur le dernier quart de chaque étape) et
     --pr (l'avancée, de 0 à 1). Le CSS n'en tire que transform et opacity.
     Si on remonte, tout se rejoue à l'envers ; si on s'arrête, tout s'arrête.
     Mesures dans drect() (cache vidé au resize), jamais dans le défilement.
     Rien sous prefers-reduced-motion ni sous 600 px de haut : la scène d'avant. */
  (function(){
    var sec=document.querySelector('[data-scn-drive]');if(!sec||REDUCE)return;
    var track=sec.querySelector('.scn-track'),pin=sec.querySelector('.scn-pin');if(!track||!pin)return;
    var on=false,start=0,run=1;
    function measure(){
      var want=innerHeight>=600;
      if(want!==on){on=want;sec.classList.toggle('scn-on',on);DR.delete(track);DR.delete(pin);}
      if(!on){['--t','--p','--pr'].forEach(function(k){sec.style.removeProperty(k);});return;}
      var tr=drect(track),ph=drect(pin);
      var top=innerWidth<=720?76:88; /* --pin-top de celya.css */
      start=tr.top-top;run=Math.max(1,tr.height-ph.height);
      update();
    }
    function update(){
      if(!on)return;
      var pr=Math.min(1,Math.max(0,(scrollY-start)/run));
      var s=pr*5,st=Math.min(4,Math.floor(s)),u=s-st;
      var p=st+(st<4?Math.max(0,(u-0.75)/0.25):0);
      sec.style.setProperty('--t',(s*3).toFixed(3));
      sec.style.setProperty('--p',p.toFixed(4));
      sec.style.setProperty('--pr',pr.toFixed(4));
    }
    onResize(measure);onScroll(update);measure();
  })();

  /* ---- prix en carrousel sous 720 px (pages d'atterrissage, 23/11/2026) ----
     La carte recommandée au centre au départ (une fois, et quand on repasse
     sous 720 px) ; les points suivent la carte visible (IntersectionObserver,
     aucun écouteur de défilement de plus). */
  /* accueils (28/11/2026) : des puces au-dessus (une par formule) au lieu des
     points ; la première carte au départ, comme dans le prototype validé ; un
     toucher sur une puce mène à sa carte (écouteur de clic délégué, plus bas) */
  document.querySelectorAll('.prices-swipe').forEach(function(sw){
    var cards=[].slice.call(sw.querySelectorAll('.pc')),dots=sw.nextElementSibling&&sw.nextElementSibling.classList.contains('pc-dots')?[].slice.call(sw.nextElementSibling.children):[];
    var chips=sw.hasAttribute('data-chips')&&sw.previousElementSibling?[].slice.call(sw.previousElementSibling.children):[];
    if(chips.length)dots=chips;
    var reco=chips.length?null:sw.querySelector('.pc-ink')||cards[0],narrow=null;
    function center(){
      var n=innerWidth<=720;if(n===narrow)return;narrow=n;
      if(n&&reco)sw.scrollLeft=reco.offsetLeft-(sw.clientWidth-reco.offsetWidth)/2;
    }
    center();onResize(center);
    if(!HAS_IO||!dots.length)return;
    var dio=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){var i=cards.indexOf(e.target);dots.forEach(function(d,k){d.classList.toggle('on',k===i);});}});
    },{root:sw,threshold:0.6});
    cards.forEach(function(cd){dio.observe(cd);});
  });

  /* ---- mesure : seulement avec l'accord du visiteur, et seulement via GTM ---- */
  function consented(){try{return localStorage.getItem(CONSENT_KEY)==='granted';}catch(e){return false;}}
  function track(ev,cb){
    if(!consented()){if(cb)cb();return;}
    window.dataLayer=window.dataLayer||[];
    if(cb){
      var done=false;function go(){if(!done){done=true;cb();}}
      ev.eventCallback=go;ev.eventTimeout=1200;
      dataLayer.push(ev);
      /* GTM pas encore chargé : on ne retient pas le visiteur */
      setTimeout(go,window.google_tag_manager?1300:150);
    }else dataLayer.push(ev);
  }
  window.celyaTrack=track;
  /* événements (lot « prêt pour les publicités », 17/11/2026) : les noms
     click_call et generate_lead ne changent pas (Google Ads est réglé dessus) ;
     ils portent form (le data-lead du formulaire : demo, contact, lp-garages…),
     page et lang. Aucun nom de régie ni identifiant de compte ici : tout se
     règle dans GTM. */
  /* ---- « Écoutez-la » : écouter un appel (accueil français, 13/12/2026) ----
     Ne fait rien si #ecouter n'est pas dans la page. Le HTML porte déjà tout
     (photos, lieux, frises, moments clés, messages finaux, transcriptions) ;
     ici, on ne construit que les mots de la phrase en cours (textContent).
     Rien ne se charge avant un clic : au premier clic sur le bouton ou sur un
     point de la frise, le mp3 du métier choisi et ses instants
     (/assets/ecoute/<id>.json), dont l'adresse se compose à partir de la liste
     fermée IDS, jamais d'un texte lu dans la page. Un seul son à la fois :
     changer de métier arrête l'appel et remet le panneau au repos.
     Budget : pas de seconde boucle. Le suivi passe par RAF() et ne se
     réinscrit qu'en lecture, bloc à l'écran ; il s'arrête à la pause, à la fin
     et hors écran (le son continue ; au retour, l'affichage se recale sur
     currentTime). Dans la boucle : aucune mesure de mise en page, seulement
     des transform, des classes et le remplacement des mots au changement de
     phrase. Les clics passent par l'écouteur délégué commun ; deux écouteurs
     sur l'audio (ended, error : exception datée du 13/12/2026), pour la fin
     et l'erreur même hors écran. */
  var ecouteClick=null;
  (function(){
    var root=document.getElementById('ecouter');if(!root)return;
    var IDS=['garage','kine','salon','plombier'];
    var card=root.querySelector('.ne'),radios=card.querySelectorAll('input[name=ne]'),go=card.querySelector('.ne-go'),
      say=card.querySelector('.ne-say'),chapEl=card.querySelector('.ne-chap'),err=card.querySelector('.ne-err'),
      bars=card.querySelectorAll('.ne-cv i'),frises=card.querySelectorAll('.ne-fr');
    var cur=-1,audio=null,data=null,pending=null,vis=true,played={},S={};
    go.hidden=false;
    function idx(){for(var i=0;i<radios.length;i++)if(radios[i].checked)return i;return 0;}
    function attr(k,v){if(v==null)card.removeAttribute(k);else card.setAttribute(k,v);}
    function bars0(){for(var i=0;i<bars.length;i++)bars[i].style.transform='';}
    /* l'état d'un appel au repos ; segs : les traits et les points du panneau choisi */
    function reset(){
      if(audio){audio.pause();audio=null;}
      data=null;pending=null;cur=idx();
      var fr=frises[cur];
      S={ph:-2,lit:0,env:-1,chap:-1,fill:fr.querySelectorAll('.ne-sg i'),dots:fr.querySelectorAll('.ne-dot'),p:[]};
      for(var i=0;i<S.fill.length;i++)S.fill[i].style.transform='';
      for(i=0;i<S.dots.length;i++)S.dots[i].classList.remove('on');
      attr('data-st',null);attr('data-b',null);attr('data-who',null);
      say.textContent='';chapEl.textContent='';err.textContent='';bars0();
    }
    reset();
    function render(t){
      if(!data)return;
      var i,k;
      /* le C : le volume de la voix, une image sur quinze par seconde */
      var e=Math.min(data.env.length-1,Math.floor(t*data.ips));
      if(!REDUCE&&e!==S.env){
        S.env=e;
        for(i=0;i<bars.length;i++){var j=e-i%5,l=j>=0?(+data.env.charAt(j))/9:0;bars[i].style.transform='scaleY('+(0.5+1.1*l).toFixed(3)+')';}
      }
      /* la phrase en cours : affichée 0,12 s avant son premier mot */
      var ph=-1;for(i=0;i<data.phrases.length;i++){if(t>=data.phrases[i][1]-0.12)ph=i;else break;}
      if(ph!==S.ph){
        S.ph=ph;S.lit=0;say.textContent='';
        if(ph<0){attr('data-st','ring');attr('data-who',null);}
        else{
          var P=data.phrases[ph];
          for(k=0;k<P[2].length;k++){var sp=document.createElement('span');sp.textContent=P[2][k][0];say.appendChild(sp);}
          attr('data-who',P[0]==='c'?'c':null);attr('data-st','say');
        }
      }
      /* les mots s'allument quand ils sont prononcés ; en mouvement réduit, la phrase entière */
      if(ph>=0){
        var W=data.phrases[ph][2],n=0;
        if(REDUCE)n=W.length;else while(n<W.length&&t>=W[n][1]-0.08)n++;
        if(n!==S.lit){var sps=say.children;for(k=0;k<sps.length;k++)sps[k].classList.toggle('on',k<n);S.lit=n;}
      }
      /* la frise : chaque trait se remplit pendant sa prise de parole */
      var segs=data.segs;
      for(i=0;i<S.fill.length&&i<segs.length;i++){
        var g=segs[i],p=Math.max(0,Math.min(1,(t-g[1])/(g[2]-g[1])));p=Math.round(p*200)/200;
        if(S.p[i]!==p){S.p[i]=p;S.fill[i].style.transform='scaleX('+p+')';}
      }
      /* le moment clé atteint */
      var c=-1;for(i=0;i<S.dots.length;i++){var on=t>=parseFloat(S.dots[i].getAttribute('data-t'));S.dots[i].classList.toggle('on',on);if(on)c=i;}
      if(c!==S.chap){S.chap=c;chapEl.textContent=c>=0?S.dots[c].getAttribute('aria-label'):'';}
    }
    function tick(){
      if(!audio)return;
      if(idx()!==cur){reset();return;}
      if(audio.ended)return; /* fin() a déjà posé l'état final */
      render(audio.currentTime);
      if(!audio.paused&&vis)RAF(tick);
    }
    function fin(){
      if(!audio)return;
      attr('data-st','fin');attr('data-b','3');attr('data-who',null);
      say.textContent='';chapEl.textContent='';bars0();S.ph=-2;
      for(var i=0;i<S.fill.length;i++){S.p[i]=1;S.fill[i].style.transform='scaleX(1)';}
      for(i=0;i<S.dots.length;i++)S.dots[i].classList.add('on');
      track({event:'ecoute_fin',metier:IDS[cur],page:location.pathname,lang:LANG});
    }
    function fail(){
      if(audio){audio.pause();}
      audio=null;data=null;pending=null;
      attr('data-st',null);attr('data-b',null);attr('data-who',null);say.textContent='';chapEl.textContent='';bars0();
      err.textContent=err.getAttribute('data-msg');
    }
    function play(from){
      if(idx()!==cur)reset();
      err.textContent='';
      if(!audio){
        var id=IDS[cur],a=new Audio('/assets/ecoute/'+id+'.mp3'),my=a;
        a.preload='auto';
        a.addEventListener('ended',function(){if(audio===my)fin();});
        a.addEventListener('error',function(){if(audio===my)fail();});
        audio=a;
        fetch('/assets/ecoute/'+id+'.json').then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
          if(audio!==my)return;
          data=d;RAF(tick);
        }).catch(function(){if(audio===my)fail();});
      }
      if(!played[cur]){played[cur]=true;track({event:'ecoute_play',metier:IDS[cur],page:location.pathname,lang:LANG});}
      if(from!=null){pending=from;try{audio.currentTime=from;}catch(x){}}
      if(card.getAttribute('data-st')==='fin'||!card.hasAttribute('data-st')){attr('data-st','ring');S.ph=-2;}
      attr('data-b','1');
      var me=audio,pr=audio.play();
      if(pr&&pr.then)pr.then(function(){if(audio!==me)return;if(pending!=null&&Math.abs(audio.currentTime-pending)>0.3){audio.currentTime=pending;}pending=null;RAF(tick);},function(){if(audio===me)fail();});
      else RAF(tick);
    }
    function pause(){if(!audio)return;audio.pause();attr('data-b','2');RAF(tick);}
    if(HAS_IO)new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&audio)RAF(tick);}).observe(card);
    ecouteClick=function(e){
      var t=e.target;if(!t.closest||!root.contains(t))return;
      if(t.closest('input[name=ne]')){if(idx()!==cur)reset();return;}
      if(t.closest('.ne-go')){if(audio&&!audio.paused)pause();else play(null);return;}
      var d=t.closest('.ne-dot');
      if(d){var v=parseFloat(d.getAttribute('data-t'));if(v>=0)play(v);}
    };
  })();

  var leadForm=document.querySelector('form[data-lead]');
  document.addEventListener('click',function(e){
    if(ecouteClick)ecouteClick(e);
    /* puces des prix des accueils : la carte de la formule vient au début du carrousel */
    var chip=e.target.closest&&e.target.closest('.pc-chips button');
    if(chip){var sw=chip.parentNode.nextElementSibling,cs=sw?sw.querySelectorAll('.pc'):[],cd=cs[+chip.getAttribute('data-i')];if(cd)sw.scrollTo({left:cd.offsetLeft-cs[0].offsetLeft,behavior:REDUCE?'auto':'smooth'});}
    var a=e.target.closest&&e.target.closest('a[href^="tel:"]');
    if(a)track({event:'click_call',form:leadForm?leadForm.getAttribute('data-lead'):'',page:location.pathname,lang:LANG});
    /* accès à l'application (19/11/2026) : « Essai gratuit » → sign_up_start,
       « Se connecter » → login_click ; place = header, menu, pricing ou footer */
    var app=e.target.closest&&e.target.closest('a[data-app]');
    if(app)track({event:app.getAttribute('data-app')==='signup'?'sign_up_start':'login_click',place:app.getAttribute('data-place')||'',page:location.pathname,lang:LANG});
    /* bandeau cookies : le bloc consentement a déjà écrit le choix du visiteur
       (son écouteur, sur le bouton, passe avant celui-ci) ; l'attribution suit */
    if(e.target.closest&&e.target.closest('.caccept,.cdecline'))keepAttr();
  });
  /* identifiant unique d'un envoi : le même part à web-lead et dans generate_lead
     (dédoublonnage futur du pixel Meta et des envois depuis le serveur) */
  function cookie(n){var m=document.cookie.match(new RegExp('(?:^|;\\s*)'+n+'=([^;]*)'));return m?m[1]:'';}
  function eventId(){try{if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();}catch(e){}return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);}

  /* ---- attribution : UTM et identifiants de clic, lus à l'arrivée ----
     Sans accord : gardés pour la session seulement (sessionStorage), comme avant.
     Après « Accepter » : recopiés dans localStorage (même clé, avec la date
     d'arrivée), pour un visiteur qui revient plus tard ; gardés 90 jours au
     plus à partir de cette date, puis effacés ; une nouvelle arrivée avec des
     paramètres remplace l'ancienne. Après « Refuser », ou sans accord à
     l'ouverture d'une page (accord retiré en effaçant les données du site),
     localStorage ne garde rien. */
  var ATTR_KEY='celya-attrib',ATTR_DAYS=90,PARAMS=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','placement']; /* placement : réseau et emplacement d'une pub Meta (fb_…, ig_…), 10/12/2026 */
  function readAttr(){try{return JSON.parse(sessionStorage.getItem(ATTR_KEY)||'{}')||{};}catch(e){return {};}}
  function readKept(){
    try{
      var o=JSON.parse(localStorage.getItem(ATTR_KEY)||'null');
      if(!o||!o.attr||!(o.saved_at>0))return null;
      if(Date.now()-o.saved_at>ATTR_DAYS*864e5){localStorage.removeItem(ATTR_KEY);return null;}
      return o.attr;
    }catch(e){return null;}
  }
  function keepAttr(){
    try{
      if(!consented()){localStorage.removeItem(ATTR_KEY);return;}
      var a=readAttr();
      localStorage.setItem(ATTR_KEY,JSON.stringify({attr:a,saved_at:a.t||Date.now()}));
    }catch(e){}
  }
  (function(){
    var a=readAttr(),q=new URLSearchParams(location.search),seen=false,i;
    for(i=0;i<PARAMS.length;i++){if(q.get(PARAMS[i])){seen=true;break;}}
    if(seen){a={t:Date.now()};for(i=0;i<PARAMS.length;i++){var v=q.get(PARAMS[i]);if(v)a[PARAMS[i]]=v.slice(0,200);}a.landing_page=location.pathname;}
    else if(!a.landing_page&&consented()){var k=readKept();if(k)a=k;} /* retour d'un visiteur qui a accepté */
    if(!a.landing_page)a.landing_page=location.pathname; /* page d'origine de la session */
    if(!a.t)a.t=Date.now();
    try{sessionStorage.setItem(ATTR_KEY,JSON.stringify(a));}catch(e){}
    keepAttr();
  })();

  /* ---- formulaires de prospect (demo.html, pages d'atterrissage, contact.html) ---- */
  document.querySelectorAll('form[data-lead]').forEach(function(f){
    var a=readAttr();
    PARAMS.concat(['landing_page']).forEach(function(k){var el=f.elements[k];if(el&&a[k])el.value=a[k];});
    if(f.elements.page)f.elements.page.value=location.pathname;
    var err=f.querySelector('.f-err'),btn=f.querySelector('button[type=submit]'),label=btn?btn.innerHTML:'';
    function fail(msg){if(err){err.textContent=msg;err.classList.add('on');}}
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(err)err.classList.remove('on');
      var E=f.elements,kind=f.getAttribute('data-lead');
      var val=function(n){return E[n]?String(E[n].value||'').trim():'';};
      var bad=[];
      if(!val('name'))bad.push(E.name);
      if(E.phone&&(E.phone.required||val('phone'))&&val('phone').replace(/\D/g,'').length<8)bad.push(E.phone);
      /* contact : comme avant la migration, un téléphone ou un e-mail suffit, mais l'un des deux est requis */
      if(f.getAttribute('data-need')==='phone-or-email'&&!val('phone')&&!val('email'))bad.push(E.phone,E.email);
      if(E.email&&val('email')&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email')))bad.push(E.email);
      [].forEach.call(f.querySelectorAll('[aria-invalid]'),function(x){x.removeAttribute('aria-invalid');});
      if(bad.length){bad.forEach(function(x){if(x){x.setAttribute('aria-invalid','true');var d=x.closest&&x.closest('details');if(d)d.open=true;}}); /* un champ replié (« Ajouter un détail ») s'ouvre */fail(f.getAttribute('data-err-required'));if(bad[0])bad[0].focus();return;}
      var body={
        name:val('name'),company:val('company'),phone:val('phone'),email:val('email'),
        need:val('need')||undefined,website:E.website?E.website.value:'', /* message facultatif : rien quand il est vide */
        source:f.getAttribute('data-source')||'website form',
        metier:val('metier'),moment:E.moment?(f.querySelector('input[name=moment]:checked')||{}).value||'':'',
        consent_contact:f.hasAttribute('data-accord')?true:undefined, /* formulaire démo : envoyer vaut accord (18/11/2026) */
        lang:LANG,page:location.pathname,landing_page:val('landing_page'),
        event_id:eventId()
      };
      PARAMS.forEach(function(k){body[k]=val(k);});
      /* pour l'envoi de la demande à Meta depuis le serveur (lot du 10/12/2026) :
         l'accord toujours, la page sans paramètres ni ancre ; les cookies du pixel
         et la date d'arrivée seulement avec l'accord, sinon rien ne part */
      body.consent_ads=consented();
      body.page_url=location.origin+location.pathname;
      if(body.consent_ads){var fbp=cookie('_fbp'),fbc=cookie('_fbc'),at=readAttr().t;if(fbp)body.fbp=fbp;if(fbc)body.fbc=fbc;if(at>0)body.attrib_t=at;}
      if(btn){btn.disabled=true;btn.textContent=f.getAttribute('data-sending')||'…';}
      fetch('https://piufpzeicmvgtieybgra.supabase.co/functions/v1/web-lead',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
      }).then(function(r){return r.json();}).then(function(j){
        if(!j||!j.ok)throw 0;
        var next=f.getAttribute('data-next');
        track({event:'generate_lead',event_id:body.event_id,form:kind,page:body.page,lang:LANG,metier:body.metier||'',utm_campaign:body.utm_campaign||''},function(){
          if(next)location.href=next;else{var ok=f.querySelector('.f-ok');if(ok){f.querySelector('.f-body').hidden=true;ok.hidden=false;}}
        });
      }).catch(function(){
        if(btn){btn.disabled=false;btn.innerHTML=label;}
        fail(f.getAttribute('data-err-server'));
      });
    });
  });

  /* ---- consentement cookies + Google Tag Manager (inchangé : chargé après accord) ---- */
  (function(){
    var GTM_ID='GTM-KF9QCKB2',KEY='celya-consent';
    function grant(){if(window.gtag)gtag('consent','update',{ad_storage:'granted',analytics_storage:'granted',ad_user_data:'granted',ad_personalization:'granted'});}
    function loadGTM(){
      if(!GTM_ID||window._celyaGTM)return;window._celyaGTM=true; /* une seule fois, après consentement */
      (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',GTM_ID);
    }
    var T={
      fr:{msg:'Mesure et publicité (Google Analytics, Google Ads, Meta) : à vous de choisir.',ok:'Accepter',no:'Refuser',more:'En savoir plus'},
      nl:{msg:'Cookies voor metingen en advertenties (Google Analytics, Google Ads, Meta): u beslist.',ok:'Accepteren',no:'Weigeren',more:'Meer info'},
      en:{msg:'Cookies for analytics and ads (Google Analytics, Google Ads, Meta): you choose.',ok:'Accept',no:'Decline',more:'More info'}
    };var t=T[LANG]||T.fr;
    var saved=null;try{saved=localStorage.getItem(KEY);}catch(e){}
    if(saved==='granted'){grant();loadGTM();return;}
    if(saved==='denied')return;
    function build(){
      var b=document.createElement('div');b.className='cbanner';
      b.innerHTML='<span class="cmsg">'+t.msg+' <a href="'+(BLOG?'../':'')+'cookies.html">'+t.more+'</a></span>'+
        '<span class="cbtns"><button class="cdecline">'+t.no+'</button><button class="caccept">'+t.ok+'</button></span>';
      document.body.appendChild(b);
      /* la hauteur du bandeau est publiée dans --cbanner-h : sous 720 px le héro
         s'en sert comme padding bas tant que le bandeau est affiché. Retirée au
         clic, sur l'un comme sur l'autre bouton. Rien d'autre ne change ici :
         ni le consentement, ni le chargement de GTM. */
      var vivant=true; /* onResize n'a pas de retrait : après le clic, mesure() doit ne plus rien faire,
                          sinon elle réécrit --cbanner-h à 0 sur un bandeau détaché à chaque resize */
      function mesure(){if(!vivant)return;document.documentElement.style.setProperty('--cbanner-h',Math.ceil(b.getBoundingClientRect().height)+'px');}
      function ferme(){vivant=false;document.documentElement.style.removeProperty('--cbanner-h');b.remove();}
      mesure();onResize(mesure);
      if(document.fonts&&document.fonts.ready)document.fonts.ready.then(mesure); /* les Geist chargées changent le nombre de lignes */
      b.querySelector('.caccept').addEventListener('click',function(){try{localStorage.setItem(KEY,'granted');}catch(e){}grant();loadGTM();ferme();});
      b.querySelector('.cdecline').addEventListener('click',function(){try{localStorage.setItem(KEY,'denied');}catch(e){}ferme();});
    }
    if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
  })();
})();
