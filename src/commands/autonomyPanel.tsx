import React, { useEffect, useMemo, useState } from 'react';
import { Box, Text, useInput } from '@anthropic/ink';
import { Dialog } from '@anthropic/ink';
import { useRegisterOverlay } from '../context/overlayContext.js';
import type { LocalJSXCommandOnDone } from '../types/command.js';
import { getAutonomyCommandText, getAutonomyDeepSectionText, getAutonomyStatusText } from '../cli/handlers/autonomy.js';
import { listAutonomyFlows, type AutonomyFlowRecord } from '../utils/autonomyFlows.js';

type AutonomyAction = {
  label: string;
  description: string;
  run: () => Promise<string>;
};

const BASE_AUTONOMY_PANEL_ACTION_COUNT = 14;
const ACTION_LABEL_COLUMN_WIDTH = 24;

export function getAutonomyPanelBaseActionCountForTests(): number {
  return BASE_AUTONOMY_PANEL_ACTION_COUNT;
}

function AutonomyPanel({ onDone }: { onDone: LocalJSXCommandOnDone }): React.ReactNode {
  useRegisterOverlay('autonomy-panel');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [flows, setFlows] = useState<AutonomyFlowRecord[]>([]);

  useEffect(() => {
    let cancelled = false;
    void listAutonomyFlows().then(items => {
      if (!cancelled) setFlows(items.slice(0, 5));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const actions = useMemo<AutonomyAction[]>(() => {
    const base: AutonomyAction[] = [
      {
        label: 'Overview',
        description: '显示运行与流程数量以及最新自动活动',
        run: () => getAutonomyStatusText(),
      },
      {
        label: 'Full deep status',
        description: '在一份诊断报告中打印所有本地自主功能',
        run: () => getAutonomyStatusText({ deep: true }),
      },
      {
        label: 'Auto mode',
        description: '检查自动权限模式是否可用及原因',
        run: () => getAutonomyDeepSectionText('auto-mode'),
      },
      {
        label: 'Runs summary',
        description: '显示排队/运行中/已完成/失败的运行总数和最新运行',
        run: () => getAutonomyDeepSectionText('runs'),
      },
      {
        label: 'Recent runs',
        description: '列出最近的自主运行 ID、触发器、状态和提示词',
        run: () => getAutonomyCommandText('runs 10'),
      },
      {
        label: 'Flows summary',
        description: '显示托管流程在排队/运行/等待状态下的总数',
        run: () => getAutonomyDeepSectionText('flows'),
      },
      {
        label: 'Recent flows',
        description: '列出最近托管流程的 ID、状态、当前步骤和目标',
        run: () => getAutonomyCommandText('flows 10'),
      },
      {
        label: 'Cron',
        description: '显示定时自主任务、持久性、重复周期和下次运行',
        run: () => getAutonomyDeepSectionText('cron'),
      },
      {
        label: 'Workflow runs',
        description: '显示持久化的 WorkflowTool 运行及其当前工作流步骤',
        run: () => getAutonomyDeepSectionText('workflow-runs'),
      },
      {
        label: 'Teams',
        description: '显示代理团队、队友后端、活动和待处理任务',
        run: () => getAutonomyDeepSectionText('teams'),
      },
      {
        label: 'Pipes',
        description: '显示用于终端消息的 UDS/命名管道和局域网注册表',
        run: () => getAutonomyDeepSectionText('pipes'),
      },
      {
        label: 'Runtime',
        description: '显示守护进程状态和活跃的后台或交互会话',
        run: () => getAutonomyDeepSectionText('runtime'),
      },
      {
        label: 'Remote Control',
        description: '显示桥接模式、基础 URL、token 状态和授权说明',
        run: () => getAutonomyDeepSectionText('remote-control'),
      },
      {
        label: 'RemoteTrigger',
        description: '显示最近的远程触发审计记录、失败和最新调用',
        run: () => getAutonomyDeepSectionText('remote-trigger'),
      },
    ];

    const flowActions = flows.flatMap<AutonomyAction>(flow => {
      const shortId = flow.flowId.slice(0, 8);
      const items: AutonomyAction[] = [
        {
          label: `Flow ${shortId}`,
          description: `${flow.status}: ${flow.goal}`,
          run: () => getAutonomyCommandText(`flow ${flow.flowId}`),
        },
      ];
      if (flow.status === 'waiting') {
        items.push({
          label: `Resume ${shortId}`,
          description: flow.currentStep ? `Resume waiting step: ${flow.currentStep}` : 'Resume waiting flow',
          run: () =>
            getAutonomyCommandText(`flow resume ${flow.flowId}`, {
              enqueueInMemory: true,
            }),
        });
      }
      if (
        flow.status === 'queued' ||
        flow.status === 'running' ||
        flow.status === 'waiting' ||
        flow.status === 'blocked'
      ) {
        items.push({
          label: `Cancel ${shortId}`,
          description: `Cancel ${flow.status} flow`,
          run: () =>
            getAutonomyCommandText(`flow cancel ${flow.flowId}`, {
              removeQueuedInMemory: true,
            }),
        });
      }
      return items;
    });

    return [...base, ...flowActions];
  }, [flows]);

  const selectCurrent = () => {
    const action = actions[selectedIndex];
    if (!action) return;
    void action.run().then(result => {
      onDone(result, { display: 'system' });
    });
  };

  useInput((_input, key) => {
    if (key.upArrow) {
      setSelectedIndex(index => Math.max(0, index - 1));
      return;
    }
    if (key.downArrow) {
      setSelectedIndex(index => Math.min(actions.length - 1, index + 1));
      return;
    }
    if (key.return) {
      selectCurrent();
    }
  });

  return (
    <Dialog
      title="Autonomy"
      subtitle={`${actions.length} actions`}
      onCancel={() => onDone('Autonomy panel dismissed', { display: 'system' })}
      color="background"
      hideInputGuide
    >
      <Box flexDirection="column">
        {actions.map((action, index) => (
          <Box key={`${action.label}-${index}`} flexDirection="row">
            <Text>{`${index === selectedIndex ? '›' : ' '} ${action.label}`.padEnd(ACTION_LABEL_COLUMN_WIDTH)}</Text>
            <Text dimColor>{action.description}</Text>
          </Box>
        ))}
        <Box marginTop={1}>
          <Text dimColor>↑/↓ select · Enter run · Esc close</Text>
        </Box>
      </Box>
    </Dialog>
  );
}

export async function call(onDone: LocalJSXCommandOnDone, _context: unknown, args?: string): Promise<React.ReactNode> {
  const trimmed = args?.trim() ?? '';
  if (trimmed) {
    const result = await getAutonomyCommandText(trimmed, {
      enqueueInMemory: true,
      removeQueuedInMemory: true,
    });
    onDone(result, { display: 'system' });
    return null;
  }

  return <AutonomyPanel onDone={onDone} />;
}
