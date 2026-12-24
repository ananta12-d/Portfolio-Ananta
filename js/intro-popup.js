document.addEventListener('DOMContentLoaded', () => {
  const briefing = document.getElementById('intro-modal');
  document.getElementById('nav-intro-btn').addEventListener('click', () => briefing.showModal());

  briefing.querySelectorAll('.intro-close-btn, .intro-backdrop, #intro-explore-btn').forEach(control => {
    control.addEventListener('click', () => briefing.close());
  });
});
