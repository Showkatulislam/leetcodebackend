import type { ExecutionResult, SupportedLanguage } from '../../execution-engine/execution.types.js';

export interface ExecuteCodeRequest {
  sourceCode: string;
  language: SupportedLanguage;
  stdin?: string;
}

export type ExecuteCodeResponse = ExecutionResult;
