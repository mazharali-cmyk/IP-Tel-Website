(() => {
  'use strict';
  const finder = document.getElementById('finder-form');
  const choices = {
    unified: ['Unified Communications','unified-communications.html'],
    cloud: ['Cloud Communications','cloud-communications.html'],
    engagement: ['Customer Engagement','customer-engagement.html'],
    contact: ['Cloud Contact Centre','cloud-contact-centre.html'],
    recording: ['Recording','recording.html'],
    consultancy: ['Consultancy','consultancy.html']
  };
  const enquiryURL = (intent, topic) => 'contact.html?' + new URLSearchParams({intent, topic}).toString() + '#enquiry';
  if (finder) finder.addEventListener('submit', event => {
    event.preventDefault();
    const size = document.getElementById('finder-size');
    const deployment = document.getElementById('finder-deployment');
    const recording = document.getElementById('finder-recording');
    const selected = [deployment.value === 'cloud' ? 'cloud' : 'unified'];
    if (deployment.value === 'hybrid') selected.push('cloud');
    if (recording.value === 'yes') {
      selected.push('recording');
      selected.push(deployment.value === 'onprem' ? 'engagement' : 'contact');
    }
    if (size.value === 'large' || deployment.value === 'hybrid') selected.push('consultancy');
    const result = document.getElementById('finder-result');
    result.replaceChildren();
    const heading = document.createElement('h4'); heading.textContent = 'Your recommended starting point';
    const explanation = document.createElement('p'); explanation.textContent = (size.value === 'large' ? 'For a larger rollout, plan integration and migration in phases. ' : '') + (deployment.value === 'cloud' ? 'Start with flexible cloud communications.' : deployment.value === 'onprem' ? 'Start with unified communications within your own infrastructure.' : 'Compare cloud and on-premises options during discovery.') + (recording.value === 'yes' ? ' Include recording and validate access, retention and consent requirements.' : '');
    const links = document.createElement('div'); links.className = 'stack-links';
    [...new Set(selected)].forEach(key => {const a = document.createElement('a'); a.href = choices[key][1]; a.textContent=choices[key][0]; links.append(a);});
    const link = document.createElement('a'); link.className='more'; link.textContent='Discuss this recommendation →'; link.href=enquiryURL('discovery', 'Solution finder: ' + size.selectedOptions[0].textContent + '; ' + deployment.selectedOptions[0].textContent + '; recording: ' + recording.selectedOptions[0].textContent + '. Recommended: ' + [...new Set(selected)].map(key=>choices[key][0]).join(', '));
    result.append(heading,explanation,links,link); result.hidden=false;
  });
  const tabs = Array.from(document.querySelectorAll('.industry-tablist [role=tab]'));
  function activateTab(tab, focus) {
    tabs.forEach(t => {
      const active = t === tab; t.setAttribute('aria-selected',String(active)); t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab,false));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index+1)%tabs.length;
      else if (event.key === 'ArrowLeft') next = (index-1+tabs.length)%tabs.length;
      else if (event.key === 'Home') next=0;
      else if (event.key === 'End') next=tabs.length-1;
      if (next !== undefined) {event.preventDefault(); activateTab(tabs[next],true);}
    });
  });
  const tco = document.getElementById('tco-form');
  if (tco) {
    const el = id => document.getElementById('tco-'+id);
    const money = amount => 'PKR ' + Math.round(amount).toLocaleString('en-PK');
    function calculate() {
      const ids = ['seats','years','setup','maintenance','cloudsetup','monthly'];
      const fields = ids.map(id=>el(id));
      const valid = fields.every(field=>field.value!=='' && field.validity.valid && Number.isFinite(Number(field.value)));
      if (!valid) {
        el('onprem-total').textContent = '—'; el('cloud-total').textContent = '—';
        el('onprem-bar').style.width='0'; el('cloud-bar').style.width='0'; el('difference').textContent='Enter valid, non-negative cost assumptions and at least one seat.'; el('quote').href=enquiryURL('quote','TCO comparison'); return;
      }
      const [seats,years,setup,maint,cloudsetup,monthly] = fields.map(field=>Number(field.value));
      const onprem = setup + maint*years;
      const cloud = cloudsetup + seats*monthly*12*years;
      const max = Math.max(onprem,cloud,1);
      el('period').textContent = years + (years===1?' year':' years');
      el('onprem-total').textContent=money(onprem);
      el('cloud-total').textContent=money(cloud);
      el('onprem-bar').style.width=(onprem/max*100)+'%'; el('cloud-bar').style.width=(cloud/max*100)+'%';
      const diff = Math.round(Math.abs(onprem-cloud));
      el('difference').textContent = diff===0 ? 'Estimated cost is the same for both options.' : (onprem<cloud?'On-premises':'Cloud / hybrid') + ' is estimated to cost ' + money(diff) + ' less.';
      el('quote').href=enquiryURL('quote', 'TCO estimate: '+seats+' seats over '+years+' years; estimated on-premises '+money(onprem)+'; cloud/hybrid '+money(cloud)+'. Please provide a tailored quote.');
    }
    tco.addEventListener('input', calculate); tco.addEventListener('change',calculate); tco.addEventListener('submit',e=>e.preventDefault()); calculate();
  }
  const enquiry = document.getElementById('enquiry');
  if (enquiry) {
    const params = new URLSearchParams(location.search);
    const intent = params.get('intent');
    const topic = params.get('topic');
    if (intent === 'discovery' || intent === 'quote') {
      const heading = document.getElementById('enquiry-heading');
      heading.textContent = intent === 'quote' ? 'Request a Quote' : 'Book a Discovery Call';
      enquiry.querySelector('[type=submit]').textContent = intent === 'quote' ? 'Request Quote →' : 'Request Discovery Call →';
      const message = enquiry.querySelector('[name=message]');
      if (message && !message.value.trim()) message.value = (intent==='quote'?'I would like a tailored quote.':'I would like to arrange a discovery call.') + (topic?'\n\n'+topic.slice(0,1200):'') + '\n\n';
    }
  }
})();
