if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(() => { /* registro do service worker falhou: a classificação local segue sem cache offline */ }); }
