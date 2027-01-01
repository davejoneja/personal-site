const types = document.querySelector('.wish-types');
const items = document.querySelectorAll('.wish-list li');

for (const button of types.querySelectorAll('button')) {
    button.addEventListener('click', () => {
        types.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        for (const item of items) {
            item.hidden = button.value !== 'all' && item.dataset.type !== button.value;
        }
    });
}

types.hidden = false;
