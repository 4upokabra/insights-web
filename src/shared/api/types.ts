import type { components as Gateway } from './gateway';
import type { components as Ingest } from './ingest';

export type VideoPage = Ingest['schemas']['VideoPage'];
export type VideoSummary = Ingest['schemas']['VideoSummary'];
export type VideoStats = Ingest['schemas']['VideoStats'];
export type HourlyStat = Ingest['schemas']['HourlyStat'];
export type VideoSort = Ingest['schemas']['VideoSort'];

export type AskResponse = Gateway['schemas']['AskResponse'];
export type Citation = Gateway['schemas']['Citation'];
