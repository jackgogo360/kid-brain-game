import { useState, useEffect, useRef } from 'react';
import { Shield, Flame } from 'lucide-react';
import { type GameProps } from './SpaceParkourGame';

interface Monster {
  id: number;
  x: number;
  hp: number;
  maxHp: number;
  emoji: string;
}

export const CastleDefenseGame: React.FC<GameProps> = ({
  onTriggerRescue,
  onAddScore,
  isPaused,
  difficulty,
}) => {
  const [castleHp, setCastleHp] = useState(100);
  const [wave, setWave] = useState(1);
  const [defeated, setDefeated] = useState(0);
  const [monsters, setMonsters] = useState<Monster[]>([
    { id: 1, x: 92, hp: 3, maxHp: 3, emoji: '👾' },
  ]);
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;
  const nextId = useRef(2);

  useEffect(() => {
    const speed = difficulty === 'easy' ? 0.45 : difficulty === 'medium' ? 0.65 : 0.85;
    const interval = setInterval(() => {
      if (pausedRef.current) return;

      setMonsters((prev) => {
        let hpLoss = 0;
        const moved = prev
          .map((m) => ({ ...m, x: m.x - speed }))
          .filter((m) => {
            if (m.x <= 12) {
              hpLoss += 20;
              return false;
            }
            return true;
          });

        if (hpLoss > 0) {
          setCastleHp((hp) => {
            const nextHp = Math.max(0, hp - hpLoss);
            if (nextHp <= 0) {
              onTriggerRescue({
                triggerType: 'revive',
                reasonText: '魔法城堡城墙快撑不住了！答对这题立刻修复城墙并击退怪物！',
                onSuccess: () => {
                  setCastleHp(100);
                  setMonsters([{ id: nextId.current++, x: 92, hp: 3, maxHp: 3, emoji: '👾' }]);
                },
              });
            }
            return nextHp;
          });
        }

        if (moved.length < 3 && Math.random() < 0.04) {
          const isBoss = nextId.current % 5 === 0;
          moved.push({
            id: nextId.current++,
            x: 94,
            hp: isBoss ? 6 : 3,
            maxHp: isBoss ? 6 : 3,
            emoji: isBoss ? '🐉' : Math.random() < 0.5 ? '👾' : '👹',
          });
        }

        return moved;
      });
    }, 70);

    return () => clearInterval(interval);
  }, [difficulty, onTriggerRescue]);

  const attackMonster = (id: number) => {
    if (isPaused) return;
    setMonsters((prev) =>
      prev
        .map((m) => (m.id === id ? { ...m, hp: m.hp - 1 } : m))
        .filter((m) => {
          if (m.hp <= 0) {
            setDefeated((d) => {
              const nd = d + 1;
              if (nd % 5 === 0) setWave((w) => w + 1);
              return nd;
            });
            onAddScore(3, 2);
            return false;
          }
          return true;
        })
    );
  };

  const castUltimate = () => {
    onTriggerRescue({
      triggerType: 'powerup',
      reasonText: '念动“智慧星辰咒语”！答对知识点即可释放全屏大招清空怪物！',
      onSuccess: () => {
        setMonsters([]);
        onAddScore(10, 8);
      },
    });
  };

  const repairCastle = () => {
    onTriggerRescue({
      triggerType: 'powerup',
      reasonText: '召唤工程小精灵修复城堡！答对这题即可恢复 +40 城墙生命值！',
      onSuccess: () => {
        setCastleHp((hp) => Math.min(100, hp + 40));
      },
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>
          🏰 城堡血量：<span style={{ color: castleHp > 40 ? '#16a34a' : '#dc2626' }}>{castleHp}%</span>
          <span style={{ marginLeft: 14 }}>🌊 第 {wave} 波</span>
          <span style={{ marginLeft: 14 }}>⚔️ 已击败：{defeated}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn-tactile btn-amber" style={{ padding: '6px 12px', fontSize: 13 }} onClick={castUltimate}>
            <Flame size={15} /> 智慧全屏大招
          </button>
          <button type="button" className="btn-tactile btn-success" style={{ padding: '6px 12px', fontSize: 13 }} onClick={repairCastle}>
            <Shield size={15} /> 修复城墙
          </button>
        </div>
      </div>

      {/* Battlefield */}
      <div
        style={{
          position: 'relative',
          height: 220,
          background: 'linear-gradient(180deg, #dbeafe 0%, #dcfce7 75%, #bbf7d0 100%)',
          borderRadius: 16,
          border: '3px solid #cbd5e1',
          overflow: 'hidden',
          userSelect: 'none',
        }}
      >
        {/* Castle */}
        <div
          style={{
            position: 'absolute',
            left: 16,
            bottom: 24,
            fontSize: 54,
            textAlign: 'center',
          }}
        >
          🏰
        </div>

        {/* Monsters */}
        {monsters.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => attackMonster(m.id)}
            style={{
              position: 'absolute',
              left: `${m.x}%`,
              bottom: 30,
              transform: 'translateX(-50%)',
              background: 'transparent',
              border: 'none',
              padding: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 44,
                height: 6,
                background: '#e2e8f0',
                borderRadius: 99,
                marginBottom: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(m.hp / m.maxHp) * 100}%`,
                  height: '100%',
                  background: '#ef4444',
                }}
              />
            </div>
            <span style={{ fontSize: m.maxHp > 3 ? 44 : 36 }}>{m.emoji}</span>
          </button>
        ))}

        <div
          style={{
            position: 'absolute',
            bottom: 6,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 12,
            fontWeight: 800,
            color: '#166534',
          }}
        >
          👆 点击怪物发动攻击，遇到大批敌人点击“智慧全屏大招”！
        </div>
      </div>
    </div>
  );
};
