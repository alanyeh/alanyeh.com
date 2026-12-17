// Keep the existing analytics property restricted to the portfolio domain.
if (['alanyeh.com', 'www.alanyeh.com'].includes(location.hostname)) {
  const id = 'G-TFCE8PHHBH';
  const script = document.createElement('script');
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', id);
}

const photos = document.querySelectorAll('.gallery img');
if (photos.length) {
  const viewer = document.createElement('dialog');
  viewer.setAttribute('aria-label', 'Enlarged image');
  viewer.innerHTML = '<img alt=""><button aria-label="Close">×</button>';
  document.body.append(viewer);
  viewer.addEventListener('click', () => viewer.close());
  for (const photo of photos) {
    const button = document.createElement('button');
    button.className = 'zoom';
    button.setAttribute('aria-label', 'Enlarge ' + photo.alt);
    photo.replaceWith(button);
    button.append(photo);
    button.addEventListener('click', () => {
      viewer.querySelector('img').src = photo.src;
      viewer.querySelector('img').alt = photo.alt;
      viewer.showModal();
    });
  }
}
