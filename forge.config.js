const { FusesPlugin } = require('@electron-forge/plugin-fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');
const fs = require('node:fs');
const path = require('node:path');

// Fecha y hora del build: la UI la muestra al pie para saber qué instalador tiene un cliente.
// Se escribe antes de empaquetar y se borra después, así `npm start` muestra "dev".
const BUILD_INFO = path.join(__dirname, 'build-info.json');

function localTimestamp(date) {
  const pad = (n) => `${n}`.padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

module.exports = {
  hooks: {
    prePackage: async () => {
      fs.writeFileSync(BUILD_INFO, JSON.stringify({ builtAt: localTimestamp(new Date()) }, null, 2));
    },
    postPackage: async () => {
      fs.rmSync(BUILD_INFO, { force: true });
    },
  },
  packagerConfig: {
    asar: true,
    // Excluir artefactos de desarrollo del build final
    ignore: [
      /^\/\.git/,
      /^\/node_modules\/.cache/,
      /^\/dist\//,
      /^\/ROADMAP\.md$/,
      /^\/CLAUDE\.md$/,
      /^\/README\.md$/,
      /^\/NOTES\.md$/,
      /^\/TODO\.md$/,
      /^\/docs\//,
      /^\/manuales\//,
      /^\/patches\//,
      /^\/forge\.config\.js$/,
    ],
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {},
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin'],
    },
    {
      name: '@electron-forge/maker-deb',
      config: {},
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {},
    },
  ],
  plugins: [
    {
      // Desempaqueta automáticamente módulos nativos (.node) del asar
      // Necesario para escpos-usb (depende de 'usb' nativo)
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {},
    },
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};
