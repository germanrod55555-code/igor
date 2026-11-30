document.querySelectorAll('[data-package]').forEach(link=>link.addEventListener('click',async event=>{
  event.preventDefault();if(link.dataset.busy==='1')return;
  const kind=link.dataset.package, status=document.querySelector('[data-download-status="'+kind+'"]');
  link.dataset.busy='1';link.setAttribute('aria-disabled','true');status.textContent='Подготавливаем полный архив…';
  try{
    const base=new URL('../downloads/'+kind+'/igor/',location.href);
    const response=await fetch(new URL('package.json',base));if(!response.ok)throw new Error('manifest');
    const info=await response.json(),pieces=[];let loaded=0;
    for(const name of info.parts){
      const response=await fetch(new URL(name,base));if(!response.ok)throw new Error('part');
      const bytes=await response.arrayBuffer();pieces.push(bytes);loaded+=bytes.byteLength;
      status.textContent='Загружено '+Math.round(loaded/1048576)+' из '+Math.ceil(info.size/1048576)+' МБ…';
    }
    if(loaded!==info.size)throw new Error('length');
    const blob=new Blob(pieces,{type:'application/zip'});
    if(globalThis.crypto?.subtle){
      const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
      const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
      if(hash!==info.sha256)throw new Error('checksum');
    }
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=info.filename;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);status.textContent='Архив готов. Сохраните его и распакуйте целиком.';
  }catch(error){status.textContent='Не удалось скачать архив. Проверьте соединение и нажмите ещё раз.';}
  finally{delete link.dataset.busy;link.removeAttribute('aria-disabled');}
}));
