import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ProjectsDataSchema, type ProjectsData } from './schema';

export function getDataPath(): string {
  return process.env.BOLONG_DATA_PATH ?? path.join(process.cwd(), 'data', 'projects.json');
}

export async function readData(filePath: string = getDataPath()): Promise<ProjectsData> {
  const raw = await fs.readFile(filePath, 'utf8');
  const json = JSON.parse(raw);
  return ProjectsDataSchema.parse(json);
}

export async function writeData(data: ProjectsData, filePath: string = getDataPath()): Promise<void> {
  const validated = ProjectsDataSchema.parse(data);
  await fs.writeFile(filePath, JSON.stringify(validated, null, 2) + '\n', 'utf8');
}
