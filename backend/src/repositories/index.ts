export * from './baseRepository';
export { objectRepository } from './objectRepository';
export { userRepository } from './userRepository';
export { fileRepository } from './fileRepository';
export { savedListRepository } from './savedListRepository';
export { reportRepository } from './reportRepository';
export { locationRepository } from './locationRepository';

export { ObjectRepository } from './objectRepository';
export { UserRepository } from './userRepository';
export { FileRepository } from './fileRepository';
export { SavedListRepository } from './savedListRepository';
export { ReportRepository } from './reportRepository';
export { LocationRepository } from './locationRepository';

import { objectRepository } from './objectRepository';
import { userRepository } from './userRepository';
import { fileRepository } from './fileRepository';
import { savedListRepository } from './savedListRepository';
import { reportRepository } from './reportRepository';
import { locationRepository } from './locationRepository';

export function createRepositories() {
  return {
    object: objectRepository,
    user: userRepository,
    file: fileRepository,
    savedList: savedListRepository,
    report: reportRepository,
    location: locationRepository,
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
