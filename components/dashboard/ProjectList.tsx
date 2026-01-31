"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Briefcase,
  UserPlus,
  UserMinus,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton"; // We'll assume this doesn't exist yet, so I'll stick to basic buttons or create a simple popover if needed. 
// Actually, I'll stick to visible buttons for simplicity or generic Button.

type Project = {
  id: number;
  title: string;
  users: User[];
  manager_id: number;
};

type User = {
  id: number;
  full_name: string;
  organisation?: string;
};

// Helper to generate random consistent colors
const generateRandomColor = (seed: number) => {
  // Use simple hashing to generate a large seed from the ID
  const hash = Math.sin(seed) * 10000;
  const hue = Math.floor((hash - Math.floor(hash)) * 360);

  return {
    bg: `hsl(${hue}, 85%, 96%)`,
    text: `hsl(${hue}, 85%, 35%)`,
    bar: `hsl(${hue}, 85%, 55%)`
  };
};

const apiFetch = async (url: string, options: RequestInit = {}) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`API Error ${res.status}: ${errText || res.statusText}`);
  }
  return res.json();
};

export const ProjectList = () => {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [creating, setCreating] = useState(false);
  const [userCounts, setUserCounts] = useState<Record<number, number>>({});
  const [managerNames, setManagerNames] = useState<Record<number, string>>({});
  const { user } = useAuth();
  const userId = user?.id;
  const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

  /* ===================== ASSIGN PROJECT STATE ===================== */
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [modalMode, setModalMode] = useState<'assign' | 'unassign'>('assign');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [modalUsers, setModalUsers] = useState<User[]>([]);
  const [assigningLoading, setAssigningLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);


  useEffect(() => {
    if (!API_URL || !userId) return;

    const fetchProjects = async () => {
      try {
        const data = await apiFetch(`${API_URL}/projects/user/${userId}`);
        if (Array.isArray(data)) {
          setProjects(data);
          // Fetch user counts for each project
          const counts: Record<number, number> = {};
          const names: Record<number, string> = {};

          await Promise.all(data.map(async (p: Project) => {
            // Count
            try {
              const users = await apiFetch(`${API_URL}/users/project/${p.id}`);
              counts[p.id] = Array.isArray(users) ? users.length : 0;
            } catch (err) {
              counts[p.id] = 0;
            }
            // Manager
            if (p.manager_id && !names[p.manager_id]) {
              try {
                const u = await apiFetch(`${API_URL}/users/${p.manager_id}`);
                names[p.manager_id] = u.full_name;
              } catch (err) { }
            }
          }));
          setUserCounts(counts);
          setManagerNames(prev => ({ ...prev, ...names }));
        } else {
          setProjects([]);
        }
      } catch (err) {
        setError("Failed to fetch projects");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [API_URL, userId]);

  const handleCreateProject = async () => {
    if (!newProjectName.trim() || !userId) return;
    setCreating(true);

    try {
      const newProject = await apiFetch(`${API_URL}/projects/`, {
        method: "POST",
        body: JSON.stringify({
          title: newProjectName,
          users: [userId],
          manager_id: userId,
        }),
      });
      setProjects((prev) => [...prev, newProject]);
      setNewProjectName("");
      // Add manager name
      if (user?.full_name) {
        setManagerNames(prev => ({ ...prev, [newProject.manager_id]: user.full_name || "Unknown" }));
      }
      setUserCounts(prev => ({ ...prev, [newProject.id]: 1 }));
    } catch (err) {
      alert("Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  const fetchModalUsers = async (projId: number, mode: 'assign' | 'unassign') => {
    if (!API_URL || !userId) return;
    setUsersLoading(true);
    try {
      const profile = await apiFetch(`${API_URL}/users/${userId}`);
      const userOrg = profile.organisation || "Symphonize"; // fallback
      const action = mode === 'assign' ? 'assignproject' : 'unassignproject';
      const url = `${API_URL}/users/${action}/${encodeURIComponent(userOrg)}?project_id=${projId}`;
      const data = await apiFetch(url);
      setModalUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setModalUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  const openModal = (projectId: number, mode: 'assign' | 'unassign') => {
    setSelectedProjectId(projectId);
    setModalMode(mode);
    setShowAssignModal(true);
    fetchModalUsers(projectId, mode);
  };

  const handleUserAction = async (targetUser: User) => {
    if (!selectedProjectId) return;
    setAssigningLoading(true);
    try {
      const endpoint = modalMode === 'assign'
        ? `${API_URL}/projects/add-users/${selectedProjectId}`
        : `${API_URL}/projects/remove-users/${selectedProjectId}`;

      await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify({ user_ids: [targetUser.id] })
      });

      setShowAssignModal(false);
      try {
        const users = await apiFetch(`${API_URL}/users/project/${selectedProjectId}`);
        setUserCounts(prev => ({ ...prev, [selectedProjectId]: Array.isArray(users) ? users.length : 0 }));
      } catch (err) { }
    } catch (err) {
      alert(`Failed to ${modalMode} user`);
    } finally {
      setAssigningLoading(false);
    }
  };

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Card key={i} className="border-slate-100 shadow-sm overflow-hidden p-0">
          <CardHeader className="p-5 pb-2">
            <div className="flex justify-between items-start">
              <Skeleton className="h-10 w-10 rounded-lg bg-slate-100" />
              <div className="flex -space-x-2">
                <Skeleton className="h-6 w-6 rounded-full bg-slate-200" />
                <Skeleton className="h-6 w-6 rounded-full bg-slate-200" />
              </div>
            </div>
            <Skeleton className="h-5 w-3/4 mt-4 bg-slate-200" />
            <Skeleton className="h-3 w-1/2 mt-2 bg-slate-100" />
          </CardHeader>
          <CardContent className="p-5 pt-2">
            <div className="space-y-2 mt-2">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-16 bg-slate-100" />
                <Skeleton className="h-3 w-8 bg-slate-100" />
              </div>
              <Skeleton className="h-1.5 w-full rounded-full bg-slate-100" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  if (error) return (
    <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-center">
      {error}
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {projects.map((project, i) => {
          const color = generateRandomColor(project.id);

          return (
            <Card
              key={project.id}
              className="group relative bg-white border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden p-0"
              onClick={() => router.push(`/projects/${project.id}`)}
            >
              <CardHeader className="p-5 pb-2">
                <div className="flex justify-between items-start">
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center transition-colors"
                    style={{ backgroundColor: color.bg, color: color.text }}
                  >
                    <Briefcase className="h-5 w-5" />
                  </div>
                  {/* Menu could go here */}
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map((u) => (
                      <div key={u} className="h-6 w-6 rounded-full border border-white bg-slate-200 overflow-hidden relative">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${project.id * u}`} alt="Av" />
                      </div>
                    ))}
                    {userCounts[project.id] > 3 && (
                      <div className="h-6 w-6 rounded-full border border-white bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 font-medium">
                        +{userCounts[project.id] - 3}
                      </div>
                    )}
                  </div>
                </div>
                <CardTitle className="mt-4 text-base font-bold text-slate-900 leading-tight">
                  {project.title}
                </CardTitle>
                <p className="text-xs text-slate-500 mt-1">
                  {managerNames[project.manager_id]?.split(' ')[0]}'s Team • {userCounts[project.id] || 0} members
                </p>
              </CardHeader>
              <CardContent className="p-5 pt-2">
                <div className="space-y-2 mt-2">
                  <div className="flex justify-between text-xs font-semibold text-slate-900">
                    <span>PROGRESS</span>
                    <span>{Math.floor(Math.random() * 40) + 40}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-colors"
                      style={{
                        width: `${Math.floor(Math.random() * 40) + 40}%`,
                        backgroundColor: color.bar
                      }}
                    />
                  </div>
                </div>
              </CardContent>
              {/* Admin Actions */}
              {user?.is_admin && (
                <CardFooter className="grid grid-cols-2 gap-2 pt-0 p-5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full text-xs h-8"
                    onClick={(e) => { e.stopPropagation(); openModal(project.id, 'assign'); }}
                  >
                    <UserPlus className="mr-2 h-3 w-3" /> Assign
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={(e) => { e.stopPropagation(); openModal(project.id, 'unassign'); }}
                  >
                    <UserMinus className="mr-2 h-3 w-3" /> Remove
                  </Button>
                </CardFooter>
              )}
            </Card>
          );
        })}

        {/* Create New Card */}
        <Card
          className="group relative bg-slate-50 border-slate-200 border-dashed shadow-none hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer flex flex-col items-center justify-center min-h-[180px]"
          onClick={handleCreateProject}
        >
          {creating ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          ) : (
            <>
              <div className="h-12 w-12 rounded-full bg-white border border-slate-200 flex items-center justify-center group-hover:border-blue-200 group-hover:text-blue-600 transition-colors">
                <Plus className="h-6 w-6 text-slate-400 group-hover:text-blue-600" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-600 group-hover:text-blue-700">Create New Project</p>
            </>
          )}
        </Card>
      </div>

      {/* ASSIGN/UNASSIGN MODAL (Simple Overlay) */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <CardHeader>
              <CardTitle>{modalMode === 'assign' ? 'Add Member' : 'Remove Member'}</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[60vh] overflow-y-auto space-y-2">
              {usersLoading && <div className="text-center py-4 text-muted-foreground">Loading users...</div>}
              {!usersLoading && modalUsers.length === 0 && (
                <p className="text-center py-4 text-muted-foreground italic">No users available.</p>
              )}
              {!usersLoading && modalUsers.filter(u => u.full_name).map(u => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                  onClick={() => handleUserAction(u)}
                >
                  <span className="font-medium">{u.full_name}</span>
                  {modalMode === 'assign' ? (
                    <Plus className="h-4 w-4 text-primary" />
                  ) : (
                    <UserMinus className="h-4 w-4 text-destructive" />
                  )}
                </div>
              ))}
            </CardContent>
            <CardFooter>
              <Button variant="ghost" className="w-full" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            </CardFooter>
          </Card>
        </div>
      )}

    </div>
  );
};


