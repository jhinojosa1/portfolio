// Field Note page: a phone that plays sample questions and answers on a loop.
// Answers are copied from the Field Note sample project (j-j web/landing.js) and its OSHA answer bank.
const FN_EXAMPLES = [
  {
    question: 'What roof membrane goes on?',
    answer: '<p>A 60-mil TPO membrane, fully adhered, over 1/2 in. cover board. <span class="fn-chip">A-501 <em>p.7</em></span></p>',
    sheet: '<div class="fn-sheet-title"><span>A-501 · Roof details</span><em>PDF page 7</em></div><p class="is-drawing"><mark>60 MIL TPO MEMBRANE, FULLY ADHERED</mark><br><mark>1/2" COVER BOARD</mark><br>TAPERED POLYISO INSULATION</p>',
  },
  {
    question: 'How do I flash the parapet?',
    answer: '<p>Detail 2 on the roof details sheet shows three things:</p><ol><li>Run the membrane flashing up the wall, fully adhered.</li><li>Fasten a termination bar at 8 in. on center.</li><li>Cap the wall with metal coping on a continuous cleat.</li></ol><p><span class="fn-chip">A-501 <em>p.7</em></span></p>',
    sheet: '<div class="fn-sheet-title"><span>A-501 · Detail 2, parapet flashing</span><em>PDF page 7</em></div><p class="is-drawing"><mark>METAL COPING ON CONTINUOUS CLEAT</mark><br><mark>TERMINATION BAR FASTENED 8" O.C.</mark><br><mark>MEMBRANE FLASHING, FULLY ADHERED</mark></p>',
  },
  {
    question: 'How long is the roof warranty?',
    answer: '<div class="fn-conflict"><p><strong>The documents disagree on the roof warranty.</strong></p><ul><li>The specification says 25 years. <span class="fn-chip">§ 07 54 23 <em>p.212</em></span></li><li>The drawing says 20 years. <span class="fn-chip">A-501 <em>p.7</em></span></li></ul><p>Don’t pick one. Ask the design team which governs before you build.</p></div>',
    sheet: '<div class="fn-sheet-title"><span>§ 07 54 23 · 1.6 Warranty</span><em>PDF page 212</em></div><p>A. Manufacturer warranty shall be <mark>25 years</mark> from Substantial Completion.</p><div class="fn-sheet-title"><span>A-501 · Roof notes</span><em>PDF page 7</em></div><p class="is-drawing">2. ROOF WARRANTY: <mark>20 YEARS</mark>.</p>',
  },
  {
    question: 'How high before I need fall protection?',
    answer: '<p><strong>6 feet</strong> above a lower level. Anyone at an unprotected side or edge 6 feet or more up needs a guardrail, safety net, or personal fall arrest system. <span class="fn-chip">29 CFR 1926.501 <em>(b)(1)</em></span></p>',
    sheet: '<div class="fn-sheet-title"><span>OSHA § 1926.501(b)(1)</span><em>eCFR</em></div><p>Each employee on a walking/working surface with an unprotected side or edge which is <mark>6 feet (1.8 m) or more above a lower level</mark> shall be protected from falling by the use of guardrail systems, safety net systems, or personal fall arrest systems.</p>',
  },
];

document.querySelectorAll('[data-fn-demo]').forEach((phone) => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // keep the static conversation

  const messages = phone.querySelector('[data-fn-messages]');
  const input = phone.querySelector('[data-fn-input]');
  const composer = input.parentElement;
  const placeholder = input.textContent;
  let onScreen = false;
  let hovered = false;

  // Pauses while off screen, in a background tab, or under the pointer.
  const running = () => onScreen && !hovered && !document.hidden;
  const wait = (ms) => new Promise((resolve) => {
    let left = ms;
    const step = 50;
    const tick = () => {
      if (running()) left -= step;
      if (left <= 0) resolve(); else setTimeout(tick, step);
    };
    setTimeout(tick, step);
  });
  const add = (className, html) => {
    const node = document.createElement('div');
    node.className = className;
    node.innerHTML = html;
    messages.append(node);
    messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
    return node;
  };

  new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; }, { threshold: 0.3 }).observe(phone);
  phone.addEventListener('pointerenter', () => { hovered = true; });
  phone.addEventListener('pointerleave', () => { hovered = false; });

  const play = async (example) => {
    messages.classList.add('is-clearing');
    await wait(350);
    messages.replaceChildren();
    messages.classList.remove('is-clearing');
    await wait(500);

    input.textContent = '';
    input.classList.add('is-typing');
    composer.classList.add('has-text');
    for (const character of example.question) {
      input.textContent += character;
      await wait(character === ' ' ? 70 : 45);
    }
    await wait(450);

    input.classList.remove('is-typing');
    input.textContent = placeholder;
    composer.classList.remove('has-text');
    add('fn-user', '').textContent = example.question;
    await wait(400);

    const pending = add('fn-pending', '<i></i><span>Searching 2 documents…</span>');
    await wait(1300);
    pending.querySelector('span').textContent = 'Writing answer…';
    await wait(700);
    pending.remove();

    const answer = add('fn-answer', `<span class="fn-label">Field Note</span>${example.answer}`);
    await wait(1400);
    answer.querySelector('.fn-chip')?.classList.add('is-tapped');
    await wait(400);
    const sheet = add('fn-sheet', example.sheet);
    await wait(250);
    sheet.classList.add('is-marked');
    messages.scrollTo({ top: messages.scrollHeight, behavior: 'smooth' });
    await wait(5200);
  };

  (async () => {
    await wait(800);
    for (let index = 0; ; index = (index + 1) % FN_EXAMPLES.length) {
      await play(FN_EXAMPLES[index]);
    }
  })();
});
