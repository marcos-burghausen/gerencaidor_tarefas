import type { Project, ProjectCreate } from "../types/project";
import { api } from "./api";

export async function listProjects() {
  const response = await api.get<Project[]>("/projects");
  return response.data;
}

export async function createProject(payload: ProjectCreate) {
  const response = await api.post<Project>("/projects", payload);
  return response.data;
}

export async function updateProject(
  id: number,
  payload: Partial<ProjectCreate>,
) {
  const response = await api.put<Project>(`/projects/${id}`, payload);
  return response.data;
}

export async function deleteProject(id: number) {
  await api.delete(`/projects/${id}`);
}
