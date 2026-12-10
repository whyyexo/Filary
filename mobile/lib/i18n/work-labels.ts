import type { LocaleCode } from '@/lib/i18n/translations';
import type { WorkTab } from '@/lib/kivo/work';

type WorkCopy = {
  title: string;
  searchPlaceholder: string;
  tabs: Record<WorkTab, string>;
  sections: {
    nextUp: string;
    activeWork: string;
    upcoming: string;
    completed: string;
  };
  progressComplete: (pct: number) => string;
  empty: {
    title: string;
    subtitle: string;
    action: string;
    upcomingTitle: string;
    upcomingSubtitle: string;
    completedTitle: string;
    completedSubtitle: string;
    searchTitle: string;
    searchSubtitle: string;
  };
  hub: {
    back: string;
    progress: string;
    tasks: string;
    deliverables: string;
    files: string;
    messages: string;
    activity: string;
    payments: string;
    projectValue: (amount: string) => string;
    noTasks: string;
  };
};

const EN: WorkCopy = {
  title: 'Work',
  searchPlaceholder: 'Search projects...',
  tabs: {
    active: 'Active',
    upcoming: 'Upcoming',
    completed: 'Completed',
  },
  sections: {
    nextUp: 'Next up',
    activeWork: 'Active work',
    upcoming: 'Upcoming',
    completed: 'Completed',
  },
  progressComplete: (pct) => `${pct}% complete`,
  empty: {
    title: 'No active work yet',
    subtitle: 'Projects and tasks you create will appear here.',
    action: 'Create project',
    upcomingTitle: 'Nothing upcoming',
    upcomingSubtitle: 'Scheduled projects will show up here.',
    completedTitle: 'No completed projects',
    completedSubtitle: 'Finished work will be archived here.',
    searchTitle: 'No results',
    searchSubtitle: 'Try a different search term.',
  },
  hub: {
    back: 'Work',
    progress: 'Progress',
    tasks: 'Tasks',
    deliverables: 'Deliverables',
    files: 'Files',
    messages: 'Messages',
    activity: 'Activity',
    payments: 'Payments',
    projectValue: (amount) => `${amount} project`,
    noTasks: 'No tasks for this project.',
  },
};

const FR: WorkCopy = {
  title: 'Travail',
  searchPlaceholder: 'Rechercher un projet...',
  tabs: {
    active: 'Actifs',
    upcoming: 'À venir',
    completed: 'Terminés',
  },
  sections: {
    nextUp: 'Prochainement',
    activeWork: 'Travail actif',
    upcoming: 'À venir',
    completed: 'Terminés',
  },
  progressComplete: (pct) => `${pct} % complété`,
  empty: {
    title: 'Aucun travail actif',
    subtitle: 'Les projets et tâches que vous créez apparaîtront ici.',
    action: 'Créer un projet',
    upcomingTitle: 'Rien à venir',
    upcomingSubtitle: 'Les projets planifiés apparaîtront ici.',
    completedTitle: 'Aucun projet terminé',
    completedSubtitle: 'Les travaux terminés seront archivés ici.',
    searchTitle: 'Aucun résultat',
    searchSubtitle: 'Essayez un autre terme de recherche.',
  },
  hub: {
    back: 'Travail',
    progress: 'Avancement',
    tasks: 'Tâches',
    deliverables: 'Livrables',
    files: 'Fichiers',
    messages: 'Messages',
    activity: 'Activité',
    payments: 'Paiements',
    projectValue: (amount) => `Projet ${amount}`,
    noTasks: 'Aucune tâche pour ce projet.',
  },
};

export function getWorkCopy(locale: LocaleCode): WorkCopy {
  return locale === 'fr' ? FR : EN;
}

export function sectionTitleForTab(tab: WorkTab, copy: WorkCopy): string {
  if (tab === 'active') return copy.sections.activeWork;
  if (tab === 'upcoming') return copy.sections.upcoming;
  return copy.sections.completed;
}
