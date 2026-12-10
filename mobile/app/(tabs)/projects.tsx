import { useCallback, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import { MenuEnterShell } from '@/components/home/MenuEnterShell';
import { ClientsSearchBar } from '@/components/clients/ClientsSearchBar';
import { WorkEmptyState } from '@/components/work/WorkEmptyState';
import { WorkNextUpRow } from '@/components/work/WorkNextUpRow';
import { WorkProjectRow } from '@/components/work/WorkProjectRow';
import { WorkShell } from '@/components/work/WorkShell';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import { getWorkCopy, sectionTitleForTab } from '@/lib/i18n/work-labels';
import { useI18n } from '@/lib/i18n';
import { useDemo } from '@/lib/kivo/demo';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { markTabDetailNavigation } from '@/lib/kivo/tab-enter';
import {
  filterProjectsByQuery,
  filterProjectsByTab,
  getNextUpTasks,
  getWorkProjects,
  getWorkTasks,
  sortProjects,
  type WorkTab,
} from '@/lib/kivo/work';
import { kivoSpacing } from '@/lib/kivo/tokens';

export default function WorkScreen() {
  const router = useRouter();
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const copy = getWorkCopy(locale);
  const { demoEnabled } = useDemo();

  const [tab, setTab] = useState<WorkTab>('active');
  const [query, setQuery] = useState('');
  const [taskState, setTaskState] = useState<Record<string, boolean>>({});
  const [dataVersion, setDataVersion] = useState(0);

  const projects = useMemo(
    () => sortProjects(filterProjectsByTab(getWorkProjects(demoEnabled), tab)),
    [demoEnabled, tab, dataVersion]
  );
  const filteredProjects = useMemo(
    () => filterProjectsByQuery(projects, query),
    [projects, query]
  );

  const tasks = useMemo(() => {
    return getWorkTasks(demoEnabled).map((t) => ({
      ...t,
      completed: taskState[t.id] ?? t.completed,
    }));
  }, [demoEnabled, taskState, dataVersion]);

  const nextUp = useMemo(() => getNextUpTasks(tasks), [tasks]);
  const showNextUp = tab === 'active' && nextUp.length > 0 && !query.trim();

  const openProject = (id: string) => {
    markTabDetailNavigation('work');
    router.push(`/work/${id}`);
  };

  const toggleTask = (id: string) => {
    setTaskState((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? tasks.find((t) => t.id === id)?.completed),
    }));
  };

  const handleRefresh = useCallback(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    setDataVersion((v) => v + 1);
  }, []);

  const stubCreate = () => {
    Alert.alert(copy.empty.action, locale === 'fr' ? 'Bientôt disponible.' : 'Coming soon.');
  };

  const isEmpty = filteredProjects.length === 0;
  const hasSearch = query.trim().length > 0;

  const emptyCopy = hasSearch
    ? { title: copy.empty.searchTitle, subtitle: copy.empty.searchSubtitle }
    : tab === 'active'
      ? { title: copy.empty.title, subtitle: copy.empty.subtitle }
      : tab === 'upcoming'
        ? { title: copy.empty.upcomingTitle, subtitle: copy.empty.upcomingSubtitle }
        : { title: copy.empty.completedTitle, subtitle: copy.empty.completedSubtitle };

  const showCreateAction = tab === 'active' && !hasSearch;

  return (
    <WorkShell onRefresh={handleRefresh}>
      <MenuEnterShell replayOnFocus enterKey="work" delay={70} scaleOnEnter={false}>
        <ClientsSearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={copy.searchPlaceholder}
        />
      </MenuEnterShell>

      <MenuEnterShell replayOnFocus enterKey="work" delay={100} scaleOnEnter={false}>
        <View style={styles.tabs}>
          <SegmentedTabs
            options={(
              ['active', 'upcoming', 'completed'] as const
            ).map((id) => ({ id, label: copy.tabs[id] }))}
            value={tab}
            onChange={setTab}
          />
        </View>
      </MenuEnterShell>

      {showNextUp ? (
        <MenuEnterShell replayOnFocus enterKey="work" delay={130} scaleOnEnter={false}>
          <Text style={styles.sectionTitle}>{copy.sections.nextUp}</Text>
          <View style={styles.nextUpList}>
            {nextUp.map((task, index) => (
              <WorkNextUpRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                showDivider={index < nextUp.length - 1}
              />
            ))}
          </View>
        </MenuEnterShell>
      ) : null}

      <MenuEnterShell replayOnFocus enterKey="work" delay={showNextUp ? 170 : 130} scaleOnEnter={false}>
        <Text style={[styles.sectionTitle, showNextUp && styles.sectionTitleSpaced]}>
          {sectionTitleForTab(tab, copy)}
        </Text>

        {isEmpty ? (
          <WorkEmptyState
            title={emptyCopy.title}
            subtitle={emptyCopy.subtitle}
            actionLabel={copy.empty.action}
            onAction={showCreateAction ? stubCreate : undefined}
          />
        ) : (
          <View style={styles.list}>
            {filteredProjects.map((project, index) => (
              <WorkProjectRow
                key={project.id}
                project={project}
                onPress={() => openProject(project.id)}
                showDivider={index < filteredProjects.length - 1}
              />
            ))}
          </View>
        )}
      </MenuEnterShell>
    </WorkShell>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    tabs: {
      marginTop: kivoSpacing.lg,
      marginBottom: kivoSpacing.xs,
    },
    sectionTitle: {
      marginTop: kivoSpacing.xl,
      marginBottom: kivoSpacing.sm,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.textMuted,
      letterSpacing: 0.1,
      textTransform: 'uppercase',
    },
    sectionTitleSpaced: {
      marginTop: kivoSpacing.xl + kivoSpacing.sm,
    },
    nextUpList: {
      marginTop: kivoSpacing.xs,
      marginBottom: kivoSpacing.xs,
    },
    list: {
      marginTop: kivoSpacing.xs,
    },
  });
}
