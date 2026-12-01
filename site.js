const mobileMenu = document.querySelector('.mobile-menu');
const navigation = document.querySelector('#main-nav');
const address = document.querySelector('#header-address');
const summary = address.querySelector('summary');

function showMenu(open) {
  navigation.toggleAttribute('data-open', open);
  mobileMenu.setAttribute('aria-expanded', String(open));
  mobileMenu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

mobileMenu.hidden = false;
navigation.setAttribute('data-enhanced', '');
mobileMenu.addEventListener('click', () => showMenu(!navigation.hasAttribute('data-open')));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) showMenu(false);
});
matchMedia('(max-width: 790px)').addEventListener('change', () => showMenu(false));
document.addEventListener('click', (event) => {
  if (address.open && !address.contains(event.target)) address.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (address.open) {
    address.open = false;
    summary.focus();
  } else if (navigation.hasAttribute('data-open')) {
    showMenu(false);
    mobileMenu.focus();
  }
});

const status = document.querySelector('[data-work-status]');
const samaraClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Samara', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function workStatus() {
  const parts = Object.fromEntries(samaraClock.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  const saturday = parts.weekday === 'Sat';
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  const open = parts.weekday !== 'Sun' && minutes >= (saturday ? 600 : 540) && minutes < (saturday ? 960 : 1140);
  status.textContent = open ? `По графику до ${saturday ? '16:00' : '19:00'}` : 'Сейчас закрыто по графику';
  status.classList.toggle('is-open', open);
}
workStatus();
setInterval(workStatus, 60_000);

const photos = [
  ['sign', 'Фасад сервиса', 1024, 768],
  ['reception', 'Стойка приёма техники', 1024, 768],
  ['entrance', 'Ступени перед входом', 960, 1280],
  ['exterior', 'Вывеска мастерской на улице Мориса Тореза', 1024, 766],
  ['approach', 'Подход к сервисному центру', 768, 1024],
  ['street', 'Здание сервисного центра с улицы', 960, 720],
  ['stairs', 'Вход в мастерскую со стороны улицы', 1280, 960],
  ['certificates', 'Документы и сертификаты в помещении сервиса', 1024, 768],
  ['showcase', 'Витрина в помещении сервиса', 768, 1024],
  ['building', 'Улица рядом с сервисным центром', 614, 1024],
  ['bus-stop', 'Остановка рядом с сервисным центром', 1024, 768],
  ['device', 'Техника на фотографии из карточки', 768, 1024]
];

const gallery = document.querySelector('.lightbox');
const stage = gallery.querySelector('.lightbox-stage');
const message = gallery.querySelector('.photo-message');
const caption = gallery.querySelector('.photo-caption');
const prev = gallery.querySelector('.photo-prev');
const next = gallery.querySelector('.photo-next');
let photoIndex = 0;
let activeImage;
let opener;

function showPhoto(index) {
  activeImage?.remove();
  if (!photos.length) {
    message.hidden = false;
    message.textContent = 'Фотографии пока не добавлены.';
    prev.disabled = next.disabled = true;
    return;
  }
  photoIndex = (index + photos.length) % photos.length;
  const [file, description, width, height] = photos[photoIndex];
  caption.textContent = `${description} · ${photoIndex + 1} из ${photos.length}`;
  message.textContent = 'Загружаем фото…';
  message.hidden = false;
  stage.setAttribute('aria-busy', 'true');
  const image = new Image(width, height);
  image.hidden = true;
  image.alt = description;
  activeImage = image;
  const finish = (ready) => {
    if (activeImage !== image) return;
    stage.setAttribute('aria-busy', 'false');
    message.hidden = ready;
    image.hidden = !ready;
    if (!ready) message.textContent = 'Фото не загрузилось. Попробуйте открыть другое или вернуться к этому позже.';
  };
  image.addEventListener('load', () => finish(true), { once: true });
  image.addEventListener('error', () => finish(false), { once: true });
  stage.prepend(image);
  image.src = `assets/media/${file}.jpg`;
}

if (typeof gallery.showModal === 'function') {
  document.querySelectorAll('[data-photo]').forEach((link) => link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    showPhoto(Number(link.dataset.photo));
    gallery.showModal();
  }));
  prev.addEventListener('click', () => showPhoto(photoIndex - 1));
  next.addEventListener('click', () => showPhoto(photoIndex + 1));
  gallery.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
  });
  gallery.addEventListener('click', (event) => {
    if (event.target === gallery) gallery.close();
  });
  gallery.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
