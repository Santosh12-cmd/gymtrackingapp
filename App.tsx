import { useState } from 'react';
import { Plus, BarChart3, List, Target, Trophy, Clock, BookOpen, History } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { WorkoutForm } from './components/WorkoutForm';
import { WorkoutList } from './components/WorkoutList';
import { Stats } from './components/Stats';
import { WorkoutTemplates } from './components/WorkoutTemplates';
import { PersonalRecords } from './components/PersonalRecords';
import { Goals } from './components/Goals';
import { ExerciseHistory } from './components/ExerciseHistory';
import { Timer } from './components/Timer';
import { Workout, WorkoutTemplate, PersonalRecord, WorkoutGoal } from './types';

type View = 'list' | 'stats' | 'form' | 'templates' | 'records' | 'goals' | 'history' | 'timer';

function App() {
  const [workouts, setWorkouts] = useLocalStorage<Workout[]>('gym-workouts', []);
  const [templates, setTemplates] = useLocalStorage<WorkoutTemplate[]>('gym-templates', []);
  const [records, setRecords] = useLocalStorage<PersonalRecord[]>('gym-records', []);
  const [goals, setGoals] = useLocalStorage<WorkoutGoal[]>('gym-goals', []);
  const [currentView, setCurrentView] = useState<View>('list');
  const [currentWorkoutDuration, setCurrentWorkoutDuration] = useState(0);

  const calculateOneRepMax = (weight: number, reps: number) => {
    return Math.round(weight / (1.0278 - 0.0278 * reps));
  };

  const updatePersonalRecords = (workout: Workout) => {
    const newRecords: PersonalRecord[] = [];
    
    workout.exercises.forEach(workoutExercise => {
      const bestSet = workoutExercise.sets.reduce((best, current) => {
        const bestOneRM = calculateOneRepMax(best.weight, best.reps);
        const currentOneRM = calculateOneRepMax(current.weight, current.reps);
        return currentOneRM > bestOneRM ? current : best;
      });

      if (bestSet.weight > 0 && bestSet.reps > 0) {
        const existingRecord = records.find(r => r.exerciseId === workoutExercise.exerciseId);
        const newOneRM = calculateOneRepMax(bestSet.weight, bestSet.reps);
        
        if (!existingRecord || newOneRM > existingRecord.oneRepMax) {
          newRecords.push({
            exerciseId: workoutExercise.exerciseId,
            exercise: workoutExercise.exercise,
            weight: bestSet.weight,
            reps: bestSet.reps,
            date: workout.date,
            oneRepMax: newOneRM
          });
        }
      }
    });

    if (newRecords.length > 0) {
      const updatedRecords = [...records];
      newRecords.forEach(newRecord => {
        const existingIndex = updatedRecords.findIndex(r => r.exerciseId === newRecord.exerciseId);
        if (existingIndex >= 0) {
          updatedRecords[existingIndex] = newRecord;
        } else {
          updatedRecords.push(newRecord);
        }
      });
      setRecords(updatedRecords);
    }
  };

  const handleSaveWorkout = (workout: Workout) => {
    const workoutWithDuration = {
      ...workout,
      duration: currentWorkoutDuration > 0 ? Math.floor(currentWorkoutDuration / 60) : undefined,
      completed: true
    };
    
    setWorkouts([workoutWithDuration, ...workouts]);
    updatePersonalRecords(workoutWithDuration);
    setCurrentWorkoutDuration(0);
    setCurrentView('list');
  };

  const handleDeleteWorkout = (id: string) => {
    if (confirm('Are you sure you want to delete this workout?')) {
      setWorkouts(workouts.filter(w => w.id !== id));
    }
  };

  const handleSaveTemplate = (template: WorkoutTemplate) => {
    setTemplates([template, ...templates]);
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Are you sure you want to delete this template?')) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  const handleStartFromTemplate = (_template: WorkoutTemplate) => {
    // This would ideally pre-populate the workout form with template data
    // For now, we'll just switch to the form view
    setCurrentView('form');
  };

  const handleSaveGoal = (goal: WorkoutGoal) => {
    setGoals([goal, ...goals]);
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  const handleUpdateGoal = (updatedGoal: WorkoutGoal) => {
    setGoals(goals.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  };

  return (
    <div className="container">
      <header className="text-center mb-4">
        <h1 className="gradient-text">💪 Gym Tracker</h1>
        <p>Track your workouts and monitor your progress</p>
      </header>

      <nav className="card">
        <div className="flex-between">
          <div className="flex" style={{ flexWrap: 'wrap', gap: '8px' }}>
            <button
              className={`btn ${currentView === 'list' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('list')}
            >
              <List size={16} className="floating" /> Workouts
            </button>
            <button
              className={`btn ${currentView === 'stats' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('stats')}
            >
              <BarChart3 size={16} className="floating" /> Stats
            </button>
            <button
              className={`btn ${currentView === 'templates' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('templates')}
            >
              <BookOpen size={16} className="floating" /> Templates
            </button>
            <button
              className={`btn ${currentView === 'records' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('records')}
            >
              <Trophy size={16} className="floating" /> Records
            </button>
            <button
              className={`btn ${currentView === 'goals' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('goals')}
            >
              <Target size={16} className="floating" /> Goals
            </button>
            <button
              className={`btn ${currentView === 'history' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('history')}
            >
              <History size={16} className="floating" /> History
            </button>
            <button
              className={`btn ${currentView === 'timer' ? 'btn-primary' : 'btn-secondary'} interactive`}
              onClick={() => setCurrentView('timer')}
            >
              <Clock size={16} className="floating" /> Timer
            </button>
          </div>
          
          <button
            className="btn btn-primary interactive"
            onClick={() => setCurrentView('form')}
          >
            <Plus size={16} className="floating" /> New Workout
          </button>
        </div>
      </nav>

      <main>
        {currentView === 'form' && (
          <WorkoutForm
            onSave={handleSaveWorkout}
            onCancel={() => setCurrentView('list')}
          />
        )}

        {currentView === 'list' && (
          <WorkoutList
            workouts={workouts}
            onDeleteWorkout={handleDeleteWorkout}
          />
        )}

        {currentView === 'stats' && (
          <Stats workouts={workouts} />
        )}

        {currentView === 'templates' && (
          <WorkoutTemplates
            templates={templates}
            onSaveTemplate={handleSaveTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onStartFromTemplate={handleStartFromTemplate}
          />
        )}

        {currentView === 'records' && (
          <PersonalRecords records={records} />
        )}

        {currentView === 'goals' && (
          <Goals
            goals={goals}
            onSaveGoal={handleSaveGoal}
            onDeleteGoal={handleDeleteGoal}
            onUpdateGoal={handleUpdateGoal}
          />
        )}

        {currentView === 'history' && (
          <ExerciseHistory workouts={workouts} />
        )}

        {currentView === 'timer' && (
          <Timer onTimeUpdate={setCurrentWorkoutDuration} />
        )}
      </main>
    </div>
  );
}

export default App;