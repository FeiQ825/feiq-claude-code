import type { Command } from '../../commands.js'

const detach = {
  type: 'local',
  name: 'detach',
  description: '从子 CLI 断开（或断开所有已连接子会话）',
  supportsNonInteractive: false,
  load: () => import('./detach.js'),
} satisfies Command

export default detach
