export type EquipmentType =
  | 'barbell'
  | 'dumbbell'
  | 'cable_machine'
  | 'plate_loaded_machine'
  | 'smith_machine'
  | 'bodyweight'
  | 'resistance_band'
  | 'kettlebell'
  | 'other';

export interface WorkoutSession {
  id: string;
  startedAt: string;
  endedAt?: string;
  exercises: ExerciseEntry[];
}

export interface ExerciseEntry {
  id: string;
  sessionId: string;
  timestamp: string;
  exerciseName: string;
  equipmentType: EquipmentType;
  weight: number;
  weightUnit: 'lbs' | 'kg';
  sets?: number;
  reps?: number;
  imageUrl?: string;
  confidence: 'high' | 'medium' | 'low';
  userConfirmed: boolean;
  notes?: string;
}

export interface AIAnalysisResult {
  equipmentType: EquipmentType;
  weight: number;
  weightUnit: 'lbs' | 'kg';
  exerciseName: string;
  confidence: 'high' | 'medium' | 'low';
  alternatives: string[];
  reasoning: string;
}

export interface WeekStats {
  workoutsCompleted: number;
  totalVolume: number;
  streak: number;
  weightUnit: 'lbs' | 'kg';
}
