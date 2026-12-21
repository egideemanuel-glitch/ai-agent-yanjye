import type { SubjectTrack } from '../types';
import { TRACKS_A_TO_E } from './schoolDataA_E';
import { TRACKS_F_TO_I } from './schoolDataF_I';
import { PRIMARY_SECONDARY_UNI_TRACKS } from './schoolDataPrimarySecondaryUni';

export const SCHOOL_TRACKS: SubjectTrack[] = [
  ...PRIMARY_SECONDARY_UNI_TRACKS,
  ...TRACKS_A_TO_E,
  ...TRACKS_F_TO_I,
];

export const TOTAL_LESSONS = SCHOOL_TRACKS.reduce(
  (sum, track) => sum + track.lessons.length,
  0
);
