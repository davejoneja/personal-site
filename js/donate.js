const tipOptions = document.querySelector('.tip-options');
const directLink = document.getElementById('paypal-direct');
const hostedButtonId = 'GC6BXQRYUWT5Y';
const container = document.getElementById('paypal-container-' + hostedButtonId);

function connectPresets(amount) {
    const buttons = Array.from(tipOptions.querySelectorAll('button'));
    const custom = tipOptions.querySelector('[value=""]');

    function showSelection(selected) {
        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(button === selected));
        }
    }

    // Use PayPal's own input so checkout and the visible amount stay in sync.
    amount.inputMode = 'decimal';
    amount.placeholder = '0.00';
    amount.addEventListener('input', () => {
        const preset = buttons.find(button => button.value && Number(button.value) === amount.valueAsNumber);
        showSelection(preset || custom);
    });

    for (const button of buttons) {
        button.addEventListener('click', () => {
            amount.value = button.value;
            amount.dispatchEvent(new Event('input', { bubbles: true }));
            if (button === custom) {
                amount.focus();
            } else {
                amount.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }
    tipOptions.hidden = false;
}

async function renderCheckout() {
    if (!window.paypal?.HostedButtons) return;
    try {
        await paypal.HostedButtons({ hostedButtonId }).render('#' + container.id);
        const amount = container.querySelector('input#amount');
        if (amount) {
            connectPresets(amount);
            directLink.hidden = true;
        }
    } catch {
        // The hosted payment link still works if the embedded checkout is blocked.
        container.hidden = true;
        tipOptions.hidden = true;
        directLink.hidden = false;
    }
}

renderCheckout();
