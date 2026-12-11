import { useEffect, useRef, useState } from 'react';
import { type Difficulty, type RescueTrigger } from '../types';

export interface GameProps {
  onTriggerRescue: (trigger: RescueTrigger) => void;
  onAddScore: (coins: number, stars?: number) => void;
  isPaused: boolean;
  difficulty: Difficulty;
}

export const SpaceParkourGame: React.FC<GameProps> = ({
  onTriggerRescue,
  onAddScore,
  isPaused,
  difficulty,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [shieldSec, setShieldSec] = useState(0);
  const pausedRef = useRef(isPaused);
  pausedRef.current = isPaused;

  const stateRef = useRef({
    playerY: 190,
    vy: 0,
    grounded: true,
    shieldUntil: 0,
    obstacles: [] as { x: number; w: number; h: number; type: 'meteor' | 'star' }[],
    frame: 0,
    score: 0,
    speed: difficulty === 'easy' ? 4.2 : difficulty === 'medium' ? 5.2 : 6.4,
  });

  const jump = () => {
    if (pausedRef.current) return;
    const st = stateRef.current;
    if (st.grounded) {
      st.vy = -13.5;
      st.grounded = false;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    let animId = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      animId = requestAnimationFrame(loop);
      if (pausedRef.current) return;

      const st = stateRef.current;
      st.frame++;

      // Physics
      st.vy += 0.68;
      st.playerY += st.vy;
      if (st.playerY >= 190) {
        st.playerY = 190;
        st.vy = 0;
        st.grounded = true;
      }

      // Spawn obstacles & stars
      if (st.frame % (difficulty === 'easy' ? 85 : 65) === 0) {
        const isStar = Math.random() < 0.38;
        st.obstacles.push({
          x: 660,
          w: isStar ? 26 : 30,
          h: isStar ? 26 : 36 + Math.random() * 14,
          type: isStar ? 'star' : 'meteor',
        });
      }

      const now = Date.now();
      const hasShield = now < st.shieldUntil;
      setShieldSec(hasShield ? Math.ceil((st.shieldUntil - now) / 1000) : 0);

      // Update obstacles
      for (let i = st.obstacles.length - 1; i >= 0; i--) {
        const ob = st.obstacles[i];
        ob.x -= st.speed;

        const px = 70;
        const py = st.playerY;
        const pw = 34;
        const ph = 42;
        const oy = ob.type === 'star' ? 140 : 232 - ob.h;

        const hit =
          px < ob.x + ob.w - 4 &&
          px + pw > ob.x + 4 &&
          py < oy + ob.h - 4 &&
          py + ph > oy + 4;

        if (hit) {
          if (ob.type === 'star') {
            st.obstacles.splice(i, 1);
            st.score += 10;
            setScore(st.score);
            onAddScore(2, 1);
            continue;
          } else if (!hasShield) {
            // Trigger knowledge rescue!
            st.obstacles.splice(i, 1);
            onTriggerRescue({
              triggerType: 'revive',
              reasonText: '哎呀，撞到太空陨石啦！学习并答对这道题就能满血复活 + 3秒无敌护盾！',
              onSuccess: () => {
                stateRef.current.shieldUntil = Date.now() + 3500;
                stateRef.current.obstacles = stateRef.current.obstacles.filter((o) => o.x > 260);
              },
            });
            return;
          }
        }

        if (ob.x < -50) {
          if (ob.type === 'meteor') {
            st.score += 5;
            setScore(st.score);
          }
          st.obstacles.splice(i, 1);
        }
      }

      // Draw
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 640, 280);

      // Twinkling background stars
      ctx.fillStyle = '#94a3b8';
      for (let s = 0; s < 20; s++) {
        const sx = ((s * 97 - st.frame * 0.8) % 640 + 640) % 640;
        const sy = (s * 43) % 190;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Ground
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 232, 640, 48);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 232, 640, 4);

      // Player (Astronaut)
      ctx.font = '34px sans-serif';
      ctx.fillText('🧑‍🚀', 66, st.playerY + 36);
      if (hasShield) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(85, st.playerY + 22, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Obstacles
      for (const ob of st.obstacles) {
        if (ob.type === 'star') {
          ctx.font = '26px sans-serif';
          ctx.fillText('⭐', ob.x, 165);
        } else {
          ctx.font = '32px sans-serif';
          ctx.fillText('☄️', ob.x, 228);
        }
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [difficulty, onAddScore, onTriggerRescue]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}>
          🚀 跑酷积分：<span style={{ color: '#2563eb' }}>{score}</span>
          {shieldSec > 0 && (
            <span className="badge-pill badge-easy" style={{ marginLeft: 10 }}>
              🛡️ 无敌护盾 {shieldSec}s
            </span>
          )}
        </div>
        <div style={{ fontSize: 13, color: '#64748b', fontWeight: 700 }}>
          按 空格键 / 点击屏幕 跳跃躲避陨石
        </div>
      </div>

      <div className="game-canvas-wrap" onClick={jump} style={{ cursor: 'pointer' }}>
        <canvas ref={canvasRef} width={640} height={280} style={{ width: '100%', maxWidth: 640, height: 'auto' }} />
      </div>

      <div style={{ marginTop: 12, textAlign: 'center' }}>
        <button type="button" className="btn-tactile btn-primary" onClick={jump}>
          ⬆️ 跳跃 (Space)
        </button>
      </div>
    </div>
  );
};
