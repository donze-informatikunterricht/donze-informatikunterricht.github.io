/* Gemeinsame didaktische Freigabe von Notebook und Visualisierung nach M2. */
(function () {
    'use strict';
    const form = document.getElementById('python-unlock-form');
    if (!form) return;
    const input = document.getElementById('python-code');
    const message = document.getElementById('python-unlock-message');
    const passwords = {
        1: ['binäre suche', 'binary search'],
        2: ['bubble sort'], 3: ['selection sort'], 4: ['insertion sort'],
        5: ['gnome sort'], 6: ['merge sort'], 7: ['quicksort', 'quick sort'],
        8: ['zahlensysteme', 'visualisieren']
    };
    const normalize = value => value.trim().toLocaleLowerCase('de-CH')
        .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
        .replace(/[\s_-]+/g, '');
    const accepted = (passwords[document.body.dataset.project] || []).map(normalize);
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (!accepted.includes(normalize(input.value))) {
            input.setAttribute('aria-invalid', 'true');
            message.textContent = 'Dieses Passwort passt nicht. Verwenden Sie nach Meilenstein 2 den Namen Ihres Algorithmus.';
            return;
        }
        document.getElementById('python-demo-content').hidden = false;
        const frame = document.getElementById('python-demo-frame');
        frame.src = frame.dataset.src;
        form.hidden = true;
        message.textContent = 'Notebook und Visualisierung sind freigeschaltet. Laden Sie das Notebook und das Zusatzmodul in denselben Ordner herunter.';
    });
    input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
        message.textContent = '';
    });
})();
