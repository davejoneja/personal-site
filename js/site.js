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

function redirectLegacyAbout() {
    // Keep links to the former homepage biography working.
    if (location.hash === '#about' && !document.getElementById('about')) {
        location.replace('about.html');
    }
}

window.addEventListener('hashchange', redirectLegacyAbout);
redirectLegacyAbout();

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
