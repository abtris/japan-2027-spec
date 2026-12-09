export type QuickDraft = { id: string; date: string; place: string; note: string; photo: File };

type StoredDraft = Omit<QuickDraft, "photo"> & {
  photo: { bytes: ArrayBuffer; name: string; type: string; lastModified: number };
};

const record = "current";

async function withStore<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("japan-2027-quick-draft", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("drafts");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(open.result);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction("drafts", mode);
      transaction.onabort = () => reject(transaction.error ?? new Error("Draft transaction aborted."));
      const request = operation(transaction.objectStore("drafts"));
      transaction.oncomplete = () => resolve(request.result);
    });
  } finally {
    db.close();
  }
}

export async function readQuickDraft(): Promise<QuickDraft | undefined> {
  const saved = await withStore<StoredDraft | undefined>("readonly", (store) => store.get(record));
  if (!saved) return undefined;
  const { bytes, name, type, lastModified } = saved.photo;
  return { ...saved, photo: new File([bytes], name, { type, lastModified }) };
}

export async function writeQuickDraft(draft: QuickDraft) {
  const { photo } = draft;
  const saved: StoredDraft = {
    ...draft,
    photo: { bytes: await photo.arrayBuffer(), name: photo.name, type: photo.type, lastModified: photo.lastModified },
  };
  await withStore("readwrite", (store) => store.put(saved, record));
}

export async function removeQuickDraft() {
  await withStore("readwrite", (store) => store.delete(record));
}
