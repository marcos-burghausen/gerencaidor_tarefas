import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from "../services/projects";
import type { Project } from "../types/project";

const DEFAULT_COLOR = "#4edea3";

export function ProjectsPage() {
  const queryClient = useQueryClient();

  // Create modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(DEFAULT_COLOR);
  const [error, setError] = useState<string | null>(null);

  // Edit state (inline inside the card)
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: listProjects,
  });

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: async () => {
      setName("");
      setDescription("");
      setColor(DEFAULT_COLOR);
      setError(null);
      setIsCreateModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    onError: (err: any) => {
      setError(err?.response?.data?.detail || "Falha ao criar projeto");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Project> }) =>
      updateProject(id, data),
    onSuccess: async () => {
      setEditingProject(null);
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Informe o nome do projeto");
      return;
    }
    await createMutation.mutateAsync({
      name: name.trim(),
      description: description.trim(),
      color,
    });
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProject || !editName.trim()) return;
    await updateMutation.mutateAsync({
      id: editingProject.id,
      data: { name: editName.trim(), description: editDescription.trim() },
    });
  }

  return (
    <div className="w-full h-full relative p-6 pb-20 md:p-10 overflow-y-auto">
      {/* Background glow effects to keep consistency with the Home/Login style */}
      <div className="hero-glow hero-glow-left pointer-events-none opacity-40 fixed" />
      <div className="hero-glow hero-glow-right pointer-events-none opacity-40 fixed" />

      <div className="max-w-7xl mx-auto relative z-10 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Projetos</h1>
            <p style={{ color: "var(--text-muted)" }}>
              Gerencie seus contextos ativos e inicie novas rotinas.
            </p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="primary-cta font-bold"
            style={{ padding: "10px 20px", display: "flex", alignItems: "center", gap: "8px", width: "auto" }}
          >
            <span className="material-symbols-outlined">add</span>
            Novo Projeto
          </button>
        </div>

        {projectsQuery.isLoading && (
          <div className="flex items-center gap-2 mb-8" style={{ color: "var(--text-muted)" }}>
            <span className="material-symbols-outlined animate-spin">refresh</span>
            Carregando projetos...
          </div>
        )}

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projectsQuery.data?.map((project) => (
            <div
              key={project.id}
              className="glass-card flex flex-col rounded-xl hover:-translate-y-1 transition-transform duration-300"
              style={{ padding: "24px" }}
            >
              <div className="flex justify-between items-start mb-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: project.color || "var(--primary)", color: "#131313" }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: '"FILL" 1', fontSize: "24px" }}
                  >
                    folder
                  </span>
                </div>
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold"
                  style={{ backgroundColor: "rgba(173, 198, 255, 0.1)", color: "var(--primary)" }}
                >
                  Ativo
                </span>
              </div>

              {editingProject?.id === project.id ? (
                <form onSubmit={handleUpdate} className="flex-1 flex flex-col gap-3 mt-2">
                  <input
                    className="input-field"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Nome do projeto"
                    autoFocus
                  />
                  <textarea
                    className="input-field resize-none h-20"
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Descrição..."
                  />
                  <div className="flex gap-2 mt-auto pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingProject(null)}
                      className="flex-1 py-1.5 text-sm font-semibold rounded hover:bg-white/5 transition-colors"
                      style={{ border: "1px solid var(--outline)", color: "var(--text)" }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-1.5 text-sm font-semibold rounded transition-colors hover:opacity-90"
                      style={{ background: "var(--primary)", color: "#131313" }}
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h3 className="text-xl font-bold text-white mb-2 truncate">
                    {project.name}
                  </h3>
                  <p className="flex-1 line-clamp-3 mb-6" style={{ color: "var(--text-muted)" }}>
                    {project.description || "Nenhuma descrição fornecida."}
                  </p>

                  <div
                    className="grid grid-cols-2 gap-4 pt-4 mt-auto"
                    style={{ borderTop: "1px solid rgba(66, 71, 84, 0.5)" }}
                  >
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{ color: "var(--text-muted)", fontSize: "10px" }}>
                        Criado em
                      </p>
                      <p className="text-sm font-bold text-white">
                        {new Date(project.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex justify-end gap-2 items-end">
                      <button
                        onClick={() => {
                          setEditingProject(project);
                          setEditName(project.name);
                          setEditDescription(project.description || "");
                        }}
                        className="w-8 h-8 rounded flex items-center justify-center transition-colors"
                        style={{ color: "var(--text-muted)", border: "1px solid transparent" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "var(--primary)"; e.currentTarget.style.borderColor = "var(--outline)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.borderColor = "transparent"; }}
                        title="Editar"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                          edit
                        </span>
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Deseja mesmo excluir o projeto "${project.name}"?`)) {
                            deleteMutation.mutate(project.id);
                          }
                        }}
                        className="w-8 h-8 rounded flex items-center justify-center transition-colors"
                        style={{ color: "var(--text-muted)", border: "1px solid transparent" }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = "#ffb4ab"; e.currentTarget.style.borderColor = "rgba(255, 180, 171, 0.3)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-muted)"; e.currentTarget.style.borderColor = "transparent"; }}
                        title="Excluir"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                          delete
                        </span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Empty State */}
        {projectsQuery.data?.length === 0 && !projectsQuery.isLoading && (
          <div className="glass-card text-center py-20 rounded-xl mt-8 flex flex-col items-center justify-center">
            <span
              className="material-symbols-outlined text-5xl mb-4 opacity-50"
              style={{ color: "var(--text-muted)" }}
            >
              folder_open
            </span>
            <p className="text-lg mb-2" style={{ color: "var(--text-muted)" }}>
              Nenhum projeto construído ainda.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="text-sm font-bold mt-2 transition-all hover:underline"
              style={{ color: "var(--primary)" }}
            >
              Criar meu primeiro projeto
            </button>
          </div>
        )}
      </div>

      {/* CREATE MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsCreateModalOpen(false)}
          />
          <div
            className="glass-card relative w-full max-w-[500px] p-6 rounded-xl shadow-2xl z-10 animate-in fade-in zoom-in-95 duration-200"
            style={{ padding: "32px", border: "1px solid rgba(173, 198, 255, 0.2)" }}
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <span
                  className="text-xs uppercase tracking-widest block mb-1 font-bold"
                  style={{ color: "var(--text-muted)" }}
                >
                  Novo
                </span>
                <h2 className="text-2xl font-bold text-white">Projeto</h2>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-5">
              <div>
                <label className="block mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                  Nome
                </label>
                <input
                  className="input-field"
                  placeholder="Seu novo projeto fenomenal"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                />
              </div>

              <div>
                <label className="block mb-1 text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                  Descrição e Escopo
                </label>
                <textarea
                  className="input-field resize-none"
                  placeholder="Objetivos, links, metadados..."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3">
                <label className="block text-sm font-medium" style={{ color: "var(--text-muted)" }}>
                  Cor de destaque:
                </label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer border-none bg-transparent"
                />
              </div>

              {error && (
                <div style={{ color: "#ffb4ab", marginTop: "8px", fontSize: "14px" }}>
                  {error}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 mt-4 pt-6" style={{ borderTop: "1px solid rgba(66, 71, 84, 0.5)" }}>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-6 py-2 rounded font-bold transition-colors"
                  style={{ color: "var(--text-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                >
                  Cancelar
                </button>
                <button
                  disabled={createMutation.isPending}
                  type="submit"
                  className="primary-cta font-bold"
                  style={{ width: "auto", padding: "10px 24px" }}
                >
                  {createMutation.isPending ? "Criando..." : "Criar Projeto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
