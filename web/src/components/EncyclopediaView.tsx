import { useState } from 'react';
import { Volume2, BookOpen, AlertCircle } from 'lucide-react';
import { type KnowledgeCard, type SubjectId, SUBJECT_META } from '../types';
import { useSpeech } from '../hooks/useSpeech';

interface EncyclopediaViewProps {
  allCards: KnowledgeCard[];
  unlockedIds: string[];
  wrongIds: string[];
}

export const EncyclopediaView: React.FC<EncyclopediaViewProps> = ({
  allCards,
  unlockedIds,
  wrongIds,
}) => {
  const [filterSubj, setFilterSubj] = useState<SubjectId>('all');
  const [tab, setTab] = useState<'unlocked' | 'wrong'>('unlocked');
  const { speak } = useSpeech();

  const unlockedSet = new Set(unlockedIds);
  const wrongSet = new Set(wrongIds);

  const displayed = allCards.filter((c) => {
    if (filterSubj !== 'all' && c.subject !== filterSubj) return false;
    return tab === 'unlocked' ? unlockedSet.has(c.id) : wrongSet.has(c.id);
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 900 }}>📖 我的百科图鉴与错题本</h2>
          <p style={{ margin: 0, color: '#64748b', fontSize: 14, fontWeight: 600 }}>
            已点亮 <strong>{unlockedIds.length}</strong> / {allCards.length} 个知识点 · 错题本待复习：<strong>{wrongIds.length}</strong> 题
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className={`btn-tactile ${tab === 'unlocked' ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => setTab('unlocked')}
          >
            <BookOpen size={16} /> 已点亮图鉴 ({unlockedIds.length})
          </button>
          <button
            type="button"
            className={`btn-tactile ${tab === 'wrong' ? 'btn-rose' : 'btn-soft'}`}
            onClick={() => setTab('wrong')}
          >
            <AlertCircle size={16} /> 错题本 ({wrongIds.length})
          </button>
        </div>
      </div>

      {/* Subject filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        {(Object.keys(SUBJECT_META) as SubjectId[]).map((sid) => (
          <button
            key={sid}
            type="button"
            onClick={() => setFilterSubj(sid)}
            className={`btn-tactile ${filterSubj === sid ? 'btn-primary' : 'btn-soft'}`}
            style={{ padding: '6px 12px', fontSize: 13 }}
          >
            {SUBJECT_META[sid].emoji} {SUBJECT_META[sid].label}
          </button>
        ))}
      </div>

      {displayed.length === 0 ? (
        <div className="card-surface" style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>{tab === 'unlocked' ? '🌱' : '🎉'}</div>
          <div style={{ fontWeight: 800, fontSize: 16 }}>
            {tab === 'unlocked'
              ? '还没有点亮这个领域的图鉴卡片，快去玩小游戏解锁吧！'
              : '太棒了！当前没有需要复习的错题！'}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {displayed.slice(0, 60).map((c) => {
            const subj = SUBJECT_META[c.subject];
            return (
              <div key={c.id} className="card-surface" style={{ padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span className="badge-pill" style={{ background: subj.bg, color: subj.color }}>
                    {subj.emoji} {subj.label}
                  </span>
                  <button
                    type="button"
                    className="btn-tactile btn-soft"
                    style={{ padding: '4px 10px', fontSize: 12 }}
                    onClick={() => speak(c.speechText || `${c.title}。${c.knowledge}`, c.speechLang || 'zh-CN')}
                  >
                    <Volume2 size={14} /> 朗读
                  </button>
                </div>
                <h4 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 900 }}>{c.title}</h4>
                <p style={{ margin: '0 0 8px', fontSize: 13, color: '#334155', whiteSpace: 'pre-line' }}>
                  {c.knowledge}
                </p>
                <div style={{ fontSize: 12, color: '#16a34a', fontWeight: 800 }}>
                  ✅ 答案：{c.answer}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
