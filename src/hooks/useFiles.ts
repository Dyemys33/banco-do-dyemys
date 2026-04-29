import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "../firebase";
import { FileItem, FileType } from "../types";

function detectType(name: string): FileType {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (
    ["js", "ts", "tsx", "jsx", "py", "java", "c", "cpp", "cs", "go", "rs", "html", "css", "json", "xml", "yaml", "yml", "sh", "sql"].includes(ext)
  )
    return "code";
  if (["txt", "md", "csv", "log", "rtf"].includes(ext)) return "text";
  return "other";
}

export function useFiles() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, "files"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: FileItem[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FileItem, "id">),
        }));
        setFiles(items);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Erro ao carregar arquivos.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const uploadFile = useCallback(async (file: File) => {
    setUploading(true);
    setError(null);
    try {
      const type = detectType(file.name);
      let content: string | undefined;
      let url: string | undefined;

      if (type === "text" || type === "code") {
        content = await file.text();
      } else {
        const storageRef = ref(storage, `files/${Date.now()}_${file.name}`);
        const snap = await uploadBytes(storageRef, file);
        url = await getDownloadURL(snap.ref);
      }

      await addDoc(collection(db, "files"), {
        name: file.name,
        content: content ?? null,
        url: url ?? null,
        type,
        size: file.size,
        createdAt: Date.now(),
        tags: [],
        shared: false,
        shareId: Math.random().toString(36).slice(2),
      });
    } catch (e: any) {
      setError("Erro ao enviar arquivo: " + e.message);
    } finally {
      setUploading(false);
    }
  }, []);

  const createTextFile = useCallback(async (name: string, content: string) => {
    setError(null);
    try {
      const type = detectType(name);
      await addDoc(collection(db, "files"), {
        name,
        content,
        url: null,
        type: type === "other" ? "text" : type,
        size: new Blob([content]).size,
        createdAt: Date.now(),
        tags: [],
        shared: false,
        shareId: Math.random().toString(36).slice(2),
      });
    } catch (e: any) {
      setError("Erro ao criar arquivo: " + e.message);
    }
  }, []);

  const deleteFile = useCallback(async (file: FileItem) => {
    try {
      await deleteDoc(doc(db, "files", file.id));
      if (file.url) {
        try {
          const r = ref(storage, file.url);
          await deleteObject(r);
        } catch {}
      }
    } catch (e: any) {
      setError("Erro ao deletar: " + e.message);
    }
  }, []);

  const updateFileContent = useCallback(async (id: string, content: string) => {
    try {
      await updateDoc(doc(db, "files", id), {
        content,
        size: new Blob([content]).size,
      });
    } catch (e: any) {
      setError("Erro ao salvar: " + e.message);
    }
  }, []);

  const toggleShare = useCallback(async (file: FileItem) => {
    try {
      await updateDoc(doc(db, "files", file.id), { shared: !file.shared });
    } catch (e: any) {
      setError("Erro ao compartilhar: " + e.message);
    }
  }, []);

  return {
    files,
    loading,
    uploading,
    error,
    uploadFile,
    createTextFile,
    deleteFile,
    updateFileContent,
    toggleShare,
  };
}
