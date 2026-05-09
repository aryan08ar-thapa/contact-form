// ── BG lines ────────────────────────────────────────────────────
const bl = document.getElementById('bg-lines');
for(let i=0;i<12;i++){
  const l=document.createElement('div');
  l.className='bg-line';
  l.style.cssText=`left:${(i+1)*8}%;height:${60+Math.random()*40}%;top:${Math.random()*40}%;animation-delay:${i*.6}s;animation-duration:${7+Math.random()*5}s`;
  bl.appendChild(l);
}

// ── Validation helpers ──────────────────────────────────────────
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isPhone = v => !v || /^[\d\s\-\+\(\)]{7,15}$/.test(v);

function setValid(id){ document.getElementById('f-'+id).className='field valid'; }
function setInvalid(id){ document.getElementById('f-'+id).className='field invalid'; }
function setNeutral(id){ document.getElementById('f-'+id).className='field'; }

// ── Progress tracker ────────────────────────────────────────────
const REQUIRED = ['name','email','service','budget','msg','terms'];
let termsChecked = false, budgetVal = '', ratingVal = 0;

function updateProgress(){
  const vals = {
    name:  document.getElementById('inp-name').value.trim().length >= 2,
    email: isEmail(document.getElementById('inp-email').value.trim()),
    service: !!document.getElementById('inp-service').value,
    budget: !!budgetVal,
    msg: document.getElementById('inp-msg').value.trim().length >= 20,
    terms: termsChecked,
  };
  const done = REQUIRED.filter(k=>vals[k]).length;
  REQUIRED.forEach((k,i)=>{
    document.getElementById('seg'+(i+1)).classList.toggle('filled', vals[k]);
  });
  document.getElementById('prog-label').textContent = done+' / 6 fields';
}

// ── Live validation ─────────────────────────────────────────────
function bindLive(inputId, fieldId, validator){
  const el = document.getElementById(inputId);
  el.addEventListener('input',()=>{
    const v = el.value.trim();
    if(!v){ setNeutral(fieldId); }
    else if(validator(v)){ setValid(fieldId); }
    else { setInvalid(fieldId); }
    updateProgress();
  });
  el.addEventListener('blur',()=>{
    const v = el.value.trim();
    if(v && !validator(v)) setInvalid(fieldId);
    else if(v) setValid(fieldId);
  });
}
bindLive('inp-name','name', v=>v.length>=2 && /^[a-zA-Z\s'\-]+$/.test(v));
bindLive('inp-email','email', isEmail);
bindLive('inp-phone','phone', isPhone);

// Phone: numbers only
document.getElementById('inp-phone').addEventListener('keypress', e=>{
  if(!/[\d\s\-\+\(\)]/.test(e.key)) e.preventDefault();
});

document.getElementById('inp-service').addEventListener('change',()=>{
  if(document.getElementById('inp-service').value) setValid('service');
  updateProgress();
});

// ── Textarea char count ─────────────────────────────────────────
const msgEl = document.getElementById('inp-msg');
const countEl = document.getElementById('char-count');
msgEl.addEventListener('input',()=>{
  const len=msgEl.value.length;
  countEl.textContent=len+' / 500';
  countEl.className='char-count'+(len>450?' warn':'')+(len>=500?' over':'');
  if(len>=20) setValid('msg'); else if(len>0) setInvalid('msg'); else setNeutral('msg');
  updateProgress();
});

// ── Budget selector ─────────────────────────────────────────────
document.querySelectorAll('.budget-opt').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.budget-opt').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    budgetVal = btn.dataset.val;
    document.getElementById('inp-budget').value=budgetVal;
    document.getElementById('f-budget').className='field valid';
    updateProgress();
    // ripple
    const r=document.createElement('span');
    r.className='btn-ripple';
    r.style.cssText=`width:60px;height:60px;left:${btn.offsetWidth/2-30}px;top:${btn.offsetHeight/2-30}px`;
    btn.appendChild(r); setTimeout(()=>r.remove(),600);
  });
});

// ── Star rating ─────────────────────────────────────────────────
const stars=document.querySelectorAll('.star');
stars.forEach(s=>{
  s.addEventListener('mouseenter',()=>{
    const v=+s.dataset.val;
    stars.forEach(st=>st.classList.toggle('hover',+st.dataset.val<=v));
  });
  s.addEventListener('mouseleave',()=>{
    stars.forEach(st=>st.classList.remove('hover'));
    const sel=+document.getElementById('inp-rating').value||0;
    stars.forEach(st=>st.classList.toggle('active',+st.dataset.val<=sel));
  });
  s.addEventListener('click',()=>{
    ratingVal=+s.dataset.val;
    document.getElementById('inp-rating').value=ratingVal;
    stars.forEach(st=>st.classList.toggle('active',+st.dataset.val<=ratingVal));
  });
});

// ── Checkbox ────────────────────────────────────────────────────
function toggleCheck(){
  termsChecked=!termsChecked;
  const box=document.getElementById('terms-box');
  box.classList.toggle('checked',termsChecked);
  box.innerHTML=termsChecked?`<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`:'';
  if(termsChecked) document.getElementById('err-terms').style.display='none';
  updateProgress();
}

// ── Submit ───────────────────────────────────────────────────────
document.getElementById('contact-form').addEventListener('submit', async e=>{
  e.preventDefault();
  const name=document.getElementById('inp-name').value.trim();
  const email=document.getElementById('inp-email').value.trim();
  const phone=document.getElementById('inp-phone').value.trim();
  const service=document.getElementById('inp-service').value;
  const msg=document.getElementById('inp-msg').value.trim();
  let ok=true;

  if(!name||name.length<2||!/^[a-zA-Z\s'\-]+$/.test(name)){ setInvalid('name'); ok=false; }
  else setValid('name');

  if(!isEmail(email)){ setInvalid('email'); ok=false; }
  else setValid('email');

  if(phone && !isPhone(phone)){ setInvalid('phone'); ok=false; }

  if(!service){ setInvalid('service'); ok=false; }
  else setValid('service');

  if(!budgetVal){
    document.getElementById('f-budget').className='field no-icon invalid';
    document.getElementById('err-budget').style.display='flex'; ok=false;
  }

  if(msg.length<20){ setInvalid('msg'); ok=false; }
  else setValid('msg');

  if(!termsChecked){
    document.getElementById('err-terms').style.display='flex'; ok=false;
  }

  if(!ok){
    // Shake the button
    const btn=document.getElementById('submit-btn');
    btn.style.animation='shake .35s ease';
    setTimeout(()=>btn.style.animation='',400);
    // Scroll to first error
    const firstErr=document.querySelector('.field.invalid');
    if(firstErr) firstErr.scrollIntoView({behavior:'smooth',block:'center'});
    return;
  }

  // Loading state
  const btn=document.getElementById('submit-btn');
  document.getElementById('btn-text').style.display='none';
  document.getElementById('btn-arrow').style.display='none';
  document.getElementById('btn-loader').style.display='block';
  btn.disabled=true;

  // Simulate API call
  await new Promise(r=>setTimeout(r,1800));

  // Show success
  document.getElementById('success-screen').style.display='flex';
});

// ── Ripple on submit btn ─────────────────────────────────────────
document.getElementById('submit-btn').addEventListener('click', function(e){
  const r=document.createElement('span');
  const rect=this.getBoundingClientRect();
  r.className='btn-ripple';
  const size=Math.max(rect.width,rect.height)*2;
  r.style.cssText=`width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  this.appendChild(r); setTimeout(()=>r.remove(),600);
});

// ── Reset ────────────────────────────────────────────────────────
function resetForm(){
  document.getElementById('contact-form').reset();
  document.getElementById('success-screen').style.display='none';
  document.getElementById('btn-text').style.display='';
  document.getElementById('btn-arrow').style.display='';
  document.getElementById('btn-loader').style.display='none';
  document.getElementById('submit-btn').disabled=false;
  budgetVal=''; ratingVal=0; termsChecked=false;
  document.querySelectorAll('.budget-opt').forEach(b=>b.classList.remove('selected'));
  document.querySelectorAll('.star').forEach(s=>s.classList.remove('active','hover'));
  document.getElementById('terms-box').className='check-box';
  document.getElementById('terms-box').innerHTML='';
  document.getElementById('char-count').textContent='0 / 500';
  document.querySelectorAll('.field').forEach(f=>f.className=f.className.replace('valid','').replace('invalid','').trim());
  REQUIRED.forEach((_,i)=>document.getElementById('seg'+(i+1)).classList.remove('filled'));
  document.getElementById('prog-label').textContent='0 / 6 fields';
}

// Init
updateProgress();