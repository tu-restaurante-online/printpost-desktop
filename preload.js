// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    getConfig: () => ipcRenderer.invoke('config:get'),
    setConfig: (partial) => ipcRenderer.invoke('config:set', partial),
    getPrinters: () => ipcRenderer.invoke('printers:list'),
    getUsbDevices: () => ipcRenderer.invoke('usb:list'),
    getVersion: () => ipcRenderer.invoke('app:version'),
});

window.addEventListener('DOMContentLoaded', () => {
    const replaceText = (selector, text) => {
        const element = document.getElementById(selector);
        if (element) element.innerText = text;
    };
    for (const dependency of ['chrome', 'node', 'electron']) {
        replaceText(`${dependency}-version`, process.versions[dependency]);
    }

    // Versión de la app (package.json) en el título de la ventana y el encabezado
    ipcRenderer.invoke('app:version').then((version) => {
        document.title = `PrintPost v${version}`;
        replaceText('app-version', `v${version}`);
        // Pie: versión + fecha del build (o "dev" en `npm start`)
        ipcRenderer.invoke('app:build').then((build) => {
            replaceText('app-build', `v${version} · build ${build}`);
        });
    });
});
