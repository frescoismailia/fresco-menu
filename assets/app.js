// ===== إعدادات المطعم =====
// اكتب رقم واتساب الطلبات هنا بالصيغة الدولية من غير + ولا مسافات، مثال: 201012345678
const WHATSAPP = "201044260244";

{
  const $ = s => document.querySelector(s);
  const KEY = 'fresco-cart-' + location.pathname.split('/').pop();
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { cart = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  const toastEl = $('#toast'); let tt;
  const toast = m => { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 1400); };

  function render() {
    const lines = $('#lines'), n = cart.reduce((a, l) => a + l.q, 0), tot = cart.reduce((a, l) => a + l.q * l.p, 0);
    $('#count').textContent = n;
    $('#drawer').classList.toggle('is-empty', !cart.length);
    lines.innerHTML = cart.map((l, i) => `<li><div><h5>${esc(l.n)}${l.s ? ' <small>(' + esc(l.s) + ')</small>' : ''}</h5><small>${l.p} ج × ${l.q}</small></div><div class="q"><button data-i="${i}" data-d="-1" aria-label="أقل">−</button><span>${l.q}</span><button data-i="${i}" data-d="1" aria-label="أكتر">+</button></div></li>`).join('');
    $('#total').textContent = tot + ' ج';
    const send = $('#send');
    if (!WHATSAPP) { send.classList.add('off'); send.textContent = 'الطلب بالواتساب قريبًا'; send.removeAttribute('href'); return; }
    send.classList.toggle('off', !cart.length);
    const nm = $('#nm').value.trim(), nt = $('#nt').value.trim();
    const msg = ['طلب جديد من منيو فريسكو', '', ...cart.map(l => `• ${l.q} × ${l.n}${l.s ? ' (' + l.s + ')' : ''} = ${l.q * l.p} ج`), '', `الإجمالي: ${tot} ج`, nm && `الاسم: ${nm}`, nt && `ملاحظات: ${nt}`].filter(x => x !== '' && x !== undefined && x !== false).join('\n');
    send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    send.target = '_blank'; send.rel = 'noopener';
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('.add');
    if (a) {
      const { id, n, s, p } = a.dataset, k = id + '|' + s;
      const f = cart.find(l => l.k === k);
      f ? f.q++ : cart.push({ k, n, s, p: +p, q: 1 });
      save(); render(); toast('اتضاف ' + n + ' للسلة');
      const b = $('#cartbtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      return;
    }
    const q = e.target.closest('.q button');
    if (q) { const l = cart[+q.dataset.i]; l.q += +q.dataset.d; if (l.q < 1) cart.splice(+q.dataset.i, 1); save(); render(); }
  });
  const open = v => { document.body.classList.toggle('open', v); $('#drawer').setAttribute('aria-hidden', !v); };
  $('#cartbtn').addEventListener('click', () => open(true));
  $('#close').addEventListener('click', () => open(false));
  $('#shade').addEventListener('click', () => open(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  $('#nm').addEventListener('input', render); $('#nt').addEventListener('input', render);
  render();

  // active category
  const links = [...document.querySelectorAll('.cats a')];
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + en.target.id));
    const on = document.querySelector('.cats a.on'), nav = document.querySelector('.cats'); if (on && nav) nav.scrollTo({ left: on.offsetLeft - nav.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' });
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.sec').forEach(s => io.observe(s));

  // play clips only when visible
  const vio = new IntersectionObserver(es => es.forEach(en => { const v = en.target; en.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), { threshold: .2 });
  document.querySelectorAll('video').forEach(v => vio.observe(v));
}
