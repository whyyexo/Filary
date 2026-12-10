import { Redirect, useLocalSearchParams } from 'expo-router';

import { ProjectHub } from '@/components/work/ProjectHub';
import { useDemo } from '@/lib/kivo/demo';
import { getProjectById, getTasksForProject, getWorkTasks } from '@/lib/kivo/work';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { demoEnabled } = useDemo();
  const project = id ? getProjectById(demoEnabled, id) : undefined;
  const tasks = id ? getTasksForProject(getWorkTasks(demoEnabled), id) : [];

  if (!project) {
    return <Redirect href="/(tabs)/projects" />;
  }

  return <ProjectHub project={project} tasks={tasks} />;
}
