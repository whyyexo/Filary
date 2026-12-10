export type WorkTab = 'active' | 'upcoming' | 'completed';

export type ProjectStatus = 'active' | 'upcoming' | 'completed' | 'waiting' | 'blocked';

export type DueUrgency = 'overdue' | 'today' | 'tomorrow' | 'soon' | 'normal' | 'none';

export type WorkProject = {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  progress: number;
  dueDate: string | null;
  amount?: number;
  status: ProjectStatus;
  waitingLabel?: string;
};

export type WorkTask = {
  id: string;
  projectId: string;
  projectTitle: string;
  clientName: string;
  title: string;
  dueDate: string | null;
  completed: boolean;
};

const DEMO_PROJECTS: WorkProject[] = [
  {
    id: 'p1',
    title: 'Website redesign',
    clientId: 'olivia-martin',
    clientName: 'Olivia Martin',
    progress: 80,
    dueDate: '2026-10-14',
    amount: 2500,
    status: 'active',
  },
  {
    id: 'p2',
    title: 'Brand identity',
    clientId: 'john-smith',
    clientName: 'John Smith',
    progress: 45,
    dueDate: '2026-10-21',
    amount: 1800,
    status: 'active',
  },
  {
    id: 'p3',
    title: 'Shopify store refresh',
    clientId: 'sarah-chen',
    clientName: 'Sarah Chen',
    progress: 22,
    dueDate: '2026-10-30',
    amount: 4200,
    status: 'active',
    waitingLabel: 'Waiting for assets',
  },
  {
    id: 'p4',
    title: 'Landing page',
    clientId: 'alex-morgan',
    clientName: 'Alex Morgan',
    progress: 100,
    dueDate: '2026-09-28',
    amount: 980,
    status: 'active',
    waitingLabel: 'Awaiting payment',
  },
  {
    id: 'p5',
    title: 'Brand audit proposal',
    clientId: 'maya-brooks',
    clientName: 'Maya Brooks',
    progress: 0,
    dueDate: '2026-11-05',
    amount: 3200,
    status: 'upcoming',
  },
  {
    id: 'p6',
    title: 'Retainer — content kit',
    clientId: 'lucas-bernard',
    clientName: 'Lucas Bernard',
    progress: 0,
    dueDate: '2026-11-12',
    amount: 1320,
    status: 'upcoming',
  },
  {
    id: 'p7',
    title: 'Product photography',
    clientId: 'david-kim',
    clientName: 'David Kim',
    progress: 100,
    dueDate: '2026-09-10',
    amount: 960,
    status: 'completed',
  },
  {
    id: 'p8',
    title: 'Campaign microsite',
    clientId: 'emma-wilson',
    clientName: 'Emma Wilson',
    progress: 100,
    dueDate: '2026-06-12',
    amount: 3200,
    status: 'completed',
  },
];

const DEMO_TASKS: WorkTask[] = [
  {
    id: 't1',
    projectId: 'p1',
    projectTitle: 'Website redesign',
    clientName: 'Olivia Martin',
    title: 'Send homepage revision',
    dueDate: '2026-10-08',
    completed: false,
  },
  {
    id: 't2',
    projectId: 'p2',
    projectTitle: 'Brand identity',
    clientName: 'John Smith',
    title: 'Review logo concepts',
    dueDate: '2026-10-09',
    completed: false,
  },
  {
    id: 't3',
    projectId: 'p1',
    projectTitle: 'Website redesign',
    clientName: 'Olivia Martin',
    title: 'Export mobile assets',
    dueDate: '2026-10-10',
    completed: false,
  },
  {
    id: 't4',
    projectId: 'p3',
    projectTitle: 'Shopify store refresh',
    clientName: 'Sarah Chen',
    title: 'Map product collections',
    dueDate: '2026-10-11',
    completed: false,
  },
  {
    id: 't5',
    projectId: 'p5',
    projectTitle: 'Brand audit proposal',
    clientName: 'Maya Brooks',
    title: 'Draft discovery agenda',
    dueDate: '2026-10-12',
    completed: false,
  },
];

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function getDueUrgency(dueDate: string | null, now = new Date()): DueUrgency {
  if (!dueDate) return 'none';
  const due = startOfDay(new Date(`${dueDate}T12:00:00`));
  const today = startOfDay(now);
  const diff = Math.round((due.getTime() - today.getTime()) / 86_400_000);
  if (diff < 0) return 'overdue';
  if (diff === 0) return 'today';
  if (diff === 1) return 'tomorrow';
  if (diff <= 7) return 'soon';
  return 'normal';
}

export function formatDueDate(
  dueDate: string | null,
  locale: 'en' | 'fr',
  now = new Date()
): { label: string; urgency: DueUrgency } {
  const urgency = getDueUrgency(dueDate, now);
  if (!dueDate) {
    return { label: locale === 'fr' ? 'Sans échéance' : 'No deadline', urgency };
  }

  const due = new Date(`${dueDate}T12:00:00`);

  if (urgency === 'overdue') {
    return { label: locale === 'fr' ? 'En retard' : 'Overdue', urgency };
  }
  if (urgency === 'today') {
    return { label: locale === 'fr' ? "Aujourd'hui" : 'Today', urgency };
  }
  if (urgency === 'tomorrow') {
    return { label: locale === 'fr' ? 'Demain' : 'Tomorrow', urgency };
  }

  const label = due.toLocaleDateString(locale === 'fr' ? 'fr-CA' : 'en-CA', {
    month: 'short',
    day: 'numeric',
  });
  if (locale === 'fr') {
    return { label: `Éch. ${label}`, urgency };
  }
  return { label: `Due ${label}`, urgency };
}

function projectSortScore(project: WorkProject, now = new Date()): number {
  const urgency = getDueUrgency(project.dueDate, now);
  const urgencyRank: Record<DueUrgency, number> = {
    overdue: 0,
    today: 1,
    tomorrow: 2,
    soon: 3,
    normal: 4,
    none: 5,
  };
  return urgencyRank[urgency] * 1000 - project.progress;
}

export function getWorkProjects(demoEnabled: boolean): WorkProject[] {
  if (!demoEnabled) return [];
  return [...DEMO_PROJECTS];
}

export function getWorkTasks(demoEnabled: boolean): WorkTask[] {
  if (!demoEnabled) return [];
  return [...DEMO_TASKS];
}

export function getProjectById(demoEnabled: boolean, id: string): WorkProject | undefined {
  return getWorkProjects(demoEnabled).find((p) => p.id === id);
}

export function filterProjectsByTab(projects: WorkProject[], tab: WorkTab): WorkProject[] {
  if (tab === 'active') {
    return projects.filter((p) => p.status === 'active' || p.status === 'waiting' || p.status === 'blocked');
  }
  if (tab === 'upcoming') {
    return projects.filter((p) => p.status === 'upcoming');
  }
  return projects.filter((p) => p.status === 'completed');
}

export function sortProjects(projects: WorkProject[]): WorkProject[] {
  return [...projects].sort((a, b) => projectSortScore(a) - projectSortScore(b));
}

function taskSortScore(task: WorkTask, now = new Date()): number {
  return projectSortScore(
    {
      id: task.id,
      title: task.title,
      clientId: '',
      clientName: task.clientName,
      progress: 0,
      dueDate: task.dueDate,
      status: 'active',
    },
    now
  );
}

export function getNextUpTasks(tasks: WorkTask[], limit = 4): WorkTask[] {
  return [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => taskSortScore(a) - taskSortScore(b))
    .slice(0, limit);
}

export function getTasksForProject(tasks: WorkTask[], projectId: string): WorkTask[] {
  return tasks.filter((t) => t.projectId === projectId);
}

export function filterProjectsByQuery(projects: WorkProject[], query: string): WorkProject[] {
  const q = query.trim().toLowerCase();
  if (!q) return projects;
  return projects.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.clientName.toLowerCase().includes(q)
  );
}
