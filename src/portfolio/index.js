import './globe.js';
import './graph.js';
import './pytorch.js';
import './navigation.js';
const theme=document.querySelector('.theme'),doc=document.documentElement;
function sync(){
 const dark=doc.dataset.mode==='dark';
 theme.setAttribute('aria-pressed',String(dark));
 theme.title=dark?'Switch to ivory':'Switch to dark mode';
}
sync();
theme.onclick=()=>{
 doc.dataset.mode=doc.dataset.mode==='dark'?'light':'dark';
 try{localStorage.setItem('atlas-mode',doc.dataset.mode)}catch{}
 sync();window.dispatchEvent(new Event('themechange'))
};
