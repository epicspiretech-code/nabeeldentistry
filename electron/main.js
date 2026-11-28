// Electron Main Process
import { app, BrowserWindow, ipcMain, nativeTheme, nativeImage, shell, dialog, session } from 'electron';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
let splashWindow;
let splashCreatedAt = 0;
let backendProcess = null;
let preferredZoom = 1.0;

function loadPreferredZoom() {
  try {
    const file = path.join(app.getPath('userData'), 'ui.json');
    const s = fs.readFileSync(file, 'utf-8');
    const j = JSON.parse(s);
    const v = Number(j?.zoomFactor);
    if (v && v > 0.5 && v < 3) return v;
  } catch {}
  return undefined;
}

function savePreferredZoom(v) {
  try {
    const file = path.join(app.getPath('userData'), 'ui.json');
    const j = { zoomFactor: v };
    fs.writeFileSync(file, JSON.stringify(j));
  } catch {}
}

// Ensure single instance of the app
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  // Another instance is already running; quit this one immediately
  app.quit();
} else {
  // Focus existing window on second instance
  app.on('second-instance', () => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      try { splashWindow.show(); splashWindow.focus(); } catch {}
      return;
    }
    if (mainWindow) {
      try {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      } catch {}
    }
  });

// Preview helper: accept a PDF data URL or base64 string and show it in preview window
ipcMain.handle('print:preview-pdf', async (_event, dataUrlOrBase64) => {
  try {
    let base64 = ''
    if (typeof dataUrlOrBase64 === 'string'){
      const s = dataUrlOrBase64.trim()
      if (s.startsWith('data:')){
        const idx = s.indexOf('base64,')
        base64 = idx !== -1 ? s.substring(idx + 'base64,'.length) : ''
      } else {
        base64 = s
      }
    }
    if (!base64) return { ok: false, error: 'Invalid PDF data' }
    const buf = Buffer.from(base64, 'base64')
    const tmp = path.join(app.getPath('temp'), `preview-${Date.now()}.pdf`)
    fs.writeFileSync(tmp, buf)
    const win = new BrowserWindow({ width: 1000, height: 800, show: true, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } })
    await win.loadURL(pathToFileURL(tmp).toString())
    win.on('closed', () => { try { fs.unlinkSync(tmp) } catch {} })
    return { ok: true, path: tmp }
  } catch (e) {
    return { ok: false, error: e?.message || String(e) }
  }
})
}

const isDev = !app.isPackaged || !!process.env.VITE_DEV_SERVER_URL;

function getAppIcon() {
  try {
    const candidates = [];
    if (isDev) {
      candidates.push(
        path.join(__dirname, '..', 'public', 'pharmacy-icon.ico'),
        path.join(__dirname, '..', 'public', 'pharmacy-icon.png'),
        path.join(__dirname, '..', 'public', 'pharmacy-3d-icon-png-download-11754314.webp')
      );
    } else {
      candidates.push(
        path.join(process.resourcesPath, 'app', 'pharmacy-icon.ico'),
        path.join(process.resourcesPath, 'pharmacy-icon.ico'),
        path.join(__dirname, '..', 'dist', 'pharmacy-icon.ico'),
        path.join(process.resourcesPath, 'app', 'pharmacy-icon.png'),
        path.join(process.resourcesPath, 'pharmacy-icon.png'),
        path.join(__dirname, '..', 'dist', 'pharmacy-icon.png')
      );
    }
    for (const p of candidates) {
      try { if (fs.existsSync(p)) { try { console.log('[electron] icon candidate found:', p); } catch {} return p; } } catch {}
    }
  } catch {}
  return undefined;
}

function getAppIconCandidates() {
  const arr = [];
  try {
    if (isDev) {
      arr.push(
        path.join(__dirname, '..', 'public', 'pharmacy-icon.ico'),
        path.join(__dirname, '..', 'public', 'pharmacy-icon.png'),
        path.join(__dirname, '..', 'public', 'pharmacy-3d-icon-png-download-11754314.webp')
      );
    } else {
      arr.push(
        path.join(process.resourcesPath, 'app', 'pharmacy-icon.ico'),
        path.join(process.resourcesPath, 'pharmacy-icon.ico'),
        path.join(__dirname, '..', 'dist', 'pharmacy-icon.ico'),
        path.join(process.resourcesPath, 'app', 'pharmacy-icon.png'),
        path.join(process.resourcesPath, 'pharmacy-icon.png'),
        path.join(__dirname, '..', 'dist', 'pharmacy-icon.png')
      );
    }
  } catch {}
  return arr;
}

function getAppIconNative() {
  try {
    // Try candidates in order until one decodes
    const candidates = getAppIconCandidates();
    for (const p of candidates) {
      try {
        if (!fs.existsSync(p)) continue;
      } catch { continue; }
      const img = nativeImage.createFromPath(p);
      if (!img.isEmpty()) {
        try { console.log('[electron] Using window icon:', p); } catch {}
        return img;
      }
    }
  } catch {}
  return undefined;
}

function resolveBackendEntry() {
  // In dev, run from project server folder
  if (isDev) {
    return path.join(__dirname, '..', 'server', 'index.js');
  }
  // In production, try realistic locations depending on electron-builder packing
  const candidates = [
    // Preferred: extraResources -> server/dist/server.js (unpacked)
    path.join(process.resourcesPath, 'server', 'dist', 'server.js'),
    path.join(process.resourcesPath, 'app.asar.unpacked', 'server', 'dist', 'server.js'),
    // If resources packed under app
    path.join(process.resourcesPath, 'app', 'server', 'dist', 'server.js'),
    // Legacy index.js fallback
    path.join(process.resourcesPath, 'app.asar.unpacked', 'server', 'index.js'),
    path.join(process.resourcesPath, 'app', 'server', 'index.js'),
    // Dev-like fallback
    path.join(__dirname, '..', 'server', 'dist', 'server.js'),
    path.join(__dirname, '..', 'server', 'index.js'),
  ];
  for (const c of candidates) {
    try { if (fs.existsSync(c)) return c; } catch {}
  }
  // Return the first as a best-effort fallback
  return candidates[0];
}

function startBackend() {
  const entry = resolveBackendEntry();
  const env = { ...process.env };
  // Use 4000 in both dev and production unless overridden
  env.PORT = env.PORT || '4000';

  // Set working directory so dotenv and relative paths work
  const cwd = (function(){
    if (isDev) return path.join(__dirname, '..', 'server');
    // Prefer resources/server (extraResources)
    const resServer = path.join(process.resourcesPath, 'server');
    if (fs.existsSync(resServer)) return resServer;
    const unpacked = path.join(process.resourcesPath, 'app.asar.unpacked', 'server');
    if (fs.existsSync(unpacked)) return unpacked;
    const appServer = path.join(process.resourcesPath, 'app', 'server');
    return appServer;
  })();

  // In production, use Electron binary in Node mode to run the backend script
  // This avoids launching another Electron app instance.
  const nodeExec = process.execPath;
  if (!isDev) env.ELECTRON_RUN_AS_NODE = '1';

  backendProcess = spawn(nodeExec, [entry], {
    env,
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
    cwd,
  });

  // Write backend logs to file for diagnostics in production
  try {
    const logsDir = path.join(app.getPath('userData'), 'logs');
    try { fs.mkdirSync(logsDir, { recursive: true }); } catch {}
    const logFile = path.join(logsDir, 'backend.log');
    const append = (tag, chunk) => {
      try {
        const line = `[${new Date().toISOString()}][${tag}] ${chunk.toString()}`;
        fs.appendFileSync(logFile, line);
      } catch {}
    };
    backendProcess.stdout?.on('data', (d) => append('OUT', d));
    backendProcess.stderr?.on('data', (d) => append('ERR', d));
  } catch {}


  backendProcess.on('error', (err) => {
    console.error('[backend] failed to start:', err);
  });
  backendProcess.on('exit', (code, signal) => {
    console.log('[backend] exited', { code, signal });
  });
}

function waitForBackend(port, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      const req = http.get({ host: '127.0.0.1', port, path: '/health', timeout: 1500 }, (res) => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 500) {
          res.resume();
          return resolve(true);
        }
        res.resume();
        retry();
      });
      req.on('error', retry);
      req.on('timeout', () => { try { req.destroy(); } catch {} retry(); });
      function retry() {
        if (Date.now() - start > timeoutMs) return resolve(false);
        setTimeout(attempt, 500);
      }
    };
    attempt();
  });
}

function waitForFrontend(urlStr, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      try {
        const req = http.get(urlStr, (res) => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 500) {
            res.resume();
            return resolve(true);
          }
          res.resume();
          retry();
        });
        req.on('error', retry);
        req.on('timeout', () => { try { req.destroy(); } catch {} retry(); });
        req.setTimeout(1500);
      } catch {
        retry();
      }
      function retry() {
        if (Date.now() - start > timeoutMs) return resolve(false);
        setTimeout(attempt, 500);
      }
    };
    attempt();
  });
}

function createSplash() {
  // Ensure splash image asset exists at the path referenced by splash.html (../dist/pharmacy-icon.png)
  try {
    const distDir = path.join(__dirname, '..', 'dist');
    const distPng = path.join(distDir, 'pharmacy-icon.png');
    const pubPng = path.join(__dirname, '..', 'public', 'pharmacy-icon.png');
    try { if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true }); } catch {}
    try {
      if (!fs.existsSync(distPng) && fs.existsSync(pubPng)) {
        fs.copyFileSync(pubPng, distPng);
      }
    } catch {}
  } catch {}

  splashWindow = new BrowserWindow({
    width: 520,
    height: 360,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    show: true,
    icon: getAppIconNative(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });
  splashCreatedAt = Date.now();
  try { splashWindow.setAlwaysOnTop(true, 'screen-saver'); splashWindow.show(); splashWindow.focus(); } catch {}
  splashWindow.loadFile(path.join(__dirname, 'splash.html'));
}

// Ensure the splash stays visible for at least 5 seconds when ELECTRON_SHOW_SPLASH=1 in dev
function closeSplashWithMinDelay() {
  try {
    if (!splashWindow || splashWindow.isDestroyed()) return;
    const wantMinMs = isDev ? 2000 : 0;
    const created = splashCreatedAt || Date.now();
    const elapsed = Date.now() - created;
    const remaining = Math.max(0, wantMinMs - elapsed);
    if (remaining > 0) {
      setTimeout(() => {
        try { if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close(); } catch {}
      }, remaining);
    } else {
      try { splashWindow.close(); } catch {}
    }
  } catch {}
}

async function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    show: false,
    icon: getAppIconNative(),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0b1117' : '#ffffff',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      // Enable native window.open so print previews and popups can open safely
      nativeWindowOpen: true,
      zoomFactor: preferredZoom,
    },
  });

  const applyZoom = (z) => {
    preferredZoom = Math.max(0.7, Math.min(1.5, Number(z) || 1));
    try { mainWindow.webContents.setZoomFactor(preferredZoom); } catch {}
    savePreferredZoom(preferredZoom);
  };

  try { applyZoom(preferredZoom); } catch {}

  mainWindow.webContents.on('dom-ready', () => {
    applyZoom(preferredZoom);
  });

  mainWindow.on('ready-to-show', () => {
    // If a splash is present, close it with the enforced delay,
    // then show the main window when the splash has closed.
    if (splashWindow && !splashWindow.isDestroyed()) {
      closeSplashWithMinDelay();
      try {
        splashWindow.once('closed', () => {
          try { mainWindow.show(); mainWindow.focus(); } catch {}
        });
      } catch {
        try { mainWindow.show(); } catch {}
      }
    } else {
      mainWindow.show();
    }
  });

  if (isDev) {
    const base = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173';
    const devURL = new URL('/hospital/login', base).toString();
    await waitForFrontend(devURL, 20000);
    mainWindow.loadURL(devURL);
    // Only open DevTools if explicitly requested
    if (process.env.ELECTRON_DEVTOOLS === '1') {
      mainWindow.webContents.openDevTools({ mode: 'detach' });
    }
  } else {
    const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
    try {
      if (!fs.existsSync(indexPath)) {
        dialog.showErrorBox(
          'Application files missing',
          'The application UI files were not found (dist/index.html is missing).\n\nPlease rebuild the app using "npm run build" then create the installer with "npm run dist:win".'
        );
        // Close splash if visible and quit to avoid blank window hanging
        if (splashWindow && !splashWindow.isDestroyed()) splashWindow.close();
        app.quit();
        return;
      }
    } catch {}
    mainWindow.loadFile(indexPath);
  }

  // Allow app popups (about:blank or same-origin) for print previews; external links go to default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const base = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173';
    const devURL = new URL('/', base).toString();
    const isAppUrl = !url || url === 'about:blank' || url.startsWith('file://') || url.startsWith(devURL);
    if (isAppUrl) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          webPreferences: {
            // Harden child windows
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
          },
        },
      };
    }
    try { if (/^https?:\/\//i.test(url)) shell.openExternal(url); } catch {}
    return { action: 'deny' };
  });

  // Optional hardening: prevent navigation away from app's index except dev URL
  mainWindow.webContents.on('will-navigate', (e, url) => {
    const base = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173';
    const devURL = new URL('/', base).toString();
    const isAppFile = url.startsWith('file://') || url.startsWith(devURL);
    if (!isAppFile) {
      e.preventDefault();
      try { if (/^https?:\/\//i.test(url)) shell.openExternal(url); } catch {}
    }
  });

  // Keyboard: Ctrl+P opens the system print dialog for the current page
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if ((input.control || input.meta) && !input.alt && !input.shift && input.type === 'keyDown' && input.key?.toLowerCase() === 'p') {
      event.preventDefault();
      try {
        mainWindow.webContents.print({ printBackground: true, silent: false });
      } catch (e) {
        console.warn('Print failed from shortcut:', e);
      }
    } else if ((input.control || input.meta) && !input.alt && input.type === 'keyDown') {
      const k = String(input.key || '').toLowerCase();
      if (k === '-' || k === 'subtract') {
        event.preventDefault();
        applyZoom((preferredZoom || 1) - 0.1);
      } else if (k === '=' || k === '+' || k === 'add') {
        event.preventDefault();
        applyZoom((preferredZoom || 1) + 0.1);
      } else if (k === '0') {
        event.preventDefault();
        applyZoom(1.0);
      }
    }
  });

  // Note: do not override window.open so the app can open print previews/popups as intended

  // Handle renderer process gone (Electron >= 22 API) — reload instead of white screen
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('[electron] render-process-gone:', details);
    try {
      if (!mainWindow.isDestroyed()) {
        mainWindow.reload();
      }
    } catch {}
  });

  // Handle unresponsive renderer — reload after logging
  mainWindow.webContents.on('unresponsive', () => {
    console.error('[electron] renderer unresponsive');
  });
}

// IPC: Printing helpers
ipcMain.handle('print:current', async (event, options = {}) => {
  const wc = event?.sender;
  if (!wc) return { ok: false, error: 'No sender' };
  return new Promise((resolve) => {
    try {
      wc.print({ printBackground: true, silent: false, ...options }, (success, failureReason) => {
        if (success) resolve({ ok: true });
        else resolve({ ok: false, error: failureReason || 'Unknown print error' });
      });
    } catch (e) {
      resolve({ ok: false, error: e?.message || String(e) });
    }
  });
});

ipcMain.handle('print:html', async (_event, html, options = {}) => {
  if (typeof html !== 'string' || !html.trim()) return { ok: false, error: 'Invalid HTML' };
  const win = new BrowserWindow({
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  try {
    await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    return await new Promise((resolve) => {
      win.webContents.print({ printBackground: true, silent: false, ...options }, (success, failureReason) => {
        try { win.close(); } catch {}
        if (success) resolve({ ok: true });
        else resolve({ ok: false, error: failureReason || 'Unknown print error' });
      });
    });
  } catch (e) {
    try { win.close(); } catch {}
    return { ok: false, error: e?.message || String(e) };
  }
});

// Preview helper: render provided HTML to PDF and show it in a preview window
ipcMain.handle('print:preview-html', async (_event, html, options = {}) => {
  if (typeof html !== 'string' || !html.trim()) return { ok: false, error: 'Invalid HTML' };
  const tmpDir = app.getPath('temp');
  const pdfPath = path.join(tmpDir, `preview-${Date.now()}.pdf`);
  const win = new BrowserWindow({ show: false, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  try {
    await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
    const data = await win.webContents.printToPDF({ printBackground: true, marginsType: 0, ...options });
    fs.writeFileSync(pdfPath, data);
    try { win.close(); } catch {}
    const pv = new BrowserWindow({ width: 1000, height: 800, show: true, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
    await pv.loadURL(pathToFileURL(pdfPath).toString());
    pv.on('closed', () => { try { fs.unlinkSync(pdfPath) } catch {} });
    return { ok: true, path: pdfPath };
  } catch (e) {
    try { win.close() } catch {}
    return { ok: false, error: e?.message || String(e) };
  }
});

// Preview helper: render current page to PDF and show it in a preview window
ipcMain.handle('print:preview-current', async (event, options = {}) => {
  const sender = event?.sender;
  if (!sender) return { ok: false, error: 'No sender' };
  try {
    const pdfData = await sender.printToPDF({ printBackground: true, marginsType: 0, ...options });
    const tmpDir = app.getPath('temp');
    const file = path.join(tmpDir, `preview-${Date.now()}.pdf`);
    fs.writeFileSync(file, pdfData);
    const win = new BrowserWindow({
      width: 1000,
      height: 800,
      show: true,
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
    });
    await win.loadURL(pathToFileURL(file).toString());
    // Clean up temp file when window closes
    win.on('closed', () => { try { fs.unlinkSync(file); } catch {} });
    return { ok: true, path: file };
  } catch (e) {
    return { ok: false, error: e?.message || String(e) };
  }
});

ipcMain.handle('print:url', async (_event, url, options = {}) => {
  if (typeof url !== 'string' || !url.trim()) return { ok: false, error: 'Invalid URL' };
  const win = new BrowserWindow({
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  try {
    await win.loadURL(url);
    return await new Promise((resolve) => {
      win.webContents.print({ printBackground: true, silent: false, ...options }, (success, failureReason) => {
        try { win.close(); } catch {}
        if (success) resolve({ ok: true });
        else resolve({ ok: false, error: failureReason || 'Unknown print error' });
      });
    });
  } catch (e) {
    try { win.close(); } catch {}
    return { ok: false, error: e?.message || String(e) };
  }
});

app.whenReady().then(async () => {
  // Initialize UI zoom (persisted); default slightly smaller in production
  try {
    const loaded = loadPreferredZoom();
    const num = Number(loaded);
    if (Number.isFinite(num)) {
      preferredZoom = Math.min(0.75, Math.max(0.7, num));
    } else {
      preferredZoom = 0.75;
    }
    try { savePreferredZoom(preferredZoom); } catch {}
  } catch {}
  // Redirect accidental file:///api/* requests to the local backend in Electron prod
  try {
    session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
      try {
        const url = details.url || '';
        if (url.startsWith('file://')) {
          const idx = url.indexOf('/api/');
          if (idx !== -1) {
            const port = Number(process.env.PORT) || 4000;
            const rest = url.substring(idx + '/api'.length); // includes '/...'
            const redirectURL = `http://127.0.0.1:${port}/api${rest}`;
            return callback({ redirectURL });
          }
        }
      } catch {}
      callback({});
    });
  } catch {}

  // In production, start backend automatically. In dev, it's already started by npm script.
  if (!isDev) startBackend();

  // Show splash in production, and also in development to verify UI
  if (true) {
    createSplash();
    // Briefly wait for backend so first screen can login
    const ok = await waitForBackend(Number(process.env.PORT) || 4000, 8000);
    if (!ok) {
      console.warn('[backend] health check timed out; continuing to UI');
    }
  }
  await createMainWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createSplash();
      createMainWindow();
    }
  });

  // Handle renderer process crashes — reload instead of showing a blank white screen
  app.on('renderer-process-crashed', (event, webContents, killed) => {
    console.error('[electron] renderer-process-crashed', { killed });
    try {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.reload();
      }
    } catch {}
  });

  // Handle GPU process crashes
  app.on('gpu-process-crashed', (event, killed) => {
    console.error('[electron] gpu-process-crashed', { killed });
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  try {
    if (backendProcess && !backendProcess.killed) {
      backendProcess.kill(process.platform === 'win32' ? 'SIGTERM' : 'SIGINT');
    }
  } catch (e) {
    // ignore
  }
});

// Optional: allow splash to request closing itself; honor minimum display delay
ipcMain.handle('splash:ready', () => {
  try {
    closeSplashWithMinDelay();
  } catch {}
});
