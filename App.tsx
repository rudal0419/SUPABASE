
import React, { useState, useEffect, useCallback } from 'react';
import { format, addDays, subDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, isWeekend } from 'date-fns';
import { Calendar as CalendarIcon, Briefcase, User, Sparkles, ChevronLeft, ChevronRight, Plus, Trash2, CheckCircle, Circle, AlertCircle, AlertTriangle, RefreshCcw } from 'lucide-react';
import { supabase } from './lib/supabase';
import { Todo, Category, DayStatus, Priority } from './types';
import Calendar from './components/Calendar';
import TodoList from './components/TodoList';

const App: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState<Date>(new Date());

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const start = format(startOfMonth(viewMonth), 'yyyy-MM-dd');
      const end = format(endOfMonth(viewMonth), 'yyyy-MM-dd');

      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .gte('date', start)
        .lte('date', end);

      if (error) throw error;
      setTodos(data || []);
    } catch (error: any) {
      console.error('Supabase fetch error:', error);
      setErrorMsg(error.message || '데이터를 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [viewMonth]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleAutoMigration = useCallback(async (targetDate: Date) => {
    const targetStr = format(targetDate, 'yyyy-MM-dd');
    const yesterdayStr = format(subDays(targetDate, 1), 'yyyy-MM-dd');

    try {
      const { data: yesterdayHigh, error } = await supabase
        .from('todos')
        .select('*')
        .eq('date', yesterdayStr)
        .eq('is_completed', false)
        .eq('priority', 'high');

      if (error) throw error;

      if (yesterdayHigh && yesterdayHigh.length > 0) {
        const { data: targetDateTodos } = await supabase
          .from('todos')
          .select('title, category')
          .eq('date', targetStr);
        
        const toMigrate = yesterdayHigh.filter(u => 
          !targetDateTodos?.some(t => t.title === u.title && t.category === u.category)
        );

        if (toMigrate.length > 0) {
          const newTasks = toMigrate.map(t => ({
            title: t.title,
            date: targetStr,
            is_completed: false,
            priority: t.priority,
            category: t.category,
            emoji: t.emoji,
            location: t.location,
            image_url: t.image_url,
            notes: t.notes,
            color: t.color
          }));

          const { error: insertError } = await supabase.from('todos').insert(newTasks);
          if (insertError) throw insertError;
          fetchTodos();
        }
      }
    } catch (e) {
      console.error('Auto-migration failed:', e);
    }
  }, [fetchTodos]);

  useEffect(() => {
    handleAutoMigration(selectedDate);
  }, [selectedDate, handleAutoMigration]);

  const addTodo = async (
    title: string, 
    category: Category, 
    priority: Priority, 
    extra: { emoji?: string, location?: string, image_url?: string, notes?: string, color?: string }
  ) => {
    try {
      const newTodo = {
        title,
        date: format(selectedDate, 'yyyy-MM-dd'),
        category,
        priority,
        is_completed: false,
        ...extra
      };

      const { data, error } = await supabase.from('todos').insert([newTodo]).select();
      if (error) throw error;
      if (data) setTodos(prev => [...prev, data[0]]);
    } catch (error: any) {
      setErrorMsg(`할일 추가 실패: ${error.message}`);
    }
  };

  const updateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      setTodos(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    } catch (error: any) {
      setErrorMsg(`업데이트 실패: ${error.message}`);
    }
  };

  const toggleTodo = async (id: string, currentStatus: boolean) => {
    await updateTodo(id, { is_completed: !currentStatus });
  };

  const deleteTodo = async (id: string) => {
    try {
      const { error } = await supabase.from('todos').delete().eq('id', id);
      if (error) throw error;
      setTodos(prev => prev.filter(t => t.id !== id));
    } catch (error: any) {
      setErrorMsg(`삭제 실패: ${error.message}`);
    }
  };

  const updateEmoji = async (id: string, emoji: string) => {
    await updateTodo(id, { emoji });
  };

  return (
    <div className="min-h-screen pb-20 max-w-4xl mx-auto px-4 sm:px-6">
      <header className="py-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-yellow-100 p-2 rounded-xl shadow-sm rotate-3">
             <Sparkles className="text-yellow-500 w-6 h-6" />
          </div>
          <h1 className="text-3xl font-bold cute-font text-slate-800">MoongTodo</h1>
        </div>
        <div className="text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100">
          {format(new Date(), 'yyyy. MM. dd')}
        </div>
      </header>

      {errorMsg && (
        <div className="mb-8 p-5 bg-rose-50 border-2 border-rose-100 rounded-3xl flex items-start gap-4 shadow-sm animate-in fade-in slide-in-from-top-4">
          <div className="bg-rose-500 p-2 rounded-2xl">
            <AlertTriangle className="w-5 h-5 text-white shrink-0" />
          </div>
          <div className="flex-1">
            <h3 className="text-rose-900 font-extrabold text-sm mb-1 uppercase tracking-tight">Supabase 연결 오류 발생</h3>
            <p className="text-rose-700 text-xs leading-relaxed mb-3">
              {errorMsg.includes('column') || errorMsg.includes('cache') 
                ? "데이터베이스 구조가 최신이 아닙니다. Supabase SQL Editor에서 'color' 등의 컬럼을 추가해야 합니다."
                : errorMsg}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => fetchTodos()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-100 text-rose-700 rounded-xl text-[10px] font-bold hover:bg-rose-200 transition-colors"
              >
                <RefreshCcw className="w-3 h-3" /> 다시 시도
              </button>
              <a 
                href="https://app.supabase.com" 
                target="_blank" 
                rel="noreferrer"
                className="px-3 py-1.5 bg-white text-rose-600 border border-rose-200 rounded-xl text-[10px] font-bold hover:bg-rose-50 transition-colors"
              >
                Supabase로 이동
              </a>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <Calendar 
            selectedDate={selectedDate} 
            setSelectedDate={setSelectedDate}
            viewMonth={viewMonth}
            setViewMonth={setViewMonth}
            todos={todos}
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold cute-font flex items-center gap-2 text-slate-700">
                <CalendarIcon className="w-5 h-5 text-indigo-400" />
                {format(selectedDate, 'M월 d일')} 할일
              </h2>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-3">
                <RefreshCcw className="w-8 h-8 animate-spin opacity-20" />
                <span className="text-sm font-medium">데이터 가져오는 중... ✨</span>
              </div>
            ) : (
              <div className="flex-1 space-y-8">
                <TodoList 
                  title="개인 업무" 
                  icon={<User className="w-4 h-4" />}
                  category="personal"
                  todos={todos.filter(t => t.date === format(selectedDate, 'yyyy-MM-dd') && t.category === 'personal')}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                  onAdd={addTodo}
                  onUpdate={updateTodo}
                  onEmojiUpdate={updateEmoji}
                />

                <div className="h-px bg-slate-100" />

                <TodoList 
                  title="회사 업무" 
                  icon={<Briefcase className="w-4 h-4" />}
                  category="company"
                  todos={todos.filter(t => t.date === format(selectedDate, 'yyyy-MM-dd') && t.category === 'company')}
                  onToggle={toggleTodo}
                  onDelete={deleteTodo}
                  onAdd={addTodo}
                  onUpdate={updateTodo}
                  onEmojiUpdate={updateEmoji}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="mt-12 text-center text-slate-400 text-xs">
        <p>Copyright © 2024 MoongTodo. Built with Love.</p>
      </footer>
    </div>
  );
};

export default App;
