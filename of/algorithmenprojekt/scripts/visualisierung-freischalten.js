/* Didaktische Freigabe nach M2, analog zu den Tipps nach M1. */
(function () {
    'use strict';
    const form = document.getElementById('python-unlock-form');
    if (!form) return;
    const input = document.getElementById('python-code');
    const message = document.getElementById('python-unlock-message');
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (input.value.trim().toLocaleLowerCase('de-CH') !== 'visualisieren') {
            input.setAttribute('aria-invalid', 'true');
            message.textContent = 'Dieses Stichwort passt noch nicht. Sie erhalten es von der Lehrperson nach Meilenstein 2.';
            return;
        }
        document.getElementById('python-demo-content').hidden = false;
        const frame = document.getElementById('python-demo-frame');
        frame.src = frame.dataset.src;
        form.hidden = true;
        message.textContent = 'Teil 3 ist freigeschaltet. Probieren Sie die Darstellung aus und arbeiten Sie danach im eigenen Notebook weiter.';
    });
    input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
        message.textContent = '';
    });
})();
