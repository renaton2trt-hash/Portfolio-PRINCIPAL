(() => {
  const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
  const filterLinks = Array.from(document.querySelectorAll('[data-filter-link]'));
  const cards = Array.from(document.querySelectorAll('.project-card'));
  const filterStatus = document.getElementById('filterStatus');

  const labels = {
    all: 'projetos no portfólio',
    dados: 'projetos de dados e BI',
    web: 'projetos web e SaaS'
  };

  function applyFilter(category) {
    let visibleCount = 0;

    cards.forEach((card) => {
      const matches = category === 'all' || card.dataset.category === category;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === category;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });

    if (filterStatus) {
      const label = labels[category] || 'projetos';
      filterStatus.textContent = `Mostrando ${visibleCount} ${label}.`;
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      applyFilter(button.dataset.filter || 'all');
    });
  });

  filterLinks.forEach((link) => {
    link.addEventListener('click', () => {
      applyFilter(link.dataset.filterLink || 'all');
    });
  });

  applyFilter('all');

  const coursesTrack = document.getElementById('coursesTrack');
  const coursesPrev = document.querySelector('[data-courses-prev]');
  const coursesNext = document.querySelector('[data-courses-next]');
  const coursesProgress = document.querySelector('[data-courses-progress]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (coursesTrack && coursesPrev && coursesNext) {
    function updateCoursesUi() {
      const maxScroll = Math.max(0, coursesTrack.scrollWidth - coursesTrack.clientWidth);
      const current = coursesTrack.scrollLeft;

      coursesPrev.disabled = current <= 4;
      coursesNext.disabled = current >= maxScroll - 4;

      if (coursesProgress) {
        const visibleRatio = coursesTrack.clientWidth / Math.max(coursesTrack.scrollWidth, 1);
        const progress = maxScroll > 0 ? current / maxScroll : 1;
        const barWidth = Math.max(18, Math.min(100, Math.round(visibleRatio * 100)));
        const maxShift = 100 - barWidth;
        coursesProgress.style.width = `${barWidth}%`;
        coursesProgress.style.transform = `translateX(${(progress * maxShift) / (barWidth / 100)}%)`;
      }
    }

    function moveCourses(direction) {
      const card = coursesTrack.querySelector('.course-card');
      const distance = card ? card.getBoundingClientRect().width + 16 : coursesTrack.clientWidth * 0.8;
      coursesTrack.scrollBy({ left: direction * distance, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    coursesPrev.addEventListener('click', () => moveCourses(-1));
    coursesNext.addEventListener('click', () => moveCourses(1));
    coursesTrack.addEventListener('scroll', updateCoursesUi, { passive: true });
    coursesTrack.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); moveCourses(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveCourses(-1); }
    });
    window.addEventListener('resize', updateCoursesUi);

    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;

    coursesTrack.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragging = true;
      dragStartX = event.clientX;
      dragStartScroll = coursesTrack.scrollLeft;
      coursesTrack.classList.add('is-dragging');
      coursesTrack.setPointerCapture(event.pointerId);
    });
    coursesTrack.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      coursesTrack.scrollLeft = dragStartScroll - (event.clientX - dragStartX);
    });
    const stopDragging = () => {
      dragging = false;
      coursesTrack.classList.remove('is-dragging');
      updateCoursesUi();
    };
    coursesTrack.addEventListener('pointerup', stopDragging);
    coursesTrack.addEventListener('pointercancel', stopDragging);

    updateCoursesUi();
  }

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const form = document.getElementById('contact-form');
  const formStatus = document.getElementById('formStatus');

  if (form && formStatus) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const gotcha = form.querySelector('input[name="_gotcha"]');
      if (gotcha && gotcha.value) return;

      const name = (form.querySelector('#name')?.value || '').trim();
      const email = (form.querySelector('#email')?.value || '').trim();
      const message = (form.querySelector('#message')?.value || '').trim();
      const targetEmail = form.dataset.email || 'renato.n2.trt@gmail.com';

      const subject = encodeURIComponent(`Contato pelo Portfólio — ${name}`);
      const body = encodeURIComponent(`Nome: ${name}\nE-mail: ${email}\n\nMensagem:\n${message}`);
      window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;

      formStatus.classList.remove('is-error');
      formStatus.textContent = 'Abrindo seu aplicativo de e-mail com a mensagem preenchida.';
    });
  }
})();
