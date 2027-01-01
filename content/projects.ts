import type { ProjectMeta } from '@/lib/projects';

export const projects: ProjectMeta[] = [
  {
    slug: 'skyboard',
    title: 'Skyboard',
    description:
      'A whiteboard for handwritten notes, made for a pen on a Surface laptop. I built it after Microsoft Whiteboard went online-only. It has an endless canvas, pressure-sensitive pens, layers, sticky notes and rulers, and runs in the browser or as a desktop app.',
    tags: ['typescript', 'rust', 'tauri', 'canvas'],
    demo: { href: '/skyboard/index.html', note: 'Best with a pen or mouse' },
    repo: 'https://github.com/pav-anastasiadis/Skyboard',
  },
];
