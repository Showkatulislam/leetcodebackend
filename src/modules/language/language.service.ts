import { findActiveLanguages } from './language.repository.js';

export const getActiveLanguages = async () => {
  const languages = await findActiveLanguages();

  return languages;
};
