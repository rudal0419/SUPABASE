
import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle, Circle, AlertCircle, MapPin, Image as ImageIcon, FileText, ChevronDown, ChevronUp, Link, Edit2, Check, X, Palette, MousePointer2 } from 'lucide-react';
import { Todo, Category, Priority } from '../types';
import EmojiPicker from './EmojiPicker';

interface TodoListProps {
  title: string;
  icon: React.ReactNode;
  category: Category;
  todos: Todo[];
  onToggle: (id: string, current: boolean) => void;
  onDelete: (id: string) => void;
  onAdd: (title: string, category: Category, priority: Priority, extra: { emoji?: string, location?: string, image_url?: string, notes?: string, color?: string }) => void;
  onUpdate: (id: string, updates: Partial<Todo>) => void;
  onEmojiUpdate: (id: string, emoji: string) => void;
}

const PASTEL_COLORS = [
  { name: '기본', class: 'bg-slate-50' },
  { name: '분홍', class: 'bg-pink-100' },
  { name: '빨강', class: 'bg-red-100' },
  { name: '주황', class: 'bg-orange-100' },
  { name: '노랑', class: 'bg-yellow-100' },
  { name: '초록', class: 'bg-emerald-100' },
  { name: '파랑', class: 'bg-blue-100' },
  { name: '보라', class: 'bg-purple-100' },
];

const TodoList: React.FC<TodoListProps> = ({ title, icon, category, todos, onToggle, onDelete, onAdd, onUpdate, onEmojiUpdate }) => {
  const [newTitle, setNewTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedColor, setSelectedColor] = useState(PASTEL_COLORS[0].class);
  
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [notes, setNotes] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('medium');
  const [editColor, setEditColor] = useState(PASTEL_COLORS[0].class);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim()) {
      onAdd(newTitle, category, priority, {
        location: location.trim() || undefined,
        image_url: imageUrl.trim() || undefined,
        notes: notes.trim() || undefined,
        color: selectedColor
      });
      setNewTitle('');
      setLocation('');
      setImageUrl('');
      setNotes('');
      setSelectedColor(PASTEL_COLORS[0].class);
      setIsExpanded(false);
    }
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditLocation(todo.location || '');
    setEditImageUrl(todo.image_url || '');
    setEditNotes(todo.notes || '');
    setEditPriority(todo.priority);
    setEditColor(todo.color || PASTEL_COLORS[0].class);
  };

  const saveEdit = (id: string) => {
    onUpdate(id, {
      title: editTitle,
      location: editLocation || undefined,
      image_url: editImageUrl || undefined,
      notes: editNotes || undefined,
      priority: editPriority,
      color: editColor
    });
    setEditingId(null);
  };

  const priorityColors = {
    low: 'bg-slate-200 text-slate-600',
    medium: 'bg-blue-200 text-blue-700',
    high: 'bg-orange-200 text-orange-700'
  };

  const needsScroll = todos.length > 10;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-slate-600 font-bold px-1">
        <div className="flex items-center gap-2">
          <span className={`p-1.5 rounded-lg ${category === 'personal' ? 'bg-indigo-100 text-indigo-500' : 'bg-rose-100 text-rose-500'}`}>
            {icon}
          </span>
          <span className="cute-font text-lg">{title}</span>
          <span className="text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            {todos.length}
          </span>
        </div>
        {needsScroll && (
          <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 bg-indigo-50 px-2 py-1 rounded-full animate-pulse">
            <MousePointer2 className="w-3 h-3" />
            <span>스크롤하여 더 보기</span>
          </div>
        )}
      </div>

      {/* 
        항목이 10개 이상일 경우 max-height를 적용하여 내부 스크롤을 활성화합니다.
        항목 하나의 대략적인 높이(70~80px)를 고려하여 10개 분량인 약 720px로 설정했습니다.
      */}
      <div className={`space-y-3 todo-scroll-container pr-1 transition-all duration-300 ${needsScroll ? 'max-h-[720px] overflow-y-auto scroll-smooth' : ''}`}>
        {todos.length === 0 && (
          <p className="text-sm text-slate-300 italic py-4 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            등록된 할일이 없어요 ✨
          </p>
        )}
        
        {todos.map(todo => {
          const isEditing = editingId === todo.id;
          const currentBg = isEditing ? editColor : (todo.color || PASTEL_COLORS[0].class);
          
          return (
            <div 
              key={todo.id} 
              className={`group p-4 rounded-2xl border transition-all duration-300 ${currentBg} ${isEditing ? 'border-slate-400 shadow-lg ring-4 ring-white/50 scale-[1.01]' : 'border-transparent shadow-sm hover:shadow-md'}`}
            >
              <div className="flex items-center gap-3">
                {!isEditing && (
                  <button 
                    onClick={() => onToggle(todo.id, todo.is_completed)}
                    className="transition-transform active:scale-90"
                  >
                    {todo.is_completed ? (
                      <CheckCircle className="w-6 h-6 text-emerald-500" />
                    ) : (
                      <Circle className="w-6 h-6 text-slate-300 bg-white/80 rounded-full" />
                    )}
                  </button>
                )}

                <div className="relative">
                    <button 
                        onClick={() => setShowEmojiPicker(showEmojiPicker === todo.id ? null : todo.id)}
                        className="w-9 h-9 flex items-center justify-center bg-white/90 backdrop-blur-sm rounded-xl shadow-sm text-xl hover:bg-white transition-colors border border-black/5"
                    >
                        {todo.emoji || '✨'}
                    </button>
                    {showEmojiPicker === todo.id && (
                        <div className="absolute top-11 left-0 z-50">
                            <EmojiPicker onSelect={(emoji) => {
                                onEmojiUpdate(todo.id, emoji);
                                setShowEmojiPicker(null);
                            }} />
                        </div>
                    )}
                </div>

                <div className="flex-1">
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editTitle}
                      autoFocus
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full text-sm font-bold bg-white/90 border border-slate-300 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-indigo-400"
                    />
                  ) : (
                    <span className={`text-sm ${todo.is_completed ? 'line-through text-slate-400 font-medium' : 'text-slate-800 font-bold'}`}>
                      {todo.title}
                    </span>
                  )}
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${priorityColors[isEditing ? editPriority : todo.priority]}`}>
                      {(isEditing ? editPriority : todo.priority) === 'high' ? '중요' : (isEditing ? editPriority : todo.priority) === 'medium' ? '보통' : '낮음'}
                    </span>
                    {todo.priority === 'high' && !todo.is_completed && !isEditing && (
                        <div className="flex items-center gap-1 text-[10px] text-orange-600 font-bold italic">
                            <AlertCircle className="w-3 h-3" /> 내일로 자동복사
                        </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  {isEditing ? (
                    <>
                      <button 
                        onClick={() => saveEdit(todo.id)}
                        className="p-2 bg-emerald-500 text-white hover:bg-emerald-600 rounded-xl shadow-sm transition-colors"
                        title="저장"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setEditingId(null)}
                        className="p-2 bg-slate-400 text-white hover:bg-slate-500 rounded-xl shadow-sm transition-colors"
                        title="취소"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEditing(todo)}
                        className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-xl transition-all"
                        title="수정"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onDelete(todo.id)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-xl transition-all"
                        title="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-4 ml-12 pt-4 border-t border-black/10 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-600 uppercase flex items-center gap-1 tracking-wider">
                      <Palette className="w-3.5 h-3.5" /> 배경색 변경
                    </label>
                    <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                      {PASTEL_COLORS.map(c => (
                        <button
                          key={c.class}
                          type="button"
                          onClick={() => setEditColor(c.class)}
                          className={`h-8 rounded-xl border-2 transition-all ${c.class} ${editColor === c.class ? 'border-slate-800 scale-110 shadow-md ring-2 ring-white' : 'border-white hover:border-slate-300'}`}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">중요도</label>
                    <div className="flex gap-2 text-[10px]">
                      {['low', 'medium', 'high'].map(p => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setEditPriority(p as Priority)}
                          className={`flex-1 py-2 rounded-xl border-2 transition-all ${editPriority === p ? 'bg-slate-800 text-white border-slate-800 font-bold' : 'bg-white/80 text-slate-400 border-white/50'}`}
                        >
                          {p === 'high' ? '중요' : p === 'medium' ? '보통' : '낮음'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="bg-white/60 p-3 rounded-2xl space-y-3 border border-white/50">
                      <div className="flex items-center gap-2 border-b border-black/5 pb-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="위치 수정" 
                          className="w-full text-xs bg-transparent outline-none font-medium"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                        />
                      </div>
                      <div className="flex items-center gap-2 border-b border-black/5 pb-2">
                        <Link className="w-3.5 h-3.5 text-slate-400" />
                        <input 
                          type="url" 
                          placeholder="이미지 URL 수정" 
                          className="w-full text-xs bg-transparent outline-none font-medium"
                          value={editImageUrl}
                          onChange={(e) => setEditImageUrl(e.target.value)}
                        />
                      </div>
                      <div className="flex items-start gap-2">
                        <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5" />
                        <textarea 
                          placeholder="메모 수정" 
                          rows={2}
                          className="w-full text-xs bg-transparent outline-none resize-none font-medium"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isEditing && (todo.location || todo.image_url || todo.notes) && (
                <div className="mt-3 ml-12 pt-3 border-t border-black/5 space-y-2.5">
                  {todo.location && (
                    <div className="flex items-center gap-2 text-[11px] text-slate-700 font-bold">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{todo.location}</span>
                    </div>
                  )}
                  {todo.notes && (
                    <div className="flex items-start gap-2 text-[11px] text-slate-700 leading-relaxed">
                      <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <p className="bg-white/40 backdrop-blur-sm p-2.5 rounded-xl border border-white/60 w-full shadow-sm">{todo.notes}</p>
                    </div>
                  )}
                  {todo.image_url && (
                    <div className="mt-2 rounded-2xl overflow-hidden border-2 border-white max-w-[280px] shadow-sm">
                      <img 
                        src={todo.image_url} 
                        alt="첨부 이미지" 
                        className="w-full h-auto object-cover max-h-56"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x150?text=Invalid+Image+URL';
                        }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2">
        <div className="flex gap-2">
            <input 
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={`${title} 추가하기...`}
              className="flex-1 bg-white border border-slate-200 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all shadow-sm font-medium"
            />
            <button 
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className={`p-3 rounded-2xl border-2 transition-all ${isExpanded ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
            >
              {isExpanded ? <ChevronUp className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
            </button>
            <button 
              type="submit"
              disabled={!newTitle.trim()}
              className="bg-indigo-500 text-white px-6 py-3 rounded-2xl hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-100 transition-all font-bold text-sm"
            >
              저장
            </button>
        </div>

        {isExpanded && (
          <div className={`p-5 rounded-3xl space-y-5 border-2 border-white shadow-xl transition-all duration-500 ${selectedColor} animate-in fade-in slide-in-from-top-3`}>
            <div className="flex flex-col gap-2.5">
              <label className="text-[10px] font-extrabold text-slate-700 flex items-center gap-1.5 uppercase tracking-widest">
                <Palette className="w-4 h-4" /> 할일 배경 색상 선택
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {PASTEL_COLORS.map(c => (
                  <button
                    key={c.class}
                    type="button"
                    onClick={() => setSelectedColor(c.class)}
                    className={`h-9 rounded-xl border-2 transition-all ${c.class} ${selectedColor === c.class ? 'border-slate-800 ring-4 ring-white scale-110 shadow-lg' : 'border-white/80 hover:border-slate-400'}`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <label className="text-[10px] font-extrabold text-slate-700 uppercase tracking-widest">중요도</label>
              <div className="grid grid-cols-3 gap-2.5">
                {['low', 'medium', 'high'].map(p => (
                    <button 
                        key={p}
                        type="button"
                        onClick={() => setPriority(p as Priority)}
                        className={`text-[11px] py-2.5 rounded-2xl border-2 transition-all font-bold ${priority === p ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-white/60 border-transparent text-slate-500 hover:bg-white/80'}`}
                    >
                        {p === 'high' ? '중요!' : p === 'medium' ? '보통' : '낮음'}
                    </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/60 shadow-inner">
                <MapPin className="w-4 h-4 text-rose-500" />
                <input 
                  type="text" 
                  placeholder="위치 추가 (장소명 등)" 
                  className="flex-1 text-xs outline-none bg-transparent font-bold placeholder:font-medium"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3 bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/60 shadow-inner">
                <Link className="w-4 h-4 text-blue-500" />
                <input 
                  type="url" 
                  placeholder="이미지 주소 (http://...)" 
                  className="flex-1 text-xs outline-none bg-transparent font-bold placeholder:font-medium"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>
              <div className="flex items-start gap-3 bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/60 shadow-inner">
                <FileText className="w-4 h-4 text-indigo-500 mt-1" />
                <textarea 
                  placeholder="메모를 입력하세요" 
                  rows={2}
                  className="flex-1 text-xs outline-none resize-none bg-transparent font-bold placeholder:font-medium"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};

export default TodoList;
