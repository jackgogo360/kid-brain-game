import { useState, useEffect, useRef } from 'react';
import { type KnowledgeCard } from '../types';
import { type GameProps } from './SpaceParkourGame';

interface MeteorMatchProps extends GameProps {
  cards: KnowledgeCard[];
}

export const MeteorMatchGame: React.FC<MeteorMatchProps> = ({
  cards,
  onTriggerRescue,
  onAddScore,
  isPaused,
  difficulty,
}) => {
  const [shields, setShields] = useState(3);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [activeCard, setActiveCard] = useState<KnowledgeCard | null>(null);
  const [yPos, setYPos] = useState(10);
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;

  const pickCard = () => {
    const pool = cards.filter((c) => c.difficulty === difficulty && c.question.length < 48);
    const list = pool.length ? pool : cards;
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  };

  useEffect(() => {
    if (!activeCard && cards.length > 0) {
      setActiveCard(pickCard());
      setYPos(10);
    }
  }, [cards, activeCard]);

  useEffect(() => {
    const speed = difficulty === 'easy' ? 0.55 : difficulty === 'medium' ? 0.8 : 1.05;
    const timer = setInterval(() => {
      if (pausedRef.current || !activeCard) return;
      setYPos((prev) => {
        if (prev >= 100) {
          // Missed meteor!
          setCombo(0);
          setShields((s) => {
            const next = s - 1;
            if (next <= 0) {
              onTriggerRescue({
                triggerType: 'revive',
                reasonText: '流星雨冲破防线啦！答对这题即可恢复全部 3 面能量盾！',
                onSuccess: () => {
                  setShields(3);
                  setActiveCard(pickCard());
                  setYPos(10);
                },
              });
              return 0;
            }
            setActiveCard(pickCard());
            return next;
          });
          return 10;
        }
        return prev + speed;
      });
    }, 80);

    return () => clearInterval(timer);
  }, [activeCard, difficulty, onTriggerRescue]);

  const handleShoot = (opt: string) => {
    if (isPaused || !activeCard) return;
    if (opt === activeCard.answer) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      const pts = 10 + nextCombo * 2;
      setScore((s) => s + pts);
      onAddScore(3, 2);
      setActiveCard(pickCard());
      setYPos(10);
    } else {
      setCombo(0);
      setYPos((y) => Math.min(95, y + 12));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}>
          ☄️ 拦截得分：<span style={{ color: '#2563eb' }}>{score}</span>
          <span style={{ marginLeft: 12 }}>连击：🔥 {combo}</span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 16 }}>
          护盾：{'🛡️'.repeat(Math.max(0, shields)) || '💥'}
        </div>
      </div>

      {/* Sky Arena */}
      <div
        style={{
          position: 'relative',
          height: 240,
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          borderRadius: 16,
          overflow: 'hidden',
          border: '3px solid #cbd5e1',
          marginBottom: 14,
        }}
      >
        {activeCard && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: `${Math.min(78, yPos)}%`,
              transform: 'translateX(-50%)',
              background: '#fef3c7',
              color: '#0f172a',
              padding: '10px 16px',
              borderRadius: 14,
              border: '3px solid #f59e0b',
              fontWeight: 800,
              fontSize: 15,
              maxWidth: '88%',
              textAlign: 'center',
              boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
              transition: 'top 0.08s linear',
            }}
          >
            ☄️ {activeCard.question}
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 10,
            background: '#ef4444',
          }}
        />
      </div>

      {/* Answer Launchers */}
      {activeCard && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          {activeCard.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              className="btn-tactile btn-soft"
              style={{ justifyContent: 'flex-start', padding: '12px 14px', textAlign: 'left' }}
              onClick={() => handleShoot(opt)}
            >
              🚀 {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
