const DATABASE_NAME = 'taller-textil-digital';
const DATABASE_VERSION = 2;
const STORE_NAME = 'logos-ttd-m';
const LEGACY_STORE_NAME = 'logos-muestrario';

let databasePromise;

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          const store = request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
          if (request.result.objectStoreNames.contains(LEGACY_STORE_NAME)) {
            const cursor = request.transaction.objectStore(LEGACY_STORE_NAME).openCursor();
            cursor.onsuccess = () => {
              const record = cursor.result;
              if (!record) return;
              store.put(record.value);
              record.continue();
            };
          }
        }
      };
      request.onsuccess = () => {
        request.result.onversionchange = () => request.result.close();
        resolve(request.result);
      };
      request.onerror = () => reject(request.error || new Error('No se pudo abrir la base de datos de logos.'));
      request.onblocked = () => reject(new Error('La base de datos de logos está bloqueada por otra pestaña.'));
    }).catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

function waitForTransaction(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error('No se pudo guardar TTD-M.'));
    transaction.onabort = () => reject(transaction.error || new Error('Se canceló el guardado de TTD-M.'));
  });
}

function waitForRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudieron leer los logos guardados.'));
  });
}

export async function cargarLogosTTDM() {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const completed = waitForTransaction(transaction);
  const logos = await waitForRequest(transaction.objectStore(STORE_NAME).getAll());
  await completed;
  return logos.sort((a, b) => a.orden - b.orden || a.id - b.id);
}

export async function guardarLogosTTDM(logos) {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readwrite');
  const completed = waitForTransaction(transaction);
  const store = transaction.objectStore(STORE_NAME);
  store.clear();
  logos.forEach((logo, index) => {
    store.put({
      id: index + 1,
      orden: index,
      nombre: logo.nombre,
      blob: logo.blob
    });
  });
  await completed;
}
