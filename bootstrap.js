// A legelső képkocka geometriája és témája is a megnyitott játéknak feleljen meg.
if(/^#play-(quiz|closer|radar)$/.test(location.hash))document.documentElement.dataset.entry='game';
try{const theme=localStorage.getItem('tarsas.theme.v1');if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme;}catch{}
