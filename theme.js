(() => {
 const root=document.documentElement;
 const key='p100-appearance';
 let value;
 try{value=localStorage.getItem(key)}catch{}
 root.dataset.theme=value==='dark'||(!value&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';
 document.addEventListener('click',event=>{
   const button=event.target.closest('#theme-mode');
   if(!button)return;
   const dark=root.dataset.theme!=='dark';
   root.dataset.theme=dark?'dark':'light';
   button.setAttribute('aria-pressed',String(dark));
   try{localStorage.setItem(key,root.dataset.theme)}catch{}
 });
})();
