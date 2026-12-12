// A legelső képkocka geometriája és témája is a megnyitott játéknak feleljen meg.
if(/^(?:#play-(quiz|online|closer|radar)|#join-online)$/.test(location.hash))document.documentElement.dataset.entry='game';
try{const theme=localStorage.getItem('tarsas.theme.v1');if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme;}catch{}

{const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=document.documentElement.dataset.theme==='dark'?'#080b18':'#f5efe5';}
