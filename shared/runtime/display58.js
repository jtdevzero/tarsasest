(()=>{
 const root=document.documentElement;
 const id=location.pathname.split('/').filter(Boolean).filter(s=>!s.endsWith('.html')).pop()||'';
 root.style.setProperty('--tone',id==='activity18'?333:Array.from(id).reduce((n,c)=>(n*31+c.codePointAt(0))%360,233));
 try{
  for(const name of ['motion','quality','palette']){
   const value=localStorage.getItem('tarsasest.'+name);
   if(value)root.dataset[name]=value;
  }
 }catch{}
})();
