import * as React from 'react';
import { Box, Text } from '@anthropic/ink';
import { PromptInputHelpMenu } from '../PromptInput/PromptInputHelpMenu.js';

export function General(): React.ReactNode {
  return (
    <Box flexDirection="column" paddingY={1} gap={1}>
      <Box flexDirection="column" gap={1}>
        <Text bold>快速开始</Text>
        <Box flexDirection="column">
          <Text>
            <Text bold>1. </Text>
            <Text>提问或描述任务 — Claude 会浏览你的代码并回应。</Text>
          </Text>
          <Text>
            <Text bold>2. </Text>
            <Text>Claude 需要修改文件或执行命令时，由你逐个确认。</Text>
          </Text>
          <Text>
            <Text bold>3. </Text>
            <Text>Type </Text>
            <Text bold>/commit</Text>
            <Text> 提交改动，</Text>
            <Text bold>/help</Text>
            <Text> 查看命令，或 </Text>
            <Text bold>?</Text>
            <Text> 查看快捷键。</Text>
          </Text>
        </Box>
      </Box>
      <Box flexDirection="column">
        <Box>
          <Text bold>快捷键</Text>
        </Box>
        <PromptInputHelpMenu gap={2} fixedWidth={true} />
      </Box>
    </Box>
  );
}
