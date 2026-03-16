/**
 * Equinix Financial Services — Interactive Experience
 * Scroll reveals, animated counters, tabs, accordion, video modals
 */
(function () {
  'use strict';

  /* -----------------------------------------------------------------------
     Scroll Reveal (IntersectionObserver)
     ----------------------------------------------------------------------- */
  function initScrollReveal() {
    var els = document.querySelectorAll('.eqx-reveal');
    if (!els.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     Animated Counters
     ----------------------------------------------------------------------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var duration = 2000;
    var start = 0;
    var startTime = null;
    var isFloat = target % 1 !== 0;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      var current = start + (target - start) * eased;

      if (isFloat) {
        el.textContent = prefix + current.toFixed(1) + suffix;
      } else {
        el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = document.querySelectorAll('.eqx-count');
    if (!counters.length) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     Tabs
     ----------------------------------------------------------------------- */
  function initTabs() {
    var tabGroups = document.querySelectorAll('.eqx-tabs');
    tabGroups.forEach(function (group) {
      var triggers = group.querySelectorAll('.eqx-tabs__trigger');
      var panels = group.querySelectorAll('.eqx-tabs__panel');

      triggers.forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          var targetId = this.getAttribute('data-tab');

          triggers.forEach(function (t) {
            t.classList.remove('eqx-tabs__trigger--active');
          });
          panels.forEach(function (p) {
            p.classList.remove('eqx-tabs__panel--active');
          });

          this.classList.add('eqx-tabs__trigger--active');
          var targetPanel = group.querySelector(
            '[data-tab-panel="' + targetId + '"]'
          );
          if (targetPanel) {
            targetPanel.classList.add('eqx-tabs__panel--active');
          }
        });
      });
    });
  }

  /* -----------------------------------------------------------------------
     Accordion
     ----------------------------------------------------------------------- */
  function initAccordion() {
    var items = document.querySelectorAll('.eqx-accordion__trigger');
    items.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = this.closest('.eqx-accordion__item');
        var isOpen = item.classList.contains('eqx-accordion__item--open');

        // Close siblings
        var parent = item.closest('.eqx-accordion');
        if (parent) {
          parent.querySelectorAll('.eqx-accordion__item--open').forEach(function (openItem) {
            openItem.classList.remove('eqx-accordion__item--open');
          });
        }

        if (!isOpen) {
          item.classList.add('eqx-accordion__item--open');
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     Video Modal
     ----------------------------------------------------------------------- */
  function initVideoModals() {
    var triggers = document.querySelectorAll('[data-video]');
    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var videoUrl = this.getAttribute('data-video');
        var modal = document.createElement('div');
        modal.className = 'eqx-video-modal';
        modal.style.cssText =
          'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;padding:40px;cursor:pointer;animation:eqx-fadeIn .3s ease';
        modal.innerHTML =
          '<div style="width:100%;max-width:960px;aspect-ratio:16/9;position:relative;" onclick="event.stopPropagation()">' +
          '<iframe src="' +
          videoUrl +
          '?autoplay=1" style="width:100%;height:100%;border:none;border-radius:12px" allow="autoplay;encrypted-media" allowfullscreen></iframe>' +
          '</div>';
        modal.addEventListener('click', function () {
          document.body.removeChild(modal);
        });
        document.body.appendChild(modal);
      });
    });
  }

  /* -----------------------------------------------------------------------
     Scroll Progress Bar
     ----------------------------------------------------------------------- */
  function initScrollProgress() {
    var bar = document.querySelector('.eqx-progress');
    if (!bar) return;

    window.addEventListener(
      'scroll',
      function () {
        var scrollTop = window.scrollY;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var progress = docHeight > 0 ? scrollTop / docHeight : 0;
        bar.style.transform = 'scaleX(' + progress + ')';
      },
      { passive: true }
    );
  }

  /* -----------------------------------------------------------------------
     Sticky Subnav Active State
     ----------------------------------------------------------------------- */
  function initSubnavScroll() {
    var subnav = document.querySelector('.eqx-subnav');
    if (!subnav) return;

    var links = subnav.querySelectorAll('.eqx-subnav__link[href^="#"]');
    if (!links.length) return;

    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) sections.push({ link: link, section: section });
    });

    window.addEventListener(
      'scroll',
      function () {
        var scrollPos = window.scrollY + 120;
        var current = null;

        sections.forEach(function (item) {
          if (item.section.offsetTop <= scrollPos) {
            current = item;
          }
        });

        links.forEach(function (l) {
          l.classList.remove('eqx-subnav__link--active');
        });

        if (current) {
          current.link.classList.add('eqx-subnav__link--active');
        }
      },
      { passive: true }
    );

    // Smooth scroll for anchor links
    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var id = this.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) {
          var offset = subnav.offsetHeight + 20;
          var top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

  /* -----------------------------------------------------------------------
     Parallax (subtle)
     ----------------------------------------------------------------------- */
  function initParallax() {
    var els = document.querySelectorAll('[data-parallax]');
    if (!els.length) return;

    window.addEventListener(
      'scroll',
      function () {
        var scrollY = window.scrollY;
        els.forEach(function (el) {
          var speed = parseFloat(el.getAttribute('data-parallax')) || 0.3;
          var rect = el.getBoundingClientRect();
          var offset = (rect.top + scrollY - window.innerHeight / 2) * speed;
          el.style.transform = 'translateY(' + offset * -0.1 + 'px)';
        });
      },
      { passive: true }
    );
  }

  /* -----------------------------------------------------------------------
     Initialize All
     ----------------------------------------------------------------------- */
  function init() {
    initScrollReveal();
    initCounters();
    initTabs();
    initAccordion();
    initVideoModals();
    initScrollProgress();
    initSubnavScroll();
    initParallax();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
