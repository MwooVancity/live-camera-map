// Guides come only from files that pass ops/harness/guide-gate.mjs (owner 2026-11-29: all old guides deleted, start over behind a gate).
import { passedGuides } from '../../../ops/harness/guide-gate.mjs';
import { resolve } from 'node:path';
export const GUIDES = passedGuides(resolve(process.cwd(), '..'));
