(() => {
  'use strict';
  const finder = document.getElementById('finder-form');
  const choices = {
    unified: ['Unified Communications','unified-communications.html'],
    cloud: ['Cloud Communications','cloud-communications.html'],
    recording: ['Call Recording','recording.html'],
    consultancy: ['Consultancy','consultancy.html']
  };
  const enquiryURL = (intent, topic) => 'contact.html?' + new URLSearchParams({intent, topic}).toString() + '#enquiry';
  if (finder) {
    const size = document.getElementById('finder-size');
    const deployment = document.getElementById('finder-deployment');
    const recording = document.getElementById('finder-recording');
    const result = document.getElementById('finder-result');
    const plans = {
      cloud: {name:'Cloud Communications',primary:'cloud',why:'A flexible cloud platform is a starting point for connecting teams across devices and locations.',related:[]},
      onprem: {name:'On-premises Unified Communications',primary:'unified',why:'Start with unified voice, video and messaging designed around your own infrastructure.',related:[]},
      hybrid: {name:'Hybrid Communications Assessment',primary:'consultancy',why:'Compare cloud and on-premises options to decide what to retain, integrate or move.',related:['unified','cloud']}
    };
    const rollout = {
      small:'For 1–50 users, keep rollout and administration simple.',
      medium:'For 51–250 users, plan a pilot, integration and user training.',
      large:'For 251+ users, plan phased migration, integration and support.'
    };
    function make(tag, text, cls) {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    }
    finder.addEventListener('change', () => {
      // Remove the previous result so changed selections never display stale advice.
      result.hidden = true;
      result.replaceChildren();
    });
    finder.addEventListener('submit', event => {
      event.preventDefault();
      const plan = plans[deployment.value];
      const related = [...plan.related];
      if (recording.value === 'yes') related.push('recording');
      if (size.value === 'large' && plan.primary !== 'consultancy') related.push('consultancy');
      const selected = [...new Set([plan.primary,...related])];
      const summary = make('div', '', 'finder-recommendation');
      const label = make('p', 'Recommended starting point', 'finder-result-label');
      const heading = make('h4', plan.name);
      heading.tabIndex = -1;
      const explanation = make('p', plan.why, 'finder-explanation');
      const fit = make('ul', '', 'finder-fit');
      fit.append(make('li', rollout[size.value]));
      if (recording.value === 'yes') fit.append(make('li', 'Include call recording; confirm access, retention and consent requirements.'));
      const serviceLinks = make('div', '', 'stack-links finder-service-links');
      selected.forEach((key,index) => {
        const a = make('a', (index === 0 ? 'Explore ' : '') + choices[key][0] + (index === 0 ? ' →' : ''));
        a.href = choices[key][1];
        serviceLinks.append(a);
      });
      summary.append(label,heading,explanation,fit,serviceLinks);
      const next = make('div', '', 'finder-next');
      next.append(make('h5', 'Next step'), make('p', 'Discuss this recommendation with IP-Tel. Your selections will be pre-filled in the enquiry form.'));
      const cta = make('a', 'Book a Discovery Call', 'pill finder-cta');
      const arrow = make('b','→'); arrow.setAttribute('aria-hidden','true'); cta.append(arrow);
      cta.href = enquiryURL('discovery', 'Solution finder: Team size: ' + size.selectedOptions[0].textContent + '; Deployment: ' + deployment.selectedOptions[0].textContent + '; Call recording: ' + recording.selectedOptions[0].textContent + '. Recommended: ' + plan.name + '. Services to explore: ' + selected.map(key=>choices[key][0]).join(', ') + '.');
      next.append(cta);
      next.append(make('p','This is an initial recommendation; confirm the final scope during discovery.','finder-note'));
      result.replaceChildren(summary,next);
      result.hidden = false;
      heading.focus({preventScroll:true});
      result.scrollIntoView({block:'nearest',behavior:'auto'});
    });
  }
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
    const format = amount => amount.toLocaleString('en-PK',{maximumFractionDigits:2});
    const money = amount => 'PKR ' + format(amount);
    const roundMoney = amount => Math.round(amount*100)/100;
    function clearResult(message) {
      el('onprem-total').textContent = '—'; el('cloud-total').textContent = '—';
      el('onprem-formula').textContent = 'Setup + annual maintenance × years';
      el('cloud-formula').textContent = 'Setup + seats × monthly seat cost × months';
      el('onprem-bar').style.width='0'; el('cloud-bar').style.width='0';
      el('difference').textContent=message;
      el('quote').href=enquiryURL('quote','TCO comparison');
    }
    function calculate() {
      const ids = ['seats','years','setup','maintenance','cloudsetup','monthly'];
      const fields = ids.map(id=>el(id));
      const validity = fields.map(field=>field.value!=='' && field.validity.valid && Number.isFinite(Number(field.value)));
      fields.forEach((field,i)=>field.setAttribute('aria-invalid',String(!validity[i])));
      const [seats,years,setup,maint,cloudsetup,monthly] = fields.map(field=>Number(field.value));
      el('period').textContent = years + (years===1?' year':' years');
      if (!validity.every(Boolean)) {
        clearResult('Enter at least one seat and valid, non-negative costs.'); return;
      }
      const months = 12*years;
      const rawOnprem=setup+maint*years;
      const rawCloud=cloudsetup+seats*monthly*months;
      if (![rawOnprem,rawCloud].every(value=>Number.isSafeInteger(Math.round(value*100)))) {
        clearResult('Enter smaller cost values for an accurate estimate.'); return;
      }
      const onprem = roundMoney(rawOnprem);
      const cloud = roundMoney(rawCloud);
      const max = Math.max(onprem,cloud,1);
      el('onprem-total').textContent=money(onprem);
      el('cloud-total').textContent=money(cloud);
      el('onprem-formula').textContent=money(setup)+' setup + ('+money(maint)+'/year × '+years+(years===1?' year':' years')+')';
      el('cloud-formula').textContent=money(cloudsetup)+' setup + ('+format(seats)+' '+(seats===1?'seat':'seats')+' × '+money(monthly)+'/month × '+months+' months)';
      el('onprem-bar').style.width=(onprem/max*100)+'%';
      el('cloud-bar').style.width=(cloud/max*100)+'%';
      const diff = roundMoney(Math.abs(onprem-cloud));
      el('difference').textContent = diff===0 ? 'Both options have the same estimated cost.' : (onprem<cloud?'On-premises':'Cloud / hybrid') + ' is estimated to cost ' + money(diff) + ' less.';
      el('quote').href=enquiryURL('quote', 'TCO estimate: '+seats+' seats over '+years+' '+(years===1?'year':'years')+'; estimated on-premises '+money(onprem)+'; cloud/hybrid '+money(cloud)+'. Please provide a tailored quote.');
    }
    tco.addEventListener('input', calculate);
    tco.addEventListener('change',calculate);
    tco.addEventListener('reset',()=>requestAnimationFrame(calculate));
    tco.addEventListener('submit',e=>{e.preventDefault();calculate();});
    calculate();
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
