import { useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { useFiles } from "./hooks/useFiles";
import { FileItem, FileType } from "./types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Search, Upload, Plus, Trash2, Share2, Copy, X, FileText,
  Image, FileCode, File, Download, Edit3, Check,
  Database, Cloud, Loader2,
  Link2, LayoutGrid, List, Sparkles, FolderOpen, StickyNote,
} from "lucide-react";

/* ─── helpers ─────────────────────────────────────── */
function formatBytes(b: number) {
  if (b < 1024) return b + " B";
  if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
  return (b / (1024 * 1024)).toFixed(2) + " MB";
}

function typeColor(t: FileType) {
  switch (t) {
    case "image": return "from-pink-500 to-rose-600";
    case "pdf":   return "from-red-500 to-orange-600";
    case "code":  return "from-cyan-500 to-blue-600";
    case "text":  return "from-violet-500 to-purple-600";
    default:      return "from-slate-500 to-slate-600";
  }
}

function TypeIcon({ type, size = 18 }: { type: FileType; size?: number }) {
  const props = { size, strokeWidth: 1.8 };
  switch (type) {
    case "image": return <Image {...props} />;
    case "pdf":   return <File {...props} />;
    case "code":  return <FileCode {...props} />;
    case "text":  return <FileText {...props} />;
    default:      return <File {...props} />;
  }
}

type View = "grid" | "list";
type Tab  = "all" | "text" | "image" | "code" | "pdf" | "other";

/* ─── Modal ─────────────────────────────────────────── */
function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backdropFilter: "blur(18px)", background: "rgba(15,5,30,0.75)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl border border-purple-500/30 shadow-2xl"
        style={{
          background: "linear-gradient(145deg,#1a0a2e,#16062a,#0d0518)",
          boxShadow: "0 0 80px rgba(139,92,246,0.35), 0 25px 60px rgba(0,0,0,0.8)",
          transform: "perspective(1200px) rotateX(0deg)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

/* ─── FileCard ────────────────────────────────────── */
function FileCard({
  file, view, onOpen, onDelete, onShare, onCopyLink,
}: {
  file: FileItem; view: View;
  onOpen: (f: FileItem) => void;
  onDelete: (f: FileItem) => void;
  onShare: (f: FileItem) => void;
  onCopyLink: (f: FileItem) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    const y = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    setRot({ x, y });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setRot({ x: 0, y: 0 });
  };

  const date = format(new Date(file.createdAt), "dd MMM yyyy • HH:mm", { locale: ptBR });

  if (view === "list") {
    return (
      <div
        className="group flex items-center gap-4 rounded-2xl px-4 py-3 cursor-pointer transition-all duration-200"
        style={{
          background: hovered
            ? "linear-gradient(135deg,rgba(139,92,246,0.18),rgba(168,85,247,0.12))"
            : "rgba(255,255,255,0.03)",
          border: "1px solid",
          borderColor: hovered ? "rgba(139,92,246,0.45)" : "rgba(255,255,255,0.07)",
          boxShadow: hovered ? "0 4px 30px rgba(139,92,246,0.2)" : "none",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => onOpen(file)}
      >
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${typeColor(file.type)} shadow-lg`}>
          <TypeIcon type={file.type} size={17} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-white/90">{file.name}</p>
          <p className="text-xs text-purple-300/60">{date}</p>
        </div>
        <span className="text-xs text-purple-300/50 tabular-nums">{formatBytes(file.size)}</span>
        {file.shared && (
          <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] text-purple-300 border border-purple-500/30">
            Público
          </span>
        )}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
          <ActionBtn icon={<Share2 size={13} />} onClick={() => onShare(file)} tooltip="Compartilhar" />
          <ActionBtn icon={<Copy size={13} />} onClick={() => onCopyLink(file)} tooltip="Copiar link" />
          <ActionBtn icon={<Trash2 size={13} />} onClick={() => onDelete(file)} tooltip="Deletar" danger />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className="group relative cursor-pointer rounded-3xl overflow-hidden transition-all duration-300"
      style={{
        background: "linear-gradient(145deg,rgba(30,10,60,0.95),rgba(20,6,40,0.98))",
        border: `1px solid ${hovered ? "rgba(139,92,246,0.6)" : "rgba(139,92,246,0.15)"}`,
        boxShadow: hovered
          ? "0 20px 60px rgba(139,92,246,0.35), 0 0 40px rgba(168,85,247,0.15), inset 0 1px 0 rgba(255,255,255,0.1)"
          : "0 4px 20px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
        transform: `perspective(900px) rotateX(${rot.x}deg) rotateY(${rot.y}deg) ${hovered ? "translateY(-6px) scale(1.02)" : "translateY(0) scale(1)"}`,
        transformStyle: "preserve-3d",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onOpen(file)}
    >
      {/* Shimmer */}
      <div
        className="pointer-events-none absolute inset-0 z-10 rounded-3xl transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${50 + rot.y * 3}% ${50 + rot.x * 3}%, rgba(255,255,255,0.08) 0%, transparent 70%)`,
          opacity: hovered ? 1 : 0,
        }}
      />

      {/* Top gradient bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${typeColor(file.type)}`} />

      <div className="p-4">
        {/* Icon + actions row */}
        <div className="flex items-start justify-between mb-3">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${typeColor(file.type)} shadow-xl`}
            style={{ transform: "translateZ(20px)" }}
          >
            <TypeIcon type={file.type} size={22} />
          </div>
          <div
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <ActionBtn icon={<Share2 size={12} />} onClick={() => onShare(file)} tooltip="Compartilhar" />
            <ActionBtn icon={<Trash2 size={12} />} onClick={() => onDelete(file)} tooltip="Deletar" danger />
          </div>
        </div>

        {/* Preview */}
        {file.type === "image" && file.url ? (
          <div className="mb-3 h-24 w-full overflow-hidden rounded-xl border border-white/10">
            <img src={file.url} alt={file.name} className="h-full w-full object-cover" />
          </div>
        ) : file.content ? (
          <div
            className="mb-3 h-16 w-full overflow-hidden rounded-xl p-2 font-mono text-[9px] leading-relaxed text-purple-300/60"
            style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)" }}
          >
            {file.content.slice(0, 200)}
          </div>
        ) : null}

        {/* Name */}
        <p
          className="truncate text-sm font-semibold text-white/90 mb-1"
          style={{ transform: "translateZ(8px)" }}
        >
          {file.name}
        </p>

        {/* Meta */}
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-purple-300/50">{formatBytes(file.size)}</span>
          {file.shared && (
            <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[9px] text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <Link2 size={8} /> Público
            </span>
          )}
        </div>
        <p className="mt-1 text-[9px] text-purple-300/40">{date}</p>
      </div>
    </div>
  );
}

function ActionBtn({
  icon, onClick, tooltip, danger = false,
}: {
  icon: React.ReactNode; onClick: () => void; tooltip: string; danger?: boolean;
}) {
  return (
    <button
      title={tooltip}
      onClick={onClick}
      className={`flex h-6 w-6 items-center justify-center rounded-lg transition-all duration-150 ${
        danger
          ? "hover:bg-red-500/20 text-red-400/70 hover:text-red-400"
          : "hover:bg-purple-500/20 text-purple-300/60 hover:text-purple-200"
      }`}
    >
      {icon}
    </button>
  );
}

/* ─── File Viewer / Editor ──────────────────────────── */
function FileViewer({
  file, onClose, onSave,
}: {
  file: FileItem; onClose: () => void; onSave: (id: string, content: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(file.content ?? "");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(file.id, content);
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Modal onClose={onClose}>
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-purple-500/20 px-6 py-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${typeColor(file.type)}`}>
          <TypeIcon type={file.type} size={18} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate font-semibold text-white">{file.name}</p>
          <p className="text-xs text-purple-300/50">{formatBytes(file.size)}</p>
        </div>
        <div className="flex items-center gap-2">
          {(file.type === "text" || file.type === "code") && (
            editing ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 px-3 py-1.5 text-xs font-medium text-white transition-colors"
              >
                <Check size={13} /> Salvar
              </button>
            ) : (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-medium text-purple-200 transition-colors border border-white/10"
              >
                <Edit3 size={13} /> Editar
              </button>
            )
          )}
          {saved && <span className="text-xs text-green-400 flex items-center gap-1"><Check size={12}/> Salvo</span>}
          {file.url && (
            <a
              href={file.url}
              download={file.name}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 px-3 py-1.5 text-xs font-medium text-purple-200 transition-colors border border-white/10"
            >
              <Download size={13} /> Download
            </a>
          )}
          <button onClick={onClose} className="rounded-xl p-1.5 text-purple-300/60 hover:text-white hover:bg-white/10 transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="max-h-[65vh] overflow-auto p-6">
        {file.type === "image" && file.url ? (
          <img src={file.url} alt={file.name} className="mx-auto max-h-[55vh] rounded-2xl object-contain" />
        ) : file.type === "pdf" && file.url ? (
          <iframe src={file.url} className="h-[55vh] w-full rounded-xl border-0" title={file.name} />
        ) : editing ? (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="h-[50vh] w-full resize-none rounded-2xl bg-black/40 p-4 font-mono text-sm text-purple-100 outline-none border border-purple-500/30 focus:border-purple-500/60 transition-colors"
            spellCheck={false}
          />
        ) : (
          <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-purple-100/80 break-words">
            {file.content ?? "(sem conteúdo de texto)"}
          </pre>
        )}
      </div>
    </Modal>
  );
}

/* ─── New Text Modal ────────────────────────────────── */
function NewTextModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, content: string) => void }) {
  const [name, setName] = useState("novo-arquivo.txt");
  const [content, setContent] = useState("");

  const handle = () => {
    if (!name.trim()) return;
    onCreate(name.trim(), content);
    onClose();
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center gap-3 border-b border-purple-500/20 px-6 py-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
          <StickyNote size={18} />
        </div>
        <p className="font-semibold text-white">Novo Arquivo de Texto</p>
        <button onClick={onClose} className="ml-auto rounded-xl p-1.5 text-purple-300/60 hover:text-white hover:bg-white/10 transition-colors">
          <X size={16} />
        </button>
      </div>
      <div className="p-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-purple-300/70">Nome do arquivo</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl bg-black/40 border border-purple-500/30 focus:border-purple-500/70 px-4 py-2.5 text-sm text-white outline-none transition-colors"
            placeholder="meu-arquivo.txt"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-purple-300/70">Conteúdo</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={10}
            className="w-full resize-none rounded-2xl bg-black/40 border border-purple-500/30 focus:border-purple-500/70 px-4 py-3 font-mono text-sm text-purple-100 outline-none transition-colors"
            placeholder="Escreva aqui..."
          />
        </div>
        <button
          onClick={handle}
          className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 py-3 font-semibold text-white transition-all shadow-lg shadow-purple-900/50"
        >
          Criar Arquivo
        </button>
      </div>
    </Modal>
  );
}

/* ─── Share Modal ────────────────────────────────────── */
function ShareModal({ file, onClose, onToggle }: { file: FileItem; onClose: () => void; onToggle: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = `${window.location.origin}/?share=${file.shareId}`;

  const copy = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center gap-3 border-b border-purple-500/20 px-6 py-4">
        <Share2 size={20} className="text-purple-400" />
        <p className="font-semibold text-white">Compartilhar — {file.name}</p>
        <button onClick={onClose} className="ml-auto rounded-xl p-1.5 text-purple-300/60 hover:text-white hover:bg-white/10">
          <X size={16} />
        </button>
      </div>
      <div className="p-6 space-y-5">
        <div className="flex items-center justify-between rounded-2xl border border-purple-500/25 bg-black/30 p-4">
          <div>
            <p className="text-sm font-medium text-white">Acesso público</p>
            <p className="text-xs text-purple-300/50 mt-0.5">Qualquer pessoa com o link pode ver</p>
          </div>
          <button
            onClick={onToggle}
            className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${file.shared ? "bg-purple-600" : "bg-white/10"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ${file.shared ? "translate-x-5" : "translate-x-0.5"}`}
            />
          </button>
        </div>

        {file.shared && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-purple-300/70">Link de compartilhamento</label>
            <div className="flex gap-2">
              <input
                readOnly
                value={link}
                className="flex-1 rounded-xl bg-black/40 border border-purple-500/25 px-3 py-2 text-xs text-purple-200 outline-none"
              />
              <button
                onClick={copy}
                className="flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 px-3 py-2 text-xs font-medium text-white transition-colors"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copiado!" : "Copiar"}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ─── Drop Zone overlay ──────────────────────────────── */
function DropOverlay() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
      style={{ background: "rgba(15,5,30,0.88)", backdropFilter: "blur(12px)" }}
    >
      <div
        className="flex flex-col items-center gap-4 rounded-3xl p-12 border-2 border-dashed border-purple-500/70"
        style={{ boxShadow: "0 0 80px rgba(139,92,246,0.4)" }}
      >
        <Upload size={52} className="text-purple-400 animate-bounce" />
        <p className="text-2xl font-bold text-white">Solte para enviar</p>
        <p className="text-purple-300/60">Arquivos serão salvos no banco de dados</p>
      </div>
    </div>
  );
}

/* ─── APP ─────────────────────────────────────────────── */
export default function App() {
  const {
    files, loading, uploading, error,
    uploadFile, createTextFile, deleteFile, updateFileContent, toggleShare,
  } = useFiles();

  const [search, setSearch] = useState("");
  const [view, setView] = useState<View>("grid");
  const [tab, setTab] = useState<Tab>("all");
  const [activeFile, setActiveFile] = useState<FileItem | null>(null);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const toast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  /* Global drop zone */
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: async (accepted) => {
      for (const f of accepted) await uploadFile(f);
      if (accepted.length) toast(`${accepted.length} arquivo(s) enviado(s)!`);
    },
    noClick: true,
  });

  /* Filtered files */
  const filtered = files.filter((f) => {
    const matchTab = tab === "all" || f.type === tab;
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const counts: Record<Tab, number> = {
    all: files.length,
    text: files.filter((f) => f.type === "text").length,
    image: files.filter((f) => f.type === "image").length,
    code: files.filter((f) => f.type === "code").length,
    pdf: files.filter((f) => f.type === "pdf").length,
    other: files.filter((f) => f.type === "other").length,
  };

  const handleDelete = async (f: FileItem) => {
    await deleteFile(f);
    toast("Arquivo deletado.");
    if (activeFile?.id === f.id) setActiveFile(null);
  };

  const handleCopyLink = (f: FileItem) => {
    const link = `${window.location.origin}/?share=${f.shareId}`;
    navigator.clipboard.writeText(link);
    toast("Link copiado!");
  };

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "all",   label: "Todos",    icon: <Database size={13} /> },
    { key: "text",  label: "Textos",   icon: <FileText size={13} /> },
    { key: "image", label: "Imagens",  icon: <Image size={13} /> },
    { key: "code",  label: "Código",   icon: <FileCode size={13} /> },
    { key: "pdf",   label: "PDF",      icon: <File size={13} /> },
    { key: "other", label: "Outros",   icon: <FolderOpen size={13} /> },
  ];

  return (
    <div
      {...getRootProps()}
      className="min-h-screen w-full overflow-x-hidden"
      style={{
        background: "linear-gradient(135deg,#0a0015 0%,#0d0520 30%,#080012 60%,#0a001a 100%)",
        perspective: "1200px",
      }}
    >
      <input {...getInputProps()} />
      {isDragActive && <DropOverlay />}

      {/* Ambient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-20" style={{ background: "radial-gradient(circle,#7c3aed,transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute top-1/3 -right-24 h-[400px] w-[400px] rounded-full opacity-15" style={{ background: "radial-gradient(circle,#9333ea,transparent 70%)", filter: "blur(80px)" }} />
        <div className="absolute -bottom-32 left-1/3 h-[600px] w-[400px] rounded-full opacity-10" style={{ background: "radial-gradient(circle,#6d28d9,transparent 70%)", filter: "blur(100px)" }} />
      </div>

      {/* ── HEADER ── */}
      <header
        className="sticky top-0 z-30 px-6 py-3 flex items-center gap-4"
        style={{
          background: "rgba(10,0,22,0.85)",
          backdropFilter: "blur(24px)",
          borderBottom: "1px solid rgba(139,92,246,0.15)",
          boxShadow: "0 1px 40px rgba(0,0,0,0.6)",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 mr-2">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{
              background: "linear-gradient(135deg,#7c3aed,#9333ea)",
              boxShadow: "0 4px 20px rgba(139,92,246,0.5)",
            }}
          >
            <Cloud size={18} className="text-white" />
          </div>
          <span className="hidden sm:block font-bold text-white text-base tracking-tight">
            Nuvem<span className="text-purple-400">DB</span>
          </span>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-lg">
          <div
            className="flex items-center gap-2.5 rounded-2xl px-4 py-2"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(139,92,246,0.25)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
            }}
          >
            <Search size={15} className="text-purple-400/70 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar arquivos..."
              className="flex-1 bg-transparent text-sm text-white/90 placeholder:text-purple-300/30 outline-none"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-purple-300/50 hover:text-white">
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-auto">
          {/* View toggle */}
          <div
            className="hidden sm:flex items-center rounded-xl p-1 gap-0.5"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(139,92,246,0.2)" }}
          >
            {(["grid", "list"] as View[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg p-1.5 transition-all ${view === v ? "bg-purple-600 text-white" : "text-purple-300/50 hover:text-purple-200"}`}
              >
                {v === "grid" ? <LayoutGrid size={14} /> : <List size={14} />}
              </button>
            ))}
          </div>

          {/* Upload button */}
          <label
            className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-purple-200 transition-all hover:text-white"
            style={{
              background: "rgba(139,92,246,0.15)",
              border: "1px solid rgba(139,92,246,0.35)",
              boxShadow: "0 2px 12px rgba(139,92,246,0.15)",
            }}
          >
            <Upload size={14} />
            <span className="hidden sm:block">{uploading ? "Enviando…" : "Upload"}</span>
            <input
              type="file"
              multiple
              className="sr-only"
              onChange={async (e) => {
                const fs = Array.from(e.target.files ?? []);
                for (const f of fs) await uploadFile(f);
                if (fs.length) toast(`${fs.length} arquivo(s) enviado(s)!`);
                e.target.value = "";
              }}
            />
          </label>

          {/* New text */}
          <button
            onClick={() => setShowNew(true)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-white transition-all"
            style={{
              background: "linear-gradient(135deg,#7c3aed,#9333ea)",
              boxShadow: "0 4px 20px rgba(139,92,246,0.4)",
            }}
          >
            <Plus size={15} />
            <span className="hidden sm:block">Novo</span>
          </button>
        </div>
      </header>

      {/* ── CONTENT ── */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-8">
        {/* Stats bar */}
        <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total de Arquivos", value: files.length, icon: <Database size={16} />, color: "from-violet-600 to-purple-700" },
            { label: "Compartilhados", value: files.filter(f => f.shared).length, icon: <Share2 size={16} />, color: "from-pink-600 to-rose-700" },
            { label: "Imagens", value: counts.image, icon: <Image size={16} />, color: "from-cyan-600 to-blue-700" },
            { label: "Tamanho Total", value: formatBytes(files.reduce((a, f) => a + f.size, 0)), icon: <Cloud size={16} />, color: "from-emerald-600 to-teal-700" },
          ].map((s, i) => (
            <div
              key={i}
              className="rounded-2xl p-4 transition-all duration-300 hover:scale-[1.02]"
              style={{
                background: "linear-gradient(145deg,rgba(30,10,60,0.9),rgba(20,6,40,0.95))",
                border: "1px solid rgba(139,92,246,0.2)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
                transform: "perspective(800px) rotateX(2deg)",
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${s.color} text-white`}>
                  {s.icon}
                </div>
              </div>
              <p className="text-xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-purple-300/50 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6 flex items-center gap-2 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                tab === t.key
                  ? "text-white"
                  : "text-purple-300/50 hover:text-purple-200"
              }`}
              style={
                tab === t.key
                  ? {
                      background: "linear-gradient(135deg,rgba(124,58,237,0.6),rgba(147,51,234,0.4))",
                      border: "1px solid rgba(139,92,246,0.6)",
                      boxShadow: "0 2px 12px rgba(139,92,246,0.3)",
                    }
                  : {
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.07)",
                    }
              }
            >
              {t.icon} {t.label}
              <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${tab === t.key ? "bg-white/20 text-white" : "bg-purple-500/20 text-purple-400"}`}>
                {counts[t.key]}
              </span>
            </button>
          ))}

          {/* Sort / info */}
          <div className="ml-auto flex items-center gap-2">
            <span className="text-xs text-purple-300/40">
              {filtered.length} arquivo{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300 flex items-center gap-2">
            <X size={14} /> {error}
          </div>
        )}

        {/* Uploading indicator */}
        {uploading && (
          <div className="mb-4 rounded-2xl border border-purple-500/30 bg-purple-500/10 px-4 py-3 text-sm text-purple-300 flex items-center gap-2">
            <Loader2 size={14} className="animate-spin" /> Enviando arquivos…
          </div>
        )}

        {/* Drop hint */}
        <div
          className="mb-6 flex items-center justify-center gap-3 rounded-2xl border border-dashed border-purple-500/25 py-4 transition-all hover:border-purple-500/50 cursor-default"
          style={{ background: "rgba(139,92,246,0.04)" }}
        >
          <Upload size={16} className="text-purple-400/50" />
          <p className="text-sm text-purple-300/40">
            Arraste arquivos para qualquer lugar ou use o botão <span className="text-purple-400">Upload</span>
          </p>
        </div>

        {/* Grid / List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <div
              className="h-14 w-14 rounded-full border-2 border-purple-500/30 border-t-purple-500 animate-spin"
              style={{ boxShadow: "0 0 30px rgba(139,92,246,0.4)" }}
            />
            <p className="text-purple-300/50 text-sm">Carregando banco de dados…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-24">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-3xl"
              style={{ background: "linear-gradient(135deg,rgba(124,58,237,0.2),rgba(147,51,234,0.1))", border: "1px solid rgba(139,92,246,0.2)" }}
            >
              <Sparkles size={36} className="text-purple-400/50" />
            </div>
            <p className="text-purple-200/60 font-medium">Nenhum arquivo encontrado</p>
            <p className="text-purple-300/30 text-sm">Envie um arquivo ou crie um novo texto</p>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((f) => (
              <FileCard
                key={f.id}
                file={f}
                view="grid"
                onOpen={setActiveFile}
                onDelete={handleDelete}
                onShare={setShareFile}
                onCopyLink={handleCopyLink}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((f) => (
              <FileCard
                key={f.id}
                file={f}
                view="list"
                onOpen={setActiveFile}
                onDelete={handleDelete}
                onShare={setShareFile}
                onCopyLink={handleCopyLink}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── MODALS ── */}
      {activeFile && (
        <FileViewer
          file={activeFile}
          onClose={() => setActiveFile(null)}
          onSave={async (id, content) => {
            await updateFileContent(id, content);
            toast("Arquivo atualizado!");
          }}
        />
      )}

      {shareFile && (
        <ShareModal
          file={shareFile}
          onClose={() => setShareFile(null)}
          onToggle={() => toggleShare(shareFile)}
        />
      )}

      {showNew && (
        <NewTextModal
          onClose={() => setShowNew(false)}
          onCreate={async (name, content) => {
            await createTextFile(name, content);
            toast("Arquivo criado!");
          }}
        />
      )}

      {/* ── TOAST ── */}
      {toastMsg && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-2xl"
          style={{
            background: "linear-gradient(135deg,rgba(124,58,237,0.95),rgba(147,51,234,0.9))",
            border: "1px solid rgba(139,92,246,0.5)",
            boxShadow: "0 8px 40px rgba(139,92,246,0.5), 0 2px 10px rgba(0,0,0,0.4)",
            backdropFilter: "blur(16px)",
            animation: "slideUp 0.3s ease",
          }}
        >
          <Check size={15} className="text-purple-200" />
          {toastMsg}
        </div>
      )}

      <style>{`
        @keyframes slideUp {
          from { transform: translateX(-50%) translateY(20px); opacity: 0; }
          to   { transform: translateX(-50%) translateY(0);    opacity: 1; }
        }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        ::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.35); border-radius: 99px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(139,92,246,0.6); }
      `}</style>
    </div>
  );
}
