/* ---------- 17) الرجوع لآخر صفحة كانت مفتوحة ---------- */
(function(){
  const KEY='jard-view';
  let done=false;
  const iv=setInterval(()=>{
    if(done)return;
    let r=false;try{r=!!ready}catch(e){}
    if(!r)return;
    done=true;clearInterval(iv);
    let v=null;try{v=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
    if(v&&['inv','stk','sales'].indexOf(v.tab)>=0){
      const sv=['n','o','p'].indexOf(v.sview)>=0?v.sview:'n';
      const st=['s','r','e','d'].indexOf(v.stab)>=0?v.stab:'s';
      NAVPOP=true;
      try{tab=v.tab;stab=st;sview=(ROLE==='staff'&&sv!=='o')?'o':sv;editSales=false;render()}catch(e){}
      NAVPOP=false;
    }
    /* بنحفظ الصفحة بس — مش الشيتات ولا الفلاتر */
    setInterval(()=>{try{localStorage.setItem(KEY,JSON.stringify({tab:tab,stab:stab,sview:sview}))}catch(e){}},1200);
  },200);
  setTimeout(()=>clearInterval(iv),60000);
})();

