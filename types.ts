export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
}

export interface Set {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  exercise: Exercise;
  sets: Set[];
  notes?: string;
}

export interface Workout {
  id: string;
  name: string;
  date: string;
  exercises: WorkoutExercise[];
  duration?: number;
  completed: boolean;
}

export interface WorkoutTemplate {
  id: string;
  name: string;
  exercises: {
    exerciseId: string;
    exercise: Exercise;
    targetSets: number;
    targetReps: number;
    targetWeight?: number;
  }[];
}

export interface PersonalRecord {
  exerciseId: string;
  exercise: Exercise;
  weight: number;
  reps: number;
  date: string;
  oneRepMax: number;
}

export interface WorkoutGoal {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string;
  completed: boolean;
  type: 'weight' | 'reps' | 'workouts' | 'duration';
}

export interface ExerciseHistory {
  exerciseId: string;
  sessions: {
    date: string;
    sets: { reps: number; weight: number }[];
    volume: number;
  }[];
}