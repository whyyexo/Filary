import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChevronLeftIcon } from '@/components/icons/ChevronLeftIcon';
import { WorkProgressBar } from '@/components/work/WorkProgressBar';
import { WorkTaskRow } from '@/components/work/WorkTaskRow';
import { KivoPillButton } from '@/components/ui/KivoPillButton';
import { getWorkCopy } from '@/lib/i18n/work-labels';
import { useI18n } from '@/lib/i18n';
import { formatCurrency } from '@/lib/kivo/locale';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import {
  formatDueDate,
  getTasksForProject,
  type WorkProject,
  type WorkTask,
} from '@/lib/kivo/work';
import { kivoSpacing } from '@/lib/kivo/tokens';

type ProjectHubProps = {
  project: WorkProject;
  tasks: WorkTask[];
};

export function ProjectHub({ project, tasks: initialTasks }: ProjectHubProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { locale } = useI18n();
  const copy = getWorkCopy(locale);
  const lang = locale === 'fr' ? 'fr' : 'en';
  const due = formatDueDate(project.dueDate, lang);

  const [taskState, setTaskState] = useState<Record<string, boolean>>({});
  const tasks = initialTasks.map((t) => ({
    ...t,
    completed: taskState[t.id] ?? t.completed,
  }));

  const amountLabel = project.amount
    ? copy.hub.projectValue(formatCurrency(project.amount).formatted)
    : null;

  const dueStyle =
    due.urgency === 'overdue'
      ? styles.dueDanger
      : due.urgency === 'today'
        ? styles.dueStrong
        : styles.dueNormal;

  const goBack = () => {
    void Haptics.selectionAsync();
    router.back();
  };

  const openClient = () => {
    void Haptics.selectionAsync();
    router.push(`/client/${project.clientId}`);
  };

  const toggleTask = (id: string) => {
    setTaskState((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? tasks.find((t) => t.id === id)?.completed),
    }));
  };

  const stubAction = () => {
    void Haptics.selectionAsync();
  };

  const hubTabs = [
    copy.hub.deliverables,
    copy.hub.files,
    copy.hub.messages,
    copy.hub.activity,
    copy.hub.payments,
  ];

  return (
    <View style={[styles.screen, { paddingTop: insets.top + kivoSpacing.xs }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + kivoSpacing.xxl },
        ]}
      >
        <KivoPillButton
          variant="secondary"
          compact
          accessibilityLabel={copy.hub.back}
          label={copy.hub.back}
          icon={<ChevronLeftIcon size={18} color={colors.icon} />}
          onPress={goBack}
          style={styles.backBtn}
        />

        <View style={styles.projectCard}>
          <Text style={styles.kicker}>{copy.title}</Text>
          <Text style={styles.title}>{project.title}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={openClient}
            style={({ pressed }) => [styles.clientRow, pressed && styles.clientPressed]}
          >
            <View style={styles.clientAvatar}>
              <Text style={styles.clientInitial}>{project.clientName.slice(0, 1)}</Text>
            </View>
            <Text style={styles.client}>{project.clientName}</Text>
          </Pressable>

          {amountLabel ? <Text style={styles.amount}>{amountLabel}</Text> : null}

          <View style={styles.progressBlock}>
            <View style={styles.progressMeta}>
              <Text style={styles.progressLabel}>{copy.hub.progress}</Text>
              <Text style={styles.progressPct}>
                {copy.progressComplete(project.progress)}
              </Text>
            </View>
            <WorkProgressBar progress={project.progress} />
          </View>

          <Text style={[styles.due, dueStyle]}>{due.label}</Text>

          {project.waitingLabel ? (
            <Text style={styles.waiting}>{project.waitingLabel}</Text>
          ) : null}
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>{copy.hub.tasks}</Text>
          <Text style={styles.taskCount}>{tasks.length}</Text>
        </View>
        <View style={styles.taskPanel}>
          {tasks.length === 0 ? (
            <Text style={styles.emptyTasks}>{copy.hub.noTasks}</Text>
          ) : (
            <View style={styles.taskList}>
              {tasks.map((task, index) => (
                <WorkTaskRow
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  showDivider={index < tasks.length - 1}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scroll: {
      paddingHorizontal: kivoSpacing.lg,
    },
    backBtn: {
      alignSelf: 'flex-start',
      marginBottom: kivoSpacing.md,
      paddingLeft: 10,
      paddingRight: 14,
    },
    projectCard: {
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      borderRadius: 20,
      padding: kivoSpacing.lg,
      gap: 8,
      marginBottom: kivoSpacing.xl,
    },
    kicker: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: colors.textMuted,
    },
    title: {
      fontFamily: 'Sohne-Leicht',
      fontSize: 30,
      lineHeight: 35,
      color: colors.text,
      letterSpacing: -0.7,
    },
    clientRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 2,
    },
    clientAvatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.elevated,
    },
    clientInitial: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 11,
      color: colors.textSecondary,
    },
    client: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    clientPressed: {
      opacity: 0.65,
    },
    amount: {
      alignSelf: 'flex-start',
      marginTop: 4,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.elevated,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.text,
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.2,
    },
    progressBlock: {
      marginTop: kivoSpacing.md,
      gap: kivoSpacing.sm,
    },
    progressMeta: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.1,
    },
    progressPct: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      color: colors.accent,
    },
    due: {
      marginTop: kivoSpacing.sm,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 14,
      letterSpacing: -0.1,
    },
    dueNormal: {
      color: colors.textMuted,
    },
    dueStrong: {
      color: colors.accent,
    },
    dueDanger: {
      color: colors.danger,
    },
    waiting: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: kivoSpacing.sm,
    },
    sectionTitle: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 17,
      color: colors.text,
      letterSpacing: -0.25,
    },
    taskCount: {
      minWidth: 24,
      paddingHorizontal: 7,
      paddingVertical: 3,
      borderRadius: 999,
      overflow: 'hidden',
      textAlign: 'center',
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      color: colors.textSecondary,
      backgroundColor: colors.elevated,
    },
    taskPanel: {
      backgroundColor: colors.surface,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
      borderRadius: 20,
      paddingHorizontal: kivoSpacing.lg,
    },
    emptyTasks: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textMuted,
      paddingVertical: kivoSpacing.lg,
    },
    taskList: {
      paddingVertical: kivoSpacing.xs,
    },
  });
}
