import { useState, useMemo } from 'react';
import { ShieldCheck, Sparkles, Clock, UserPlus, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { type KnowledgeCard, type UserProfile, SUBJECT_META } from '../types';

interface AuthGateProps {
  questions: KnowledgeCard[];
  profiles: UserProfile[];
  activeProfile: UserProfile;
  onSelectProfile: (id: string) => void;
  onCreateProfile: (nickname: string, avatar: string) => void;
  onUnlock: (durationMinutes: 15 | 20) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  questions,
  profiles,
  activeProfile,
  onSelectProfile,
  onCreateProfile,
  onUnlock,
}) => {
  const [streak, setStreak] = useState(0);
  const [qIndex, setQIndex] = useState(() => Math.floor(Math.random() * Math.max(1, questions.length)));
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [duration, setDuration] = useState<15 | 20>(15);
  const [newName, setNewName] = useState('');
  const [showNewProfile, setShowNewProfile] = useState(false);

  const currentQ = useMemo(() => {
    if (!questions.length) return null;
    return questions[qIndex % questions.length];
  }, [questions, qIndex]);

  const pickNextQuestion = () => {
    setSelected(null);
    setFeedback(null);
    setQIndex((prev) => {
      const step = 1 + Math.floor(Math.random() * Math.max(1, questions.length - 1));
      return (prev + step) % questions.length;
    });
  };

  const handleChoose = (opt: string) => {
    if (feedback !== null || !currentQ) return;
    setSelected(opt);
    if (opt === currentQ.answer) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setFeedback('correct');
      if (nextStreak >= 3) {
        setTimeout(() => {
          onUnlock(duration);
        }, 850);
      }
    } else {
      setStreak(0);
      setFeedback('wrong');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), '🧑‍🚀');
    setNewName('');
    setShowNewProfile(false);
  };

  if (!currentQ) {
    return (
      <div className="main-container" style={{ textAlign: 'center', paddingTop: 80 }}>
        <h2>正在加载智慧门禁题库...</h2>
      </div>
    );
  }

  const subj = SUBJECT_META[currentQ.subject];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #eff6ff 0%, #f8fafc 55%, #fefce8 100%)',
        padding: '28px 16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ maxWidth: 680, width: '100%' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <div style={{ fontSize: 44, marginBottom: 6 }}>🏰</div>
          <h1 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 900, color: '#0f172a' }}>
            智慧探险岛 · 勇者答题门禁
          </h1>
          <p style={{ margin: 0, color: '#475569', fontSize: 15, fontWeight: 600 }}>
            连续答对 <strong>3 道挑战题</strong> 即可解锁进入游戏大厅！
          </p>
        </div>

        {/* Profile & Timer Config */}
        <div
          className="card-surface"
          style={{
            padding: '14px 18px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: '#64748b' }}>探险档案：</span>
            <select
              value={activeProfile.id}
              onChange={(e) => onSelectProfile(e.target.value)}
              style={{
                padding: '6px 10px',
                borderRadius: 10,
                border: '2px solid #cbd5e1',
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.avatar} {p.nickname} (⭐{p.stars})
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-tactile btn-soft"
              style={{ padding: '6px 10px', fontSize: 13 }}
              onClick={() => setShowNewProfile(!showNewProfile)}
            >
              <UserPlus size={14} /> 新建
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={16} color="#2563eb" />
            <span style={{ fontSize: 13, fontWeight: 800, color: '#64748b' }}>本次游玩时长：</span>
            {([15, 20] as const).map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setDuration(mins)}
                className={`btn-tactile ${duration === mins ? 'btn-primary' : 'btn-soft'}`}
                style={{ padding: '5px 12px', fontSize: 13 }}
              >
                {mins}分钟
              </button>
            ))}
          </div>
        </div>

        {showNewProfile && (
          <form
            onSubmit={handleCreate}
            className="card-surface"
            style={{
              padding: 14,
              marginBottom: 16,
              display: 'flex',
              gap: 10,
              alignItems: 'center',
            }}
          >
            <input
              type="text"
              placeholder="输入小朋友昵称..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              maxLength={12}
              style={{
                flex: 1,
                padding: '9px 12px',
                borderRadius: 10,
                border: '2px solid #cbd5e1',
                fontSize: 14,
                fontWeight: 700,
              }}
            />
            <button type="submit" className="btn-tactile btn-success" style={{ padding: '9px 16px' }}>
              创建档案
            </button>
          </form>
        )}

        {/* Gate Question Card */}
        <div className="card-surface" style={{ padding: 24 }}>
          {/* Streak Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18,
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={20} color="#2563eb" />
              <span style={{ fontWeight: 800, fontSize: 15 }}>
                门禁连胜进度：{streak} / 3
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 42,
                    height: 12,
                    borderRadius: 99,
                    background: i < streak ? '#16a34a' : '#e2e8f0',
                    transition: 'background 0.25s ease',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span
              className="badge-pill"
              style={{ background: subj.bg, color: subj.color }}
            >
              {subj.emoji} {subj.label}
            </span>
            <span className="badge-pill badge-challenge">🔥 门禁挑战题</span>
          </div>

          <h2 style={{ margin: '0 0 18px', fontSize: 19, fontWeight: 800, lineHeight: 1.5 }}>
            {currentQ.question}
          </h2>

          {currentQ.svgAsset && (
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <img
                src={currentQ.svgAsset}
                alt={currentQ.title}
                style={{ maxWidth: 280, borderRadius: 12, border: '1px solid #e2e8f0' }}
              />
            </div>
          )}

          <div style={{ display: 'grid', gap: 10 }}>
            {currentQ.options.map((opt, idx) => {
              let cls = 'option-btn';
              if (feedback !== null) {
                if (opt === currentQ.answer) cls += ' option-correct';
                else if (opt === selected) cls += ' option-wrong';
              }
              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  disabled={feedback !== null}
                  onClick={() => handleChoose(opt)}
                >
                  <span style={{ marginRight: 8, opacity: 0.6 }}>
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {feedback === 'correct' && (
            <div
              style={{
                marginTop: 18,
                padding: 14,
                borderRadius: 14,
                background: '#dcfce7',
                color: '#14532d',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800 }}>
                <CheckCircle2 size={20} />
                {streak >= 3 ? (
                  <span>太厉害了！连对 3 题，正在开启探险大厅...</span>
                ) : (
                  <span>回答正确！再接再厉，还差 {3 - streak} 题！</span>
                )}
              </div>
              {streak < 3 && (
                <button type="button" className="btn-tactile btn-success" onClick={pickNextQuestion}>
                  下一题 <ArrowRight size={16} />
                </button>
              )}
            </div>
          )}

          {feedback === 'wrong' && (
            <div
              style={{
                marginTop: 18,
                padding: 14,
                borderRadius: 14,
                background: '#fff1f2',
                color: '#881337',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 6 }}>
                <XCircle size={20} />
                <span>差一点点！连胜已重置，先学一下这题吧：</span>
              </div>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#475569' }}>
                <strong>正确答案：{currentQ.answer}</strong> —— {currentQ.explanation}
              </p>
              <button type="button" className="btn-tactile btn-rose" onClick={pickNextQuestion}>
                <Sparkles size={16} /> 学会了，换一题重新冲关
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
