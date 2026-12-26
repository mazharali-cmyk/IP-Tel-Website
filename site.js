(() => {
  const nav = document.querySelector('nav');
  const mobile = document.querySelector('.mobile');
  const items = [...document.querySelectorAll('.navitem')];
  function closeMenus(except) {
    items.forEach(item => {
      if (item === except) return;
      item.classList.remove('open');
      item.querySelector('button').setAttribute('aria-expanded', 'false');
    });
  }
  function setOpen(item, open) {
    closeMenus(item);
    item.classList.toggle('open', open);
    item.querySelector('button').setAttribute('aria-expanded', String(open));
  }
  items.forEach(item => {
    const button = item.querySelector('button');
    button.addEventListener('click', () => setOpen(item, !item.classList.contains('open')));
  });
  mobile.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    mobile.setAttribute('aria-expanded', String(open));
    if (!open) closeMenus();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.navitem')) closeMenus();
    if (event.target.closest('nav a')) {
      nav.classList.remove('open');
      mobile.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      const open = items.find(item => item.classList.contains('open'));
      closeMenus();
      if (open) open.querySelector('button').focus();
      else {
        nav.classList.remove('open');
        mobile.setAttribute('aria-expanded', 'false');
      }
    }
  });
  if (document.querySelector(".hero")) {
    const slides = [["Connected Communications for Modern Enterprises","IP-Tel Technologies brings communication, customer engagement and technology together to help businesses stay connected.","Connected","Enterprise Communications"],["Transforming Customer Engagement","Explore contact centre solutions that bring customer conversations and service teams together.","Customer","Engagement Solutions"],["Technology Across the Lifecycle","From design and deployment to management and support, IP-Tel helps you plan your next step.","End to End","Technology Services"]];
    const solutions = [["unified-communications","Unified Communications","Connected workplaces","Bring voice, video, messaging and collaboration together for people working across devices and locations."],["customer-engagement","Customer Engagement","Better conversations","Design contact centre experiences that connect each customer interaction with the right team and channel."],["recording","Recording","Quality management","Capture and review customer interactions to support quality management, coaching and business review."],["cloud-communications","Cloud Communications","Cloud communications","Explore cloud contact centre and unified communications options that can adapt as your organization grows."],["cloud-contact-centre","Cloud Contact Centre","Flexible contact centres","Bring routing, reporting and customer interactions together with cloud and hybrid contact centre options."]];
    const dots = [...document.querySelectorAll(".dots button")];
    function showSlide(i) {
      ["#hero-title","#hero-desc","#stat","#substat"].forEach((s,j) => document.querySelector(s).textContent = slides[i][j]);
      dots.forEach((d,j) => { d.classList.toggle("active",i===j); d.setAttribute("aria-pressed",String(i===j)); });
    }
    dots.forEach((d,i) => d.addEventListener("click",() => showSlide(i)));
    document.querySelector(".pause").addEventListener("click",() => {
      const art = document.querySelector(".hero-emblem"); art.classList.remove("replay"); void art.getBoundingClientRect(); art.classList.add("replay");
    });
    const tabs = [...document.querySelectorAll("[data-solution]")];
    function selectSolution(i) {
      const s=solutions[i]; document.querySelector("#ftag").textContent=s[2]; document.querySelector("#ftitle").textContent=s[1]; document.querySelector("#fdesc").textContent=s[3];
      document.querySelector("#flink").href=s[0]+".html"; document.querySelector("#fart").style.backgroundImage="url(concept-"+i+".svg)";
      tabs.forEach((t,j) => {t.classList.toggle("active",i===j);t.setAttribute("aria-pressed",String(i===j));});
    }
    tabs.forEach((t,i) => t.addEventListener("click",() => selectSolution(i))); selectSolution(0); showSlide(0);
  }
  document.querySelectorAll('form[data-kind]').forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.reportValidity()) return;
      event.preventDefault();
      const fields = new FormData(form);
      fields.set('form-name', form.dataset.kind);
      fields.set('_subject', form.dataset.kind === 'support' ? 'IP-Tel Support Request' : form.dataset.kind === 'careers' ? 'IP-Tel Career Enquiry' : 'IP-Tel Business Enquiry');
      const note = form.querySelector('.formnote');
      if (note) note.textContent = 'Submitting securely…';
      const isStaticHost = location.hostname.endsWith('github.io') || location.hostname.endsWith('pages.dev');
      const endpoint = isStaticHost ? 'https://formsubmit.co/ajax/muhammadmazharali777@gmail.com' : '/';
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' }, body: new URLSearchParams(fields).toString() })
        .then(response => {
          if (!response.ok) throw new Error('Submission failed');
          if (note) note.textContent = 'Thank you. Your request has been submitted successfully.';
          form.reset();
        })
        .catch(() => {
          fetch('https://formsubmit.co/ajax/muhammadmazharali777@gmail.com', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' }, body: new URLSearchParams(fields).toString() })
            .then(response => {
              if (!response.ok) throw new Error('Fallback submission failed');
              if (note) note.textContent = 'Thank you. Your request has been submitted successfully.';
              form.reset();
            })
            .catch(() => { if (note) note.textContent = 'Submission failed. Please email muhammadmazharali777@gmail.com directly.'; });
        });
    });
  });
})();

document.querySelectorAll('.marquee-control').forEach(button=>{
 const band=button.closest('.partner-band');
 button.addEventListener('click',()=>{
  const paused=band.classList.toggle('paused');
  button.textContent=paused?'▶ Resume scrolling':'Ⅱ Pause scrolling';
  button.setAttribute('aria-pressed',String(paused));
 });
});

