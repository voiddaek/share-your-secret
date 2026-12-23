const byId = id => document.getElementById(id);
const key = byId('textarea-pk');
const panel = document.querySelector('details');
const page = document.body.dataset.page;

if (page === 'qrcode') {
    try {
        setQrCodeUrlParamValue('qrcode');
    } catch {
        document.querySelector('[role=alert]').textContent = 'Could not display this QR code. Copy the link instead.';
    }
}

if (page === 'encrypt' && location.search) {
    try {
        setUrlParamValue('textarea-pubk');
        panel.open = !byId('textarea-pubk').value.trim();
    } catch {
        document.querySelector('[role=alert]').textContent = 'Check the link or paste the public key above.';
    }
}

function updateKey() {
    byId('button-cp-pk').disabled = !key.value.trim();
    if (panel) panel.querySelector('small').textContent = key.value.trim()
        ? 'Key ready · Keep it private' : 'Use an existing key or generate one below';
}
if (key) updateKey();

document.addEventListener('input', ({target}) => {
    if (target === key) updateKey();
    const scope = target === key ? document : target.closest('section');
    scope.querySelectorAll('.result').forEach(result => {
        result.hidden = true;
        result.querySelector('textarea').value = '';
    });
    scope.querySelectorAll('[role=alert]').forEach(alert => alert.textContent = '');
});

document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', () => copyValueToClipBoard(button.id, button.dataset.copy));
});

function action(id, run, error) {
    const button = byId(id);
    if (!button) return;
    const section = button.closest('section');
    const alert = section.querySelector('[role=alert]');
    const result = section.querySelector('.result');
    button.onclick = async () => {
        alert.textContent = '';
        button.disabled = true;
        result.hidden = true;
        try {
            await run();
            result.hidden = false;
            result.querySelector('textarea').focus();
        } catch {
            alert.textContent = error;
            if (panel) panel.open = true;
        } finally {
            button.disabled = false;
        }
    };
}

action('generateURL', async () => {
    await generateURL('textarea-pk', 'textarea-url', 'qrcode');
    updateKey();
}, 'Check your private key or clear the field to generate a new one.');

action('button-encrypt', async () => {
    if (!byId('textarea-message').value.trim()) throw new Error();
    await encrypt('textarea-pubk', 'textarea-message', 'textarea-encrypted-message');
}, 'Check the recipient’s public key and enter a message.');

action('button-decrypt', () =>
    decrypt('textarea-pk', 'textarea-encrypted-message', 'textarea-decrypted-message'),
    'Check that you have the matching private key and the full encrypted message.');

if (byId('button-qrcode')) byId('button-qrcode').onclick = () => openQrCodeTab('textarea-url');
