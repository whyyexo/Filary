import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WorkProgressBar } from '@/components/work/WorkProgressBar';
import { getWorkCopy } from '@/lib/i18n/work-labels';
import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatDueDate, type WorkProject } from '@/lib/kivo/work';
import { kivoSpacing } from '@/lib/kivo/tokens';

type WorkProjectRowProps = {
  project: WorkProject;
  onPress: () => void;
  showDivider?: boolean;
};

export function WorkProjectRow({ project, onPress, showDivider = true }: WorkProjectRowProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const copy = getWorkCopy(locale);
  const lang = locale === 'fr' ? 'fr' : 'en';
  const due = formatDueDate(project.dueDate, lang);

  const handlePress = () => {
    void Haptics.selectionAsync();
    onPress();
  };

  const dueStyle =
    due.urgency === 'overdue'
      ? styles.dueDanger
      : due.urgency === 'today'
        ? styles.dueStrong
        : styles.dueNormal;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={handlePress}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={1}>
            {project.title}
          </Text>
          <Text style={styles.client} numberOfLines={1}>
            {project.clientName}
          </Text>

          <WorkProgressBar progress={project.progress} style={styles.progress} />

          <View style={styles.metaRow}>
            <Text
              style={[
                styles.progressLabel,
                project.progress > 0 && styles.progressLabelAccent,
              ]}
            >
              {copy.progressComplete(project.progress)}
            </Text>
            <Text style={[styles.due, dueStyle]}>{due.label}</Text>
          </View>

          {project.waitingLabel ? (
            <Text style={styles.waiting}>{project.waitingLabel}</Text>
          ) : null}
        </View>

        <Text style={styles.chevron}>›</Text>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.md,
    },
    rowPressed: {
      opacity: 0.65,
    },
    body: {
      flex: 1,
      minWidth: 0,
      gap: 4,
    },
    title: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 17,
      color: colors.text,
      letterSpacing: -0.35,
    },
    client: {
      fontFamily: 'Sohne-Buch',
      fontSize: 14,
      color: colors.textSecondary,
      letterSpacing: -0.1,
    },
    progress: {
      marginTop: kivoSpacing.sm,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: kivoSpacing.sm,
      marginTop: 6,
    },
    progressLabel: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textMuted,
    },
    due: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      letterSpacing: -0.1,
    },
    dueNormal: {
      color: colors.textMuted,
    },
    dueStrong: {
      color: colors.growth,
    },
    progressLabelAccent: {
      color: colors.growth,
      fontFamily: 'Sohne-Kraftig',
    },
    dueDanger: {
      color: colors.danger,
    },
    waiting: {
      marginTop: 2,
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    chevron: {
      fontFamily: 'Sohne-Buch',
      fontSize: 22,
      color: colors.textMuted,
      marginTop: -2,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
    },
  });
}
