// All-floors open thumbnail gallery + click-to-zoom / click-to-restore lightbox
const floorGallery = document.querySelector('.floor-gallery');
if (floorGallery) {
  const cards = [...floorGallery.querySelectorAll('.floor-card')];
  const modeButtons = [...document.querySelectorAll('[data-gallery-mode]')];
  let galleryMode = '01';

  const getFloorFile = (floorNum, viewMode, thumb = false) => {
    const n = String(floorNum).padStart(2, '0');
    const dir = thumb ? 'assets/thumbs/' : 'assets/';
    return floorNum <= 3 ? `${dir}floar${n}.jpg` : `${dir}floar${n}_${viewMode}.jpg`;
  };

  function updateGalleryMode(mode) {
    galleryMode = mode;
    modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.galleryMode === mode)));
    cards.forEach(card => {
      const floorNum = Number(card.dataset.floor);
      const label = card.dataset.label;
      const img = card.querySelector('img');
      if (img) {
        img.src = getFloorFile(floorNum, mode, true);
        img.alt = `마곡 보타닉 게이트 ${label} ${floorNum <= 3 || mode === '01' ? '평면도' : 'ISO'}`;
      }
    });
  }

  modeButtons.forEach(btn => btn.addEventListener('click', () => updateGalleryMode(btn.dataset.galleryMode)));

  // Build reusable lightbox overlay
  const lightbox = document.createElement('div');
  lightbox.className = 'floor-lightbox';
  lightbox.hidden = true;
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', '층별 평면도 확대 보기');
  lightbox.innerHTML = `
    <div class="floor-lightbox-bar">
      <div><span class="floor-lightbox-title"></span><span class="floor-lightbox-sub">이미지를 클릭하면 원래 크기로 돌아갑니다</span></div>
      <div class="floor-lightbox-controls">
        <button type="button" data-lb-view="01" aria-pressed="true">평면도</button>
        <button type="button" data-lb-view="02" aria-pressed="false">ISO</button>
        <button type="button" data-lb-close>원래 크기 ✕</button>
      </div>
    </div>
    <img class="floor-lightbox-img" src="" alt="">
  `;
  document.body.append(lightbox);

  const lbTitle = lightbox.querySelector('.floor-lightbox-title');
  const lbImg = lightbox.querySelector('.floor-lightbox-img');
  const lbViewBtns = [...lightbox.querySelectorAll('[data-lb-view]')];
  const lbCloseBtn = lightbox.querySelector('[data-lb-close]');
  const lbBar = lightbox.querySelector('.floor-lightbox-bar');
  let activeFloor = 1;
  let activeLabel = 'B4';
  let activeView = '01';

  function renderLightbox() {
    const hasIso = activeFloor > 3;
    const viewCode = hasIso ? activeView : '01';
    lbTitle.textContent = `${activeLabel} ${viewCode === '01' ? '평면도' : 'ISO'}`;
    lbImg.src = getFloorFile(activeFloor, viewCode, false);
    lbImg.alt = `마곡 보타닉 게이트 ${activeLabel} ${viewCode === '01' ? '평면도' : 'ISO'} 확대 이미지`;
    lbViewBtns.forEach(b => {
      b.hidden = !hasIso;
      b.setAttribute('aria-pressed', String(b.dataset.lbView === viewCode));
    });
  }

  function openLightbox(floorNum, label) {
    activeFloor = floorNum;
    activeLabel = label;
    activeView = galleryMode;
    renderLightbox();
    lightbox.hidden = false;
    lightbox.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  cards.forEach(card => card.addEventListener('click', () => {
    openLightbox(Number(card.dataset.floor), card.dataset.label);
  }));

  // Click anywhere on the enlarged image or dark backdrop to return to original size
  lightbox.addEventListener('click', closeLightbox);
  lbBar.addEventListener('click', e => e.stopPropagation());
  lbCloseBtn.addEventListener('click', closeLightbox);
  lbViewBtns.forEach(btn => btn.addEventListener('click', () => {
    activeView = btn.dataset.lbView;
    renderLightbox();
  }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });
}

// Contact form submission (FormSubmit)
const form = document.querySelector('#contact-form');
if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const button = form.querySelector('.submit');
    const status = document.querySelector('#form-status');
    button.disabled = true;
    status.textContent = '상담 요청을 전송하고 있습니다.';
    const data = Object.fromEntries(new FormData(form));
    data._subject = '마곡 보타닉 게이트 관심고객 상담 신청';
    data._template = 'table';
    try {
      const r = await fetch('https://formsubmit.co/ajax/kts641@hanmail.net', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await r.json();
      if (!r.ok || !(result.success === true || result.success === 'true')) throw Error();
      status.textContent = '상담 요청이 전송되었습니다. 담당자의 연락을 기다려 주세요.';
      form.reset();
    } catch {
      status.textContent = '전송을 확인하지 못했습니다. 010-4870-0646으로 문의해 주세요.';
    } finally {
      button.disabled = false;
    }
  });
}

// Show consultation number on desktop; keep native calling on mobile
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
    if (window.matchMedia('(min-width: 961px)').matches) {
      event.preventDefault();
      phoneDialog.showModal();
    }
  }));
}
