import { createLand, size } from './land.js';

const $ = (selector) => document.querySelector(selector);
const plan = $('#plan');
const boxes = [...plan.querySelectorAll('input')];
const go = $('#go');
const gb = (n) => `${n.toFixed(1)} GB`;

let state = 'scanning';
const found = new Set();
const chosen = () => boxes.filter((box) => box.checked).map((box) => box.value);

const land = createLand($('#ground'), $('#sky'), {
    onFound(job) {
        if (job) found.add(job); else { state = 'ready'; found.add('maintenance'); }
        show();
    },
    onPick(job) {
        if (state !== 'ready') return;
        const box = boxes.find((b) => b.value === job);
        box.checked = !box.checked;
        show();
    },
    onPoint: point,
    wood: () => innerWidth - $('#plan').getBoundingClientRect().left + 34
});

function show() {
    const total = chosen().reduce((sum, job) => sum + size(job), 0);
    land.pick(chosen());
    plan.dataset.state = state;
    for (const box of boxes) {
        box.disabled = state !== 'ready';
        box.closest('label').classList.toggle('is-found', found.has(box.value));
    }
    $('#says').textContent = { scanning: 'Eagle is looking. Nothing changes yet.', ready: 'Suggested items are ticked. The rest is up to you.', done: 'Your photos, documents and passwords were never touched.' }[state];
    $('#plan h2').textContent = { scanning: 'Scanning', ready: 'Review the plan', done: `${gb(cleaned)} cleaned` }[state];
    go.disabled = state === 'scanning' || (state === 'ready' && !chosen().length);
    go.textContent = state === 'done' ? 'Scan again' : state === 'scanning' ? 'Scanning' : total ? `Clean ${gb(total)}` : 'Run the selected items';
}

let cleaned = 0;
go.addEventListener('click', () => {
    if (state === 'ready') {
        const jobs = chosen();
        cleaned = jobs.reduce((sum, job) => sum + size(job), 0);
        land.clear(jobs);
        // On a phone the plan is below the fields, so the page goes back up to show what changed.
        if (innerWidth <= 760) $('#land').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        state = 'done';
        show();
    } else if (state === 'done') {
        found.clear();
        state = 'scanning';
        show();
        land.scan();
    }
});
plan.addEventListener('change', show);

const tip = $('#tip');
let hiding = 0;
function point(field, event) {
    clearTimeout(hiding);
    tip.hidden = !field;
    if (!field) return;
    const says = field.free ? 'Empty' : field.cleared ? 'Cleaned' : field.safe ? 'Eagle leaves this alone' : field.job && field.found ? 'Can be cleaned' : 'Yours';
    tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: field.name || field.folder }), ` ${gb(field.gb)}. ${says}.`);
    const map = $('#land').getBoundingClientRect();
    tip.style.left = `${Math.min(Math.max(event.clientX - map.left, 8 + tip.offsetWidth / 2), map.width - 8 - tip.offsetWidth / 2)}px`;
    tip.style.top = `${Math.max(event.clientY - map.top - 16, tip.offsetHeight + 6)}px`;
    if (event.pointerType !== 'mouse') hiding = setTimeout(() => { tip.hidden = true; }, 2600);
}

show();
setTimeout(() => land.scan(), 350);
