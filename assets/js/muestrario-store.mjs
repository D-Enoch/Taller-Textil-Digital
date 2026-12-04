const DATABASE_NAME = 'taller-textil-digital';
const STORE_NAME = 'logos-muestrario';

let databasePromise;

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
          request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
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
    transaction.onerror = () => reject(transaction.error || new Error('No se pudo guardar el muestrario.'));
    transaction.onabort = () => reject(transaction.error || new Error('Se canceló el guardado del muestrario.'));
  });
}

function waitForRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('No se pudieron leer los logos guardados.'));
  });
}

export async function cargarLogosMuestrario() {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const completed = waitForTransaction(transaction);
  const logos = await waitForRequest(transaction.objectStore(STORE_NAME).getAll());
  await completed;
  return logos.sort((a, b) => a.orden - b.orden || a.id - b.id);
}

export async function guardarLogosMuestrario(logos) {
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
