// IndexedDB and Local Storage Helper for SPU ICT Portfolio
const DB_NAME = 'SPU_ICT_PORTFOLIO_DB';
const DB_VERSION = 1;
const STORE_NAME = 'portfolio_store';

class PortfolioStorage {
  constructor() {
    this.db = null;
    this.isReady = this.initDB();
  }

  async initDB() {
    return new Promise((resolve) => {
      if (!window.indexedDB) {
        console.warn('IndexedDB not supported, falling back to localStorage');
        resolve(false);
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve(true);
      };
      request.onerror = (event) => {
        console.warn('IndexedDB error:', event.target.error);
        resolve(false);
      };
    });
  }

  async get(key, fallback = null) {
    await this.isReady;
    if (this.db) {
      return new Promise((resolve) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readonly');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.get(key);
          request.onsuccess = () => {
            resolve(request.result !== undefined ? request.result : fallback);
          };
          request.onerror = () => {
            resolve(fallback);
          };
        } catch (e) {
          console.warn('IndexedDB read failed, trying localStorage', e);
          const val = localStorage.getItem(key);
          resolve(val ? JSON.parse(val) : fallback);
        }
      });
    } else {
      const val = localStorage.getItem(key);
      try {
        return val ? JSON.parse(val) : fallback;
      } catch {
        return val || fallback;
      }
    }
  }

  async set(key, value) {
    await this.isReady;
    if (this.db) {
      return new Promise((resolve, reject) => {
        try {
          const transaction = this.db.transaction([STORE_NAME], 'readwrite');
          const store = transaction.objectStore(STORE_NAME);
          const request = store.put(value, key);
          request.onsuccess = () => resolve(true);
          request.onerror = (e) => {
            console.error('IndexedDB save failed:', e);
            resolve(false);
          };
        } catch (e) {
          console.warn('Fallback saving to localStorage', e);
          try {
            localStorage.setItem(key, JSON.stringify(value));
            resolve(true);
          } catch (err) {
            console.error('LocalStorage write failed:', err);
            resolve(false);
          }
        }
      });
    } else {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.error('LocalStorage write failed:', e);
        return false;
      }
    }
  }

  // Convert File to base64 Data URL
  static readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  }

  // Generate a valid minimal PDF Data URI for pre-loaded certificates
  static generateSampleCertificatePDF(certName, issuerName, recipientName, dateStr) {
    // A clean SVG/HTML printable certificate wrapped in a downloadable data URI / Blob URL
    const svgCert = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" viewBox="0 0 1000 700">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0f172a" />
            <stop offset="50%" stop-color="#1e293b" />
            <stop offset="100%" stop-color="#090d16" />
          </linearGradient>
          <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#2dd4bf" />
          </linearGradient>
        </defs>
        <rect width="1000" height="700" fill="url(#bg)" />
        <rect x="25" y="25" width="950" height="650" fill="none" stroke="url(#gold)" stroke-width="4" rx="16" />
        <rect x="35" y="35" width="930" height="630" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1" rx="12" />
        <circle cx="500" cy="110" r="45" fill="none" stroke="url(#gold)" stroke-width="3" />
        <text x="500" y="122" fill="#38bdf8" font-size="34" font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle">ICT</text>
        <text x="500" y="210" fill="#94a3b8" font-size="18" font-family="Arial, sans-serif" letter-spacing="4" text-anchor="middle">SRIPATUM UNIVERSITY &middot; SCHOOL OF ICT</text>
        <text x="500" y="260" fill="#f8fafc" font-size="36" font-family="Georgia, serif" font-weight="bold" text-anchor="middle">CERTIFICATE OF ACHIEVEMENT</text>
        <text x="500" y="310" fill="#94a3b8" font-size="16" font-family="Arial, sans-serif" text-anchor="middle">PROUDLY PRESENTED TO</text>
        <text x="500" y="375" fill="#2dd4bf" font-size="40" font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle">${recipientName}</text>
        <line x1="280" y1="395" x2="720" y2="395" stroke="#38bdf8" stroke-width="2" />
        <text x="500" y="440" fill="#cbd5e1" font-size="18" font-family="Arial, sans-serif" text-anchor="middle">FOR SUCCESSFULLY ACCOMPLISHING AND DEMONSTRATING PROFICIENCY IN</text>
        <text x="500" y="490" fill="#ffffff" font-size="28" font-family="Arial, sans-serif" font-weight="600" text-anchor="middle">${certName}</text>
        <text x="500" y="535" fill="#94a3b8" font-size="16" font-family="Arial, sans-serif" text-anchor="middle">ISSUED BY: ${issuerName} &middot; DATE: ${dateStr}</text>
        <text x="220" y="625" fill="#64748b" font-size="14" font-family="Arial, sans-serif" text-anchor="middle">VERIFIED CREDENTIAL</text>
        <line x1="140" y1="605" x2="300" y2="605" stroke="#475569" stroke-width="1" />
        <text x="780" y="625" fill="#64748b" font-size="14" font-family="Arial, sans-serif" text-anchor="middle">AUTHORIZED SIGNATURE</text>
        <line x1="700" y1="605" x2="860" y2="605" stroke="#475569" stroke-width="1" />
      </svg>
    `;
    const blob = new Blob([svgCert], { type: 'image/svg+xml' });
    return URL.createObjectURL(blob);
  }
}

const dbStorage = new PortfolioStorage();
