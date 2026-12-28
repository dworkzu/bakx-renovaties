(function(){var d=document.documentElement;d.classList.add('js');
function u(){var h=document.querySelector('.site-header');if(h)h.classList.toggle('is-scrolled',window.scrollY>40);}
window.addEventListener('scroll',u,{passive:true});document.addEventListener('DOMContentLoaded',function(){u();
var m=document.querySelector('.nav-mobile');if(m){m.addEventListener('toggle',function(){d.classList.toggle('menu-open',m.open);});}
// Submenus: arrow button, Escape and leaving with the keyboard
var subs=[].slice.call(document.querySelectorAll('.nav-desktop .has-sub'));
function set(li,open){li.classList.toggle('open',open);li.querySelector('.sub-toggle').setAttribute('aria-expanded',String(open));}
subs.forEach(function(li){
li.querySelector('.sub-toggle').addEventListener('click',function(){var o=!li.classList.contains('open');subs.forEach(function(x){set(x,x===li&&o);});li.classList.toggle('closed',!o);});
li.addEventListener('mouseleave',function(){li.classList.remove('closed');});
li.addEventListener('focusout',function(e){if(!li.contains(e.relatedTarget))set(li,false);});});
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(m&&m.open){m.open=false;m.querySelector('summary').focus();}
subs.forEach(function(li){if(li.classList.contains('open')){if(li.contains(document.activeElement))li.querySelector('.sub-toggle').focus();set(li,false);}if(li.matches(':hover'))li.classList.add('closed');});});
});})();
