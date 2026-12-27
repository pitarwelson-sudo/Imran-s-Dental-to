(() => {
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');
  const header = document.getElementById('header');
  const topBtn = document.getElementById('topBtn');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'মেনু বন্ধ করুন' : 'মেনু খুলুন');
    });
    navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'মেনু খুলুন');
    }));
  }

  const updateOnScroll = () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
    if (topBtn) topBtn.classList.toggle('show', window.scrollY > 450);
    const sections = document.querySelectorAll('main section[id]');
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 150) current = section.id;
    });
    if (navLinks) navLinks.querySelectorAll('a[href^="#"]').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', updateOnScroll, { passive: true });
  updateOnScroll();

  if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const revealTargets = document.querySelectorAll('.trust-item, .service-card, .gallery-card, .review-card');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.12 });
    revealTargets.forEach(el => {
      el.classList.add('reveal-ready');
      revealObserver.observe(el);
    });
  }

  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const localToday = new Date(today.getTime() - offset * 60000).toISOString().split('T')[0];
    dateInput.min = localToday;
  }

  // সেবার নাম — services.html-এর query parameter-এর সাথে মিলে যায়
  const names = {
    xray: 'দাঁতের এক্সরে (আরভিজি)',
    'root-canal': 'সিঙ্গেল ভিজিট রুট ক্যানাল',
    braces: 'আঁকা-বাঁকা দাঁত সোজা করা',
    cosmetic: 'কসমেটিক ডেন্টিস্ট্রি',
    general: 'দাঁতের যাবতীয় চিকিৎসা'
  };
  const service = names[new URLSearchParams(location.search).get('service')];
  const msgBox = document.getElementById('message');
  if (service && msgBox) msgBox.value = `${service} বিষয়ে পরামর্শ চাই।`;

  // রোগীর লিখিত অনুমতিসহ আসল মতামত এখানে যোগ করুন: {name:'', text:''}
  const reviews = [];
  reviews.forEach(r => {
    const card = document.createElement('article');
    card.className = 'review-card';
    const p = document.createElement('p');
    p.textContent = r.text;
    const n = document.createElement('strong');
    n.textContent = r.name;
    card.append(p, n);
    document.getElementById('realReviews')?.append(card);
  });

  // চেম্বার: শনি(6), রবি(0), মঙ্গল(2), বৃহস্পতি(4) খোলা; সোম(1), বুধ(3), শুক্র(5) বন্ধ
  const OPEN_DAYS = [0, 2, 4, 6];
  const PHONE_CALL = '01712-646593';
  const WA_NUMBER = '8801712646593';

  const form = document.getElementById('appointmentForm');
  const formMsg = document.getElementById('formMsg');
  if (form && formMsg) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = document.getElementById('name')?.value.trim() || '';
      const phone = document.getElementById('phone')?.value.trim() || '';
      const date = document.getElementById('date')?.value || '';
      const message = document.getElementById('message')?.value.trim() || '';
      formMsg.className = 'form-msg';

      if (!name || !phone || !date) {
        formMsg.textContent = 'অনুগ্রহ করে নাম, মোবাইল নম্বর ও তারিখ পূরণ করুন।';
        formMsg.classList.add('error');
        return;
      }

      const day = new Date(date + 'T00:00').getDay();
      if (!OPEN_DAYS.includes(day)) {
        formMsg.textContent = 'এই দিনে চেম্বার বন্ধ থাকে। শনি, রবি, মঙ্গল বা বৃহস্পতিবার বেছে নিন।';
        formMsg.classList.add('error');
        return;
      }

      const normalizedPhone = phone.replace(/[\s-]/g, '');
      if (!/^(?:01[3-9]\d{8}|\+8801[3-9]\d{8})$/.test(normalizedPhone)) {
        formMsg.textContent = 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)।';
        formMsg.classList.add('error');
        return;
      }

      const lines = [
        'অ্যাপয়েন্টমেন্টের অনুরোধ — Dr. Imran\'s Dental & Orthodontics',
        `নাম: ${name}`,
        `মোবাইল: ${phone}`,
        `পছন্দের তারিখ: ${date}`,
        message ? `সমস্যা/বার্তা: ${message}` : ''
      ].filter(Boolean);
      const whatsappUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      const opened = window.open(whatsappUrl, '_blank');
      if (opened) opened.opener = null;
      formMsg.textContent = opened
        ? 'WhatsApp খুলেছে—বার্তাটি দেখে Send চাপুন।'
        : `পপ-আপ ব্লক হয়েছে। সরাসরি ${PHONE_CALL} নম্বরে WhatsApp করুন।`;
      formMsg.classList.add('success');
    });
  }

  document.querySelectorAll('.gallery-card img').forEach(img => img.addEventListener('error', () => {
    const card = img.closest('.gallery-card');
    if (card) {
      img.remove();
      card.classList.add('image-unavailable');
      const caption = card.querySelector('figcaption');
      if (caption) caption.textContent += ' (ছবি লোড হয়নি)';
    }
  }));
})();
