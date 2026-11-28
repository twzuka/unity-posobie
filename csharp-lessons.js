document.querySelectorAll('.lesson-trace').forEach(trace => {
  const steps = [...trace.querySelectorAll('.trace-steps > li')];
  const controls = trace.querySelector('.trace-controls');
  const previous = controls.querySelector('.trace-previous');
  const next = controls.querySelector('.trace-next');
  const restart = controls.querySelector('.trace-restart');
  const progress = controls.querySelector('.trace-progress');
  let current = 0;

  function render() {
    steps.forEach((step, index) => {
      step.hidden = index !== current;
    });
    previous.disabled = current === 0;
    next.disabled = current === steps.length - 1;
    restart.disabled = current === 0;
    progress.textContent = `Шаг ${current + 1} из ${steps.length}`;
  }

  function show(index) {
    current = index;
    render();
    steps[current].focus();
  }

  steps.forEach(step => step.tabIndex = -1);
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  restart.addEventListener('click', () => show(0));
  controls.hidden = false;
  render();
});
