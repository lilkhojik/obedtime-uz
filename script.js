let currentLang = localStorage.getItem('lang') || 'ru';
let siteData = {};

const fetchContent = async () => {
    try {
        const response = await fetch('/api/content');
        siteData = await response.json();
        renderPage();
    } catch (err) {
        console.error('Error fetching content:', err);
    }
}

const setLanguage = (lang) => {
    currentLang = lang;
    localStorage.setItem('lang', lang);
    renderPage();
}

const escapeHTML = (str) => {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

const renderPage = () => {
    const langData = siteData[currentLang];
    if (!langData) return;

    // Logo & Contacts
    const logoImg = document.getElementById('main-logo');
    if (siteData.logo) {
        logoImg.src = siteData.logo;
        logoImg.style.display = 'block';
    } else {
        logoImg.style.display = 'none';
    }

    document.getElementById('info-address').textContent = siteData.address;
    document.getElementById('info-phone').textContent = siteData.phone;
    document.getElementById('info-phone').href = `tel:${siteData.phone.replace(/[^\d+]/g, '')}`;
    document.getElementById('info-email').textContent = siteData.email;
    document.getElementById('info-hours').textContent = siteData.hours;
    document.getElementById('map-iframe').src = siteData.mapUrl;

    // Nav
    const navLinks = document.getElementById('nav-links');
    const ids = ['#home', '#about', '#features', '#services', '#menu', '#location', '#contact'];
    navLinks.innerHTML = (langData.nav || []).map((text, i) => `<li><a href="${ids[i]}">${escapeHTML(text)}</a></li>`).join('');

    // Hero
    document.getElementById('hero-title').textContent = langData.hero.title;
    document.getElementById('hero-desc').textContent = langData.hero.description;
    document.getElementById('hero-btn').textContent = langData.contact.submit;
    if (siteData.heroBg) {
        document.querySelector('.hero').style.background = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url('${siteData.heroBg}') no-repeat center center/cover`;
    }

    // About
    document.getElementById('about-title').textContent = langData.about.title;
    document.getElementById('about-text1').textContent = langData.about.text1;
    document.getElementById('about-text2').textContent = langData.about.text2;

    // Features
    const fTitle = document.getElementById('features-title');
    if (fTitle) fTitle.textContent = langData.featuresTitle || '';
    const featuresGrid = document.getElementById('features-grid');
    if (featuresGrid && langData.features) {
        featuresGrid.innerHTML = langData.features.map(f => `
            <div class="feature-item">
                <span class="icon">${escapeHTML(f.icon)}</span>
                <h3>${escapeHTML(f.title)}</h3>
                <p>${escapeHTML(f.desc)}</p>
            </div>
        `).join('');
    }

    // Stats
    const statsContainer = document.getElementById('stats-container');
    if (statsContainer && langData.stats) {
        statsContainer.innerHTML = langData.stats.map(stat => `
            <div class="stat-item">
                <h3>${escapeHTML(stat.value)}</h3>
                <p>${escapeHTML(stat.label)}</p>
            </div>
        `).join('');
    }

    // Services
    const sTitle = document.getElementById('services-title');
    if (sTitle) sTitle.textContent = langData.nav[3] || '';
    const servicesGrid = document.getElementById('services-grid');
    if (servicesGrid && langData.services) {
        servicesGrid.innerHTML = langData.services.map(service => `
            <div class="service-card">
                <div class="icon">${escapeHTML(service.icon)}</div>
                <h3>${escapeHTML(service.title)}</h3>
                <p>${escapeHTML(service.desc || service.description)}</p>
            </div>
        `).join('');
    }

    // Dishes (Menu)
    const mTitle = document.getElementById('menu-title');
    if (mTitle) mTitle.textContent = langData.dishesTitle || '';
    const dishesGrid = document.getElementById('dishes-grid');
    if (dishesGrid && langData.dishes) {
        dishesGrid.innerHTML = langData.dishes.map(dish => `
            <div class="dish-card">
                <img src="${dish.img}" alt="${escapeHTML(dish.name)}">
                <div class="dish-info">
                    <h3>${escapeHTML(dish.name)}</h3>
                    <p>${escapeHTML(dish.desc)}</p>
                </div>
            </div>
        `).join('');
    }

    // Location
    const lTitle = document.getElementById('location-title');
    if (lTitle) lTitle.textContent = langData.nav[5] || '';

    // Contact Form
    document.getElementById('contact-title').textContent = langData.contact.title;
    document.getElementById('form-name').placeholder = langData.contact.namePlace;
    document.getElementById('form-email').placeholder = langData.contact.emailPlace;
    document.getElementById('form-message').placeholder = langData.contact.msgPlace;
    document.getElementById('form-submit').textContent = langData.contact.submit;

    // Footer
    const footerRights = document.getElementById('footer-rights');
    if (footerRights) footerRights.textContent = langData.footerRights || '';
}

const handleForm = () => {
    const form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const message = document.getElementById('form-message').value;

            try {
                const response = await fetch('/api/leads', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message })
                });
                if (response.ok) {
                    const successMsg = currentLang === 'ru' ? 'Спасибо! Ваша заявка принята.' : (currentLang === 'uz' ? 'Rahmat! Arizangiz qabul qilindi.' : 'Thank you! Your request has been received.');
                    alert(successMsg);
                    form.reset();
                }
            } catch (err) {
                console.error(err);
            }
        });
    }
}

const navSlide = () => {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav-links');
    if (burger && nav) {
        burger.onclick = () => {
            nav.classList.toggle('nav-active');
            burger.classList.toggle('toggle');
        };
    }
}

const init = () => {
    fetchContent();
    navSlide();
    handleForm();
}

init();
