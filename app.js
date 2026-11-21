const floorButtons=[...document.querySelectorAll('[data-floor]')],floorImage=document.querySelector('#floor-image'),views=[...document.querySelectorAll('[data-view]')];let current=1,view='01';function updateFloor(){let n=String(current).padStart(2,'0');let src=current<=3?`assets/floar${n}.jpg`:`assets/floar${n}_${view}.jpg`;floorImage.src=src;floorImage.alt=floorButtons[current-1].textContent+' 층별 안내';floorButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.floor)===current)));let tabs=document.querySelector('.view-tabs');tabs.hidden=current<=3;views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)))}floorButtons.forEach(b=>b.addEventListener('click',()=>{current=Number(b.dataset.floor);view='01';updateFloor()}));views.forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;updateFloor()}));const form=document.querySelector('#contact-form');if(form){form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('.submit'),status=document.querySelector('#form-status');button.disabled=true;status.textContent='상담 요청을 전송하고 있습니다.';let data=Object.fromEntries(new FormData(form));data._subject='마곡 보타닉 게이트 관심고객 상담 신청';data._template='table';try{let r=await fetch('https://formsubmit.co/ajax/kts641@hanmail.net',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});let result=await r.json();if(!r.ok||!(result.success===true||result.success==='true'))throw Error();status.textContent='상담 요청이 전송되었습니다. 담당자의 연락을 기다려 주세요.';form.reset()}catch{status.textContent='전송을 확인하지 못했습니다. 010-4870-0646으로 문의해 주세요.'}finally{button.disabled=false}})}const list=document.querySelector('#news-list');if(list){fetch('news.json').then(r=>r.json()).then(items=>{list.innerHTML='';for(const item of items){let a=document.createElement('a');a.className='news-item';a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';let publisher=document.createElement('small');publisher.textContent=item.publisher;let title=document.createElement('strong');title.textContent=item.title;let date=document.createElement('small');date.textContent=item.date;a.append(publisher,title,date);list.append(a)}if(!items.length)list.textContent='표시할 보도자료가 없습니다.'}).catch(()=>list.textContent='보도자료를 불러오지 못했습니다.')}

// Show the consultation number on desktop; keep native calling on mobile.
const phoneLinks = document.querySelectorAll('a[href^="tel:"]');
if (phoneLinks.length) {
  const phoneDialog = document.createElement('dialog');
  phoneDialog.className = 'phone-dialog';
  phoneDialog.setAttribute('aria-labelledby', 'phone-dialog-title');
  phoneDialog.innerHTML = '<h2 id="phone-dialog-title">전화 상담 안내</h2><p>010-4870-0646</p><button type="button">닫기</button>';
  document.body.append(phoneDialog);
  phoneDialog.querySelector('button').addEventListener('click', () => phoneDialog.close());
  phoneDialog.addEventListener('click', event => { if (event.target === phoneDialog) phoneDialog.close(); });
  phoneLinks.forEach(link => link.addEventListener('click', event => {
    if (window.matchMedia('(min-width: 951px)').matches) {
      event.preventDefault();
      phoneDialog.showModal();
    }
  }));
}
