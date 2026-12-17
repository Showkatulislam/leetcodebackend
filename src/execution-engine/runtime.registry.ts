import type { SupportedLanguage } from './execution.types.js';

export interface runtimeConfig {
  language: SupportedLanguage;
  image: string;
  sourceFile: string;
  executableFile?: string;
  compileCommand?: string[];
  executeCommand: string[];
}

const runTimeRegistry: Record<SupportedLanguage, runtimeConfig> = {
  python: {
    language: 'python',
    image: 'python:3.12-slim',
    sourceFile: 'main.py',
    executeCommand: ['python', '-I', '-B', 'main.py'],
  },
  cpp: {
    language: 'cpp',
    image: 'gcc:13',
    sourceFile: 'main.cpp',
    executableFile: 'main',
    compileCommand: ['g++', '-std=c++17', '-O2', '-pipe', 'main.cpp', '-o', 'main'],
    executeCommand: ['./main'],
  },
};

export const getRunTime = (language: SupportedLanguage): runtimeConfig => {
  return runTimeRegistry[language];
};

export const getSupportedLanguages = (): SupportedLanguage[] => {
  return Object.keys(runTimeRegistry) as SupportedLanguage[];
};
