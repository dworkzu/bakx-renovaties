(function(){var d=document.documentElement;d.classList.add('js');
function u(){var h=document.querySelector('.site-header');if(h&&!document.querySelector('[data-cfg]'))h.classList.toggle('is-scrolled',window.scrollY>40);}
window.addEventListener('scroll',u,{passive:true});document.addEventListener('DOMContentLoaded',function(){u();
var m=document.querySelector('.nav-mobile');if(m){m.addEventListener('toggle',function(){d.classList.toggle('menu-open',m.open);});}});})();
