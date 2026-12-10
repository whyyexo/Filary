import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/lib/i18n';
import { useKivoColors } from '@/lib/kivo/kivo-theme';
import { formatDueDate, type WorkTask } from '@/lib/kivo/work';
import { kivoSpacing } from '@/lib/kivo/tokens';

type WorkNextUpRowProps = {
  task: WorkTask;
  onToggle: (id: string) => void;
  showDivider?: boolean;
};

export function WorkNextUpRow({ task, onToggle, showDivider = true }: WorkNextUpRowProps) {
  const colors = useKivoColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { locale } = useI18n();
  const lang = locale === 'fr' ? 'fr' : 'en';
  const due = formatDueDate(task.dueDate, lang);
  const dueShort = due.label.replace(/^Due |^Éch\. /, '');

  const toggle = () => {
    void Haptics.selectionAsync();
    onToggle(task.id);
  };

  const dueStyle =
    due.urgency === 'overdue'
      ? styles.dueDanger
      : due.urgency === 'today'
        ? styles.dueToday
        : styles.dueNormal;

  return (
    <>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        onPress={toggle}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
          {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>

        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text
              style={[styles.title, task.completed && styles.titleDone]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            <Text style={[styles.due, dueStyle]}>{dueShort}</Text>
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {task.projectTitle}
            <Text style={styles.metaSep}> · </Text>
            {task.clientName}
          </Text>
        </View>
      </Pressable>
      {showDivider ? <View style={styles.divider} /> : null}
    </>
  );
}

function createStyles(colors: ReturnType<typeof useKivoColors>) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: kivoSpacing.md,
      paddingVertical: kivoSpacing.md,
    },
    rowPressed: {
      opacity: 0.7,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 1,
    },
    checkboxDone: {
      backgroundColor: colors.text,
      borderColor: colors.text,
    },
    checkmark: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 12,
      color: colors.background,
      marginTop: -1,
    },
    body: {
      flex: 1,
      minWidth: 0,
      gap: 4,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: kivoSpacing.md,
    },
    title: {
      flex: 1,
      fontFamily: 'Sohne-Kraftig',
      fontSize: 15,
      color: colors.text,
      letterSpacing: -0.25,
      lineHeight: 20,
    },
    titleDone: {
      color: colors.textMuted,
      textDecorationLine: 'line-through',
    },
    due: {
      fontFamily: 'Sohne-Kraftig',
      fontSize: 13,
      letterSpacing: -0.1,
      marginTop: 2,
      flexShrink: 0,
    },
    dueNormal: {
      color: colors.textMuted,
    },
    dueToday: {
      color: colors.text,
    },
    dueDanger: {
      color: colors.danger,
    },
    meta: {
      fontFamily: 'Sohne-Buch',
      fontSize: 13,
      color: colors.textSecondary,
    },
    metaSep: {
      color: colors.textMuted,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginLeft: 22 + kivoSpacing.md,
    },
  });
}
