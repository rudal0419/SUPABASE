
import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, isWeekend } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Todo } from '../types';

interface CalendarProps {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  viewMonth: Date;
  setViewMonth: (date: Date) => void;
  todos: Todo[];
}

const Calendar: React.FC<CalendarProps> = ({ selectedDate, setSelectedDate, viewMonth, setViewMonth, todos }) => {
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getDayStatus = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    const dayTodos = todos.filter(t => t.date === dayStr);
    
    if (dayTodos.length === 0) return 'none';
    
    const unfinished = dayTodos.some(t => !t.is_completed);
    if (unfinished) return 'unfinished';
    return 'finished';
  };

  const isHoliday = (day: Date) => {
    const m = day.getMonth() + 1;
    const d = day.getDate();
    const holidays = [
      '1-1', '3-1', '5-5', '6-6', '8-15', '10-3', '10-9', '12-25'
    ];
    return holidays.includes(`${m}-${d}`);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <button 
          onClick={() => setViewMonth(subMonths(viewMonth, 1))}
          className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-slate-400" />
        </button>
        <h3 className="text-xl font-bold cute-font text-slate-700">
          {format(viewMonth, 'yyyy. MM')}
        </h3>
        <button 
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
          className="p-2 hover:bg-slate-50 rounded-xl transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-y-2">
        {['일', '월', '화', '수', '목', '금', '토'].map((day, i) => (
          <div key={day} className={`text-center text-xs font-bold mb-4 ${i === 0 ? 'text-red-400' : 'text-slate-300'}`}>
            {day}
          </div>
        ))}

        {calendarDays.map((day, i) => {
          const status = getDayStatus(day);
          const isSelected = isSameDay(day, selectedDate);
          const isCurrentMonth = isSameMonth(day, monthStart);
          const isSunOrSat = isWeekend(day) || isHoliday(day);
          
          let bgColor = 'bg-transparent';
          // 연한 빨강과 연녹색/연하늘색 적용
          if (status === 'unfinished') bgColor = 'bg-red-100/50';
          if (status === 'finished') bgColor = 'bg-emerald-100/50';

          return (
            <div 
              key={day.toString()}
              onClick={() => setSelectedDate(day)}
              className={`
                relative h-12 flex flex-col items-center justify-center cursor-pointer transition-all
                ${!isCurrentMonth ? 'opacity-20' : 'opacity-100'}
                ${bgColor}
                ${isSelected ? 'ring-2 ring-indigo-300 z-10 scale-105 rounded-xl bg-white shadow-sm' : 'rounded-lg hover:bg-slate-50'}
              `}
            >
              <span className={`text-sm font-bold ${isSunOrSat ? 'text-red-500' : 'text-slate-700'}`}>
                {format(day, 'd')}
              </span>
              
              {status !== 'none' && (
                <div className={`w-1.5 h-1.5 rounded-full mt-1 ${status === 'unfinished' ? 'bg-red-400' : 'bg-emerald-400'}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex gap-6 text-[10px] text-slate-400 justify-center border-t border-slate-50 pt-4">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-md bg-red-100" /> 미완료
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-md bg-emerald-100" /> 완료된 날
        </div>
      </div>
    </div>
  );
};

export default Calendar;
