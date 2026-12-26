const $=s=>document.querySelector(s);
const theme=$('#theme');
const themeLabel=()=>theme.title=theme.ariaLabel=document.documentElement.classList.contains('light')?'Включить тёмную тему':'Включить светлую тему';
themeLabel();
theme.onclick=()=>{
 const light=document.documentElement.classList.toggle('light');
 try{localStorage.setItem('portfolio.theme',light?'light':'dark')}catch{}
 themeLabel();
};
