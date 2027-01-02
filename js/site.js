const drawer = document.getElementById('drawer');
const menuButton = document.getElementById('open-menu');

menuButton.addEventListener('click', () => {
    drawer.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
});

drawer.addEventListener('click', (event) => {
    const outside = event.clientX < drawer.getBoundingClientRect().left;
    if (outside || event.target.closest('button, a')) {
        drawer.close();
    }
});

drawer.addEventListener('close', () => {
    menuButton.setAttribute('aria-expanded', 'false');
});

const portfolio = document.getElementById('portfolio');
if (portfolio) {
    const sections = portfolio.querySelectorAll(':scope > section');
    const links = drawer.querySelectorAll('nav a');
    const footer = document.getElementById('contact');

    function showSection() {
        const target = document.getElementById(location.hash.slice(1));
        const section = target?.closest('#portfolio > section') || document.getElementById('about');
        for (const panel of sections) panel.hidden = panel !== section;
        for (const link of links) {
            if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        }
        footer.hidden = section.id === 'resume';
        if (section.id === 'resume') showResume();
        if (target && section.contains(target) && target !== section) {
            target.scrollIntoView();
        } else {
            window.scrollTo(0, 0);
        }
    }

    window.addEventListener('hashchange', showSection);
    showSection();
}

const viewer = document.getElementById('viewer');
if (viewer) {
    const fullImage = viewer.querySelector('img');
    for (const button of document.querySelectorAll('figure button')) {
        button.addEventListener('click', () => {
            const image = button.querySelector('img');
            fullImage.src = image.src;
            fullImage.alt = image.alt;
            viewer.showModal();
        });
    }
    viewer.addEventListener('click', () => viewer.close());
}
