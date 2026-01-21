
const greeting = document.getElementById('greeting');
const nameInput = document.getElementById('nameInput');
const saveName = document.getElementById('saveName');
const logout = document.getElementById('logout');

const savedName = localStorage.getItem('name');
if (savedName) {
    greeting.textContent = `Привіт, ${savedName}`;
    nameInput.classList.add('hidden');
    saveName.classList.add('hidden');
    logout.classList.remove('hidden');
}

saveName.onclick = () => {
    localStorage.setItem('name', nameInput.value);
    location.reload();
};

logout.onclick = () => {
    localStorage.removeItem('name');
    location.reload();
};

const urlInfo = document.getElementById('urlInfo');
const loc = window.location;
urlInfo.innerHTML = `
<li>href: ${loc.href}</li>
<li>hostname: ${loc.hostname}</li>
<li>pathname: ${loc.pathname}</li>
<li>id: ${new URLSearchParams(loc.search).get('id')}</li>
`;

document.getElementById('factBtn').onclick = async () => {
    const res = await fetch('https://catfact.ninja/fact');
    const data = await res.json();
    document.getElementById('fact').textContent = data.fact;
};

if (!document.cookie.includes('accepted=true')) {
    document.getElementById('cookieBanner').style.display = 'block';
}

document.getElementById('acceptCookies').onclick = () => {
    document.cookie = 'accepted=true; max-age=3600';
    document.getElementById('cookieBanner').style.display = 'none';
};

// GitHub search
document.getElementById('githubBtn').onclick = async () => {
    const username = document.getElementById('githubInput').value;
    const result = document.getElementById('githubResult');

    try {
        const res = await fetch(`https://api.github.com/users/${username}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        result.innerHTML = `
            <img src="${data.avatar_url}" width="80">
            <p>${data.name || 'Без імені'}</p>
        `;
    } catch {
        result.innerHTML = `<p class="error">Користувача не знайдено</p>`;
    }
};

// Filter via URL
const filterButtons = document.querySelectorAll('.filter');
const params = new URLSearchParams(location.search);
const activeFilter = params.get('filter');

filterButtons.forEach(btn => {
    if (btn.dataset.filter === activeFilter) btn.classList.add('active');

    btn.onclick = () => {
        location.search = `?filter=${btn.dataset.filter}`;
    };
});

/***************
 * РІВЕНЬ 3
 ***************/

// SPA
const content = document.getElementById('content');

function render(page) {
    if (page === 'about') content.textContent = 'Про нас';
    else if (page === 'contacts') content.textContent = 'Контакти';
    else content.textContent = 'Головна';
}

document.querySelectorAll('nav a').forEach(link => {
    link.onclick = e => {
        e.preventDefault();
        const page = link.dataset.page;
        history.pushState({ page }, '', link.getAttribute('href'));
        render(page);
    };
});

window.onpopstate = e => {
    render(e.state?.page || 'home');
};

render('home');

const ratesEl = document.getElementById('rates');
const cached = JSON.parse(localStorage.getItem('rates'));

async function loadRates() {
    if (cached && Date.now() - cached.time < 3600000) {
        showRates(cached.data);
        return;
    }

    const res = await fetch('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json');
    const data = await res.json();
    localStorage.setItem('rates', JSON.stringify({ data, time: Date.now() }));
    showRates(data);
}

function showRates(data) {
    ratesEl.innerHTML = '';
    data.slice(0, 5).forEach(r => {
        ratesEl.innerHTML += `<li>${r.cc}: ${r.rate}</li>`;
    });
}

loadRates();

const copyBtn = document.getElementById('copyBtn');
const copyText = document.getElementById('copyText');

if (!navigator.onLine) {
    copyBtn.disabled = true;
    copyBtn.textContent = 'Ви офлайн';
}

copyBtn.onclick = async () => {
    await navigator.clipboard.writeText(copyText.value);
    copyBtn.textContent = 'Скопійовано!';
    setTimeout(() => copyBtn.textContent = 'Копіювати', 2000);
};
