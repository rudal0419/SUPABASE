
import React from 'react';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

const emojis = [
  '⭐', '🌟', '💖', '🔥', '✅', '❌', '📅', '💡', '📌', '🎉',
  '🐶', '🐱', '🐰', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸',
  '🍎', '🍋', '🍒', '🍕', '🍰', '☕', '🍦', '🍩', '🍪', '🥨',
  '🏠', '🏢', '💻', '💼', '📚', '🎨', '🎬', '🎧', '⚽', '🏃'
];

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect }) => {
  return (
    <div className="p-2 bg-white rounded-2xl shadow-xl border border-slate-100 grid grid-cols-5 gap-1 w-48">
      {emojis.map((emoji, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(emoji)}
          className="w-8 h-8 flex items-center justify-center hover:bg-slate-50 rounded-lg transition-colors text-lg"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
};

export default EmojiPicker;
