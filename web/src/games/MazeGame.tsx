import { useState, useEffect, useCallback } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { type GameProps } from './SpaceParkourGame';

type CellType = 0 | 1 | 2 | 3 | 4; // 0=path, 1=wall, 2=lockedGate, 3=chest, 4=exit

function generateMaze(size: number): { grid: CellType[][]; gatesCount: number } {
  const grid: CellType[][] = Array.from({ length: size }, () => Array(size).fill(1));

  function carve(r: number, c: number) {
    grid[r][c] = 0;
    const dirs = [
      [0, 2],
      [0, -2],
      [2, 0],
      [-2, 0],
    ].sort(() => Math.random() - 0.5);

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  }

  carve(1, 1);
  grid[size - 2][size - 2] = 4; // Exit

  // Place 3 locked gates and 3 chests on open path cells
  const openCells: [number, number][] = [];
  for (let r = 1; r < size - 1; r++) {
    for (let c = 1; c < size - 1; c++) {
      if (grid[r][c] === 0 && !(r === 1 && c === 1) && !(r === size - 2 && c === size - 2)) {
        openCells.push([r, c]);
      }
    }
  }
  openCells.sort(() => Math.random() - 0.5);

  let gatesCount = 0;
  for (let i = 0; i < Math.min(3, openCells.length); i++) {
    const [r, c] = openCells[i];
    grid[r][c] = 2; // locked gate
    gatesCount++;
  }
  for (let i = 3; i < Math.min(6, openCells.length); i++) {
    const [r, c] = openCells[i];
    grid[r][c] = 3; // treasure chest
  }

  return { grid, gatesCount };
}

export const MazeGame: React.FC<GameProps> = ({
  onTriggerRescue,
  onAddScore,
  isPaused,
  difficulty,
}) => {
  const size = difficulty === 'easy' ? 9 : difficulty === 'medium' ? 11 : 13;
  const [mazeData, setMazeData] = useState(() => generateMaze(size));
  const [pos, setPos] = useState<[number, number]>([1, 1]);
  const [wins, setWins] = useState(0);

  const resetMaze = useCallback(() => {
    setMazeData(generateMaze(size));
    setPos([1, 1]);
  }, [size]);

  useEffect(() => {
    resetMaze();
  }, [resetMaze]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (isPaused) return;
      const [r, c] = pos;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= size || nc < 0 || nc >= size) return;
      const cell = mazeData.grid[nr][nc];
      if (cell === 1) return; // Wall

      if (cell === 2) {
        onTriggerRescue({
          triggerType: 'gate',
          reasonText: '前方是一扇上锁的魔法门！答对知识点即可解锁通行！',
          onSuccess: () => {
            setMazeData((prev) => {
              const next = prev.grid.map((row) => [...row]);
              next[nr][nc] = 0;
              return { ...prev, grid: next };
            });
            setPos([nr, nc]);
          },
        });
        return;
      }

      if (cell === 3) {
        onTriggerRescue({
          triggerType: 'powerup',
          reasonText: '发现神秘宝箱！答对知识点即可开启获得额外能量币！',
          onSuccess: () => {
            onAddScore(10, 5);
            setMazeData((prev) => {
              const next = prev.grid.map((row) => [...row]);
              next[nr][nc] = 0;
              return { ...prev, grid: next };
            });
            setPos([nr, nc]);
          },
        });
        return;
      }

      if (cell === 4) {
        onAddScore(15, 10);
        setWins((w) => w + 1);
        resetMaze();
        return;
      }

      setPos([nr, nc]);
    },
    [isPaused, pos, size, mazeData.grid, onTriggerRescue, onAddScore, resetMaze]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        move(-1, 0);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        move(1, 0);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        move(0, -1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        move(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontWeight: 800, fontSize: 16 }}>
          🧭 已通关迷宫：<span style={{ color: '#16a34a' }}>{wins}</span> 次
          <span style={{ marginLeft: 12, fontSize: 13, color: '#64748b' }}>
            （🔒 魔法门 · 🎁 宝箱 · 🏁 终点）
          </span>
        </div>
        <button type="button" className="btn-tactile btn-soft" style={{ padding: '6px 12px', fontSize: 13 }} onClick={resetMaze}>
          <RotateCcw size={14} /> 换一张迷宫
        </button>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${size}, minmax(24px, 34px))`,
            gap: 2,
            background: '#cbd5e1',
            padding: 8,
            borderRadius: 16,
          }}
        >
          {mazeData.grid.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              let bg = '#ffffff';
              let content = '';
              if (cell === 1) bg = '#334155';
              if (cell === 2) {
                bg = '#fef3c7';
                content = '🔒';
              }
              if (cell === 3) {
                bg = '#e0f2fe';
                content = '🎁';
              }
              if (cell === 4) {
                bg = '#dcfce7';
                content = '🏁';
              }
              if (isPlayer) {
                bg = '#dbeafe';
                content = '🦊';
              }
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    aspectRatio: '1',
                    background: bg,
                    borderRadius: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: size > 11 ? 15 : 18,
                    userSelect: 'none',
                  }}
                >
                  {content}
                </div>
              );
            })
          )}
        </div>

        {/* Touch D-Pad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 48px)', gap: 6 }}>
          <div />
          <button type="button" className="btn-tactile btn-primary" style={{ padding: 10 }} onClick={() => move(-1, 0)}>
            <ArrowUp size={20} />
          </button>
          <div />
          <button type="button" className="btn-tactile btn-primary" style={{ padding: 10 }} onClick={() => move(0, -1)}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" className="btn-tactile btn-primary" style={{ padding: 10 }} onClick={() => move(1, 0)}>
            <ArrowDown size={20} />
          </button>
          <button type="button" className="btn-tactile btn-primary" style={{ padding: 10 }} onClick={() => move(0, 1)}>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};
