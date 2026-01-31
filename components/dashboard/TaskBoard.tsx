"use client";

import { useAuth } from "@/context/AuthContext";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useSearch } from "@/context/SearchContext";
import { cn } from "@/lib/utils";
import {
    MoreHorizontal,
    Plus,
    Circle,
    AlertCircle,
    CheckCircle2,
    Clock,
    PlayCircle,
    XCircle,
    UserCircle,
    Loader2,
    Search,
    Filter
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";


/* ===================== CONFIG ===================== */

// Aligned with TaskList.tsx
const Workflow = {
    Backlog: "Backlog",
    "To Do": "To Do",
    "In Progress": "In Progress",
    "On Hold": "On Hold",
    "QA": "QA",
    Done: "Done",
    "Review": "Review",
    "Closed": "Closed - Won't Do",
} as const;

const Priority = {
    Blocker: "Blocker",
    Critical: "Critical",
    Major: "Major",
    Medium: "Medium",
    Minor: "Minor",
    Trivial: "Trivial",
} as const;


type Workflow = typeof Workflow[keyof typeof Workflow];
type Priority = typeof Priority[keyof typeof Priority];

type Task = {
    id: number;
    title: string;
    work_flow: Workflow;
    priority: Priority;
    user_id?: number | null;
    sprint_id?: number | null;
    project_id: number;
    work_type?: string;
};

type User = {
    id: number;
    full_name: string;
};

type Sprint = {
    id: number;
    start_date: string;
    end_date: string;
    status: boolean; // true = active
};

/* ===================== HELPERS ===================== */

const apiFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem("token");
    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };
    const res = await fetch(url, { ...options, headers });
    if (!res.ok) throw new Error(`API Error ${res.status}`);
    return res.json();
};

const getPriorityVariant = (p: string) => {
    switch (p) {
        case 'Blocker': return 'destructive';
        case 'Critical': return 'destructive';
        case 'Major': return 'warning';
        case 'Medium': return 'default';
        case 'Minor': return 'secondary';
        case 'Trivial': return 'outline';
        default: return 'outline';
    }
};

const getPriorityColor = (p: string) => {
    // Custom colors for more vibrant look if Badge variant isn't enough
    switch (p) {
        case 'Blocker': return 'text-red-600 bg-red-100 border-red-200';
        case 'Critical': return 'text-orange-600 bg-orange-100 border-orange-200';
        case 'Major': return 'text-amber-600 bg-amber-100 border-amber-200';
        case 'Medium': return 'text-blue-600 bg-blue-100 border-blue-200';
        case 'Minor': return 'text-cyan-600 bg-cyan-100 border-cyan-200';
        default: return 'text-slate-600 bg-slate-100 border-slate-200';
    }
};

const getWorkflowColor = (w: string) => {
    switch (w) {
        case 'To Do': return "bg-slate-50/80 border-slate-200";
        case 'In Progress': return "bg-blue-50/80 border-blue-200";
        case 'Review': return "bg-purple-50/80 border-purple-200";
        case 'QA': return "bg-indigo-50/80 border-indigo-200";
        case 'Done': return "bg-green-50/80 border-green-200";
        case 'Backlog': return "bg-gray-50/80 border-gray-200";
        case 'On Hold': return "bg-orange-50/80 border-orange-200";
        case 'Closed': case "Closed - Won't Do": return "bg-red-50/80 border-red-200";
        default: return "bg-gray-50/80 border-gray-200";
    }
};

/* ===================== MAIN COMPONENT ===================== */

export const TaskBoard = () => {
    const params = useParams();
    const projectId = params.ProjectId || params.projectId;
    const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
    const { searchQuery, filters } = useSearch();

    // State
    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [sprints, setSprints] = useState<Sprint[]>([]);
    const [loading, setLoading] = useState(false);
    const [activeSprintId, setActiveSprintId] = useState<number | 'all'>('all');

    // Quick Add Task State
    const [addingToColumn, setAddingToColumn] = useState<Workflow | null>(null);
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [addingLoading, setAddingLoading] = useState(false);

    // Drag State
    const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);


    /* ===================== DATA FETCHING ===================== */

    const fetchBoardData = useCallback(async () => {
        if (!API_URL || !projectId) return;
        setLoading(true);
        try {
            // Concurrent fetch
            const [tasksRes, usersRes, sprintsRes] = await Promise.all([
                // Fetch all tasks for now, filtering acts on client for speed
                apiFetch(`${API_URL}/tasks/all?project_ids=${projectId}`),
                apiFetch(`${API_URL}/users/project/${projectId}`),
                apiFetch(`${API_URL}/sprints/${projectId}`)
            ]);

            setTasks(Array.isArray(tasksRes) ? tasksRes : []);
            setUsers(Array.isArray(usersRes) ? usersRes : []);

            const fetchedSprints = Array.isArray(sprintsRes) ? sprintsRes : [];
            setSprints(fetchedSprints);

            // Auto-select active sprint if available and not set
            const active = fetchedSprints.find((s: Sprint) => s.status);
            if (active && activeSprintId === 'all') {
                setActiveSprintId(active.id);
            }

        } catch (err) {
            console.error("Failed to load board data", err);
        } finally {
            setLoading(false);
        }
    }, [API_URL, projectId]); // removed activeSprintId from dependency to avoid loop

    useEffect(() => {
        fetchBoardData();
    }, [fetchBoardData]);


    /* ===================== LOGIC ===================== */

    // Filter tasks
    const filteredTasks = useMemo(() => {
        let res = tasks;

        // 1. Sprint Filter
        if (activeSprintId !== 'all') {
            res = res.filter(t => t.sprint_id === activeSprintId);
        }

        // 2. Search Query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            res = res.filter(t => t.title.toLowerCase().includes(q));
        }

        // 3. Search Context Filters (Priority, Workflow, etc)
        if (filters.priority) res = res.filter(t => t.priority === filters.priority);
        if (filters.work_flow) res = res.filter(t => t.work_flow === filters.work_flow);
        // Note: work_type is not always on task object in this fetch, would need robust backend support

        return res;
    }, [tasks, activeSprintId, searchQuery, filters]);


    // Columns Setup
    const columns: Workflow[] = ["To Do", "In Progress", "Review", "QA", "Done"]; // Main Board Columns. Backlog usually separate.

    // Group tasks
    const tasksByColumn = useMemo(() => {
        const map: Record<string, Task[]> = {};
        columns.forEach(col => map[col] = []);
        filteredTasks.forEach(task => {
            if (columns.includes(task.work_flow)) {
                map[task.work_flow].push(task);
            } else {
                // If task status isn't in main columns, maybe don't show it or put in first?
                // For 'Backlog' status tasks, we usually hide them from Active Board unless configured.
                // We'll skip them here to keep board clean.
            }
        });
        return map;
    }, [filteredTasks, columns]);


    /* ===================== DRAG AND DROP ===================== */

    const handleDragStart = (e: React.DragEvent, taskId: number) => {
        setDraggingTaskId(taskId);
        e.dataTransfer.effectAllowed = "move";
        // Ghost image handling can be default
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const handleDrop = async (e: React.DragEvent, targetColumn: Workflow) => {
        e.preventDefault();
        if (!draggingTaskId) return;

        const task = tasks.find(t => t.id === draggingTaskId);
        if (!task || task.work_flow === targetColumn) return;

        // Optimistic Update
        const previousWorkflow = task.work_flow;
        setTasks(prev => prev.map(t => t.id === draggingTaskId ? { ...t, work_flow: targetColumn } : t));

        try {
            await apiFetch(`${API_URL}/tasks/${draggingTaskId}`, {
                method: "PATCH",
                body: JSON.stringify({ work_flow: targetColumn })
            });
        } catch (err) {
            console.error("Failed to move task", err);
            // Revert
            setTasks(prev => prev.map(t => t.id === draggingTaskId ? { ...t, work_flow: previousWorkflow } : t));
        } finally {
            setDraggingTaskId(null);
        }
    };


    /* ===================== ADD TASK ===================== */

    const handleAddTask = async (column: Workflow) => {
        if (!newTaskTitle.trim() || !projectId) return;
        setAddingLoading(true);

        const payload = {
            title: newTaskTitle,
            work_flow: column,
            priority: "Medium",
            project_id: Number(projectId),
            sprint_id: activeSprintId === 'all' ? null : activeSprintId,
            work_type: "Task"
        };

        try {
            const newTask = await apiFetch(`${API_URL}/tasks`, {
                method: "POST",
                body: JSON.stringify(payload)
            });
            setTasks(prev => [...prev, newTask]);
            setNewTaskTitle("");
            setAddingToColumn(null);
        } catch (err) {
            alert("Failed to create task");
        } finally {
            setAddingLoading(false);
        }
    };


    /* ===================== RENDER ===================== */

    if (loading && tasks.length === 0) return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-muted-foreground gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm">Loading Board...</p>
        </div>
    );

    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] p-4 md:p-6 gap-6">

            {/* Header / Controls */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 custom-scrollbar">
                    <span className="text-sm font-medium text-muted-foreground shrink-0 flex items-center gap-1">
                        <Filter className="h-3.5 w-3.5" /> Sprint:
                    </span>
                    {sprints.length > 0 ? (
                        <div className="flex gap-1">
                            <button
                                onClick={() => setActiveSprintId('all')}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs font-medium transition-colors border",
                                    activeSprintId === 'all'
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-background hover:bg-muted text-muted-foreground"
                                )}
                            >
                                All
                            </button>
                            {sprints.filter(s => s.status).map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => setActiveSprintId(s.id)}
                                    className={cn(
                                        "px-3 py-1 rounded-full text-xs font-medium transition-colors border flex items-center gap-1",
                                        activeSprintId === s.id
                                            ? "bg-primary text-primary-foreground border-primary"
                                            : "bg-background hover:bg-muted text-foreground border-blue-200 bg-blue-50/50"
                                    )}
                                >
                                    <Clock className="h-3 w-3" /> Sprint {s.id}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <Badge variant="outline" className="text-xs">No active sprints</Badge>
                    )}
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span>{filteredTasks.length} tasks visible</span>
                </div>
            </div>

            {/* Board Area */}
            <div className="flex gap-4 overflow-x-auto pb-4 h-full items-start custom-scrollbar snap-x">
                {columns.map(column => {
                    const colTasks = tasksByColumn[column] || [];

                    return (
                        <div
                            key={column}
                            className="flex-shrink-0 w-80 flex flex-col h-full rounded-xl bg-muted/40 border border-border/50 backdrop-blur-sm snap-start"
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, column)}
                        >
                            {/* Column Header */}
                            <div className={cn("p-3 px-4 flex items-center justify-between rounded-t-xl border-b backdrop-blur-md z-10 sticky top-0", getWorkflowColor(column))}>
                                <div className="flex items-center gap-2">
                                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                        {column}
                                    </h3>
                                    <span className="bg-black/5 dark:bg-white/10 px-1.5 py-0.5 rounded text-[10px] font-bold min-w-[1.2rem] text-center">
                                        {colTasks.length}
                                    </span>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6"
                                    onClick={() => setAddingToColumn(column)}
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                </Button>
                            </div>

                            {/* Task List */}
                            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar relative">
                                {colTasks.map(task => (
                                    <div
                                        key={task.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, task.id)}
                                        className="bg-card group relative p-3.5 rounded-lg border shadow-sm hover:shadow-md hover:border-primary/40 transition-all cursor-move active:cursor-grabbing active:scale-[0.98] active:rotate-1"
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-mono text-muted-foreground opacity-70">
                                                #{task.id}
                                            </span>
                                            {/* Priority Dot/Badge */}
                                            <div className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium border", getPriorityColor(task.priority))}>
                                                {task.priority || 'Medium'}
                                            </div>
                                        </div>

                                        <p className="text-sm font-medium leading-relaxed mb-3 text-card-foreground">
                                            {task.title}
                                        </p>

                                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-dashed border-muted">
                                            <div className="flex items-center gap-1.5">
                                                {task.user_id ? (
                                                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded-full max-w-[110px]">
                                                        <UserCircle className="h-3 w-3" />
                                                        <span className="truncate">{users.find(u => u.id === task.user_id)?.full_name || "Unknown"}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground opacity-50">
                                                        <UserCircle className="h-3 w-3" /> Unassigned
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {colTasks.length === 0 && !addingToColumn && (
                                    <div className="h-24 flex flex-col items-center justify-center border-2 border-dashed border-muted rounded-lg opacity-40 hover:opacity-100 transition-opacity">
                                        <p className="text-xs font-medium text-muted-foreground">Drop tasks here</p>
                                    </div>
                                )}
                            </div>

                            {/* Quick Add Form - Sticks to bottom or inline */}
                            {addingToColumn === column && (
                                <div className="p-3 bg-background border-t rounded-b-xl animate-in slide-in-from-bottom-2">
                                    <Input
                                        autoFocus
                                        placeholder="Task title..."
                                        className="mb-2 h-8 text-xs"
                                        value={newTaskTitle}
                                        onChange={e => setNewTaskTitle(e.target.value)}
                                        onKeyDown={e => {
                                            if (e.key === 'Enter') handleAddTask(column);
                                            if (e.key === 'Escape') setAddingToColumn(null);
                                        }}
                                    />
                                    <div className="flex justify-end gap-2">
                                        <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setAddingToColumn(null)}>Cancel</Button>
                                        <Button size="sm" className="h-7 text-xs" onClick={() => handleAddTask(column)} disabled={!newTaskTitle.trim() || addingLoading}>
                                            {addingLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Add"}
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Helper to add if list is long */}
                            {addingToColumn !== column && (
                                <div className="p-2 pt-0 w-full bg-inherit rounded-b-xl">
                                    <button
                                        className="w-full py-1.5 flex items-center justify-center gap-1 text-xs font-medium text-muted-foreground hover:bg-background/80 hover:text-primary transition-colors rounded-md"
                                        onClick={() => setAddingToColumn(column)}
                                    >
                                        <Plus className="h-3 w-3" /> Create Issue
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
