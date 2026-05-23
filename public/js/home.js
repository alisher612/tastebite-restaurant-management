  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('slide-in');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.slide-left, .slide-right, .slide-up').forEach(el => {
    observer.observe(el);
  });

