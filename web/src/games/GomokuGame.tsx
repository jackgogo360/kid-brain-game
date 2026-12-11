import { useState, useCallback } from 'react';
import { Lightbulb, Undo2, Zap, RotateCcw } from 'lucide-react';
import { type GameProps } from './SpaceParkourGame';

const BOARD_SIZE = 11;
type Stone = 0 | 1 | 2; // 0=empty, 1=player(black), 2=AI(white)

function checkWin(board: Stone[][], r: number, c: number, stone: Stone): boolean {
  const dirs = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];
  for (const [dr, dc] of dirs) {
    let count = 1;
    for (let step = 1; step < 5; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === stone) count++;
      else break;
    }
    for (let step = 1; step < 5; step++) {
      const nr = r - dr * step;
      const nc = c - dc * step;
      if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc] === stone) count++;
      else break;
    }
    if (count >= 5) return true;
  }
  return false;
}

function evaluateCell(board: Stone[][], r: number, c: number, target: Stone): number {
  const dirs = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];
  let total = 0;
  for (const [dr, dc] of dirs) {
    let cnt = 0;
    let openEnds = 0;
    for (let s = 1; s <= 4; s++) {
      const nr = r + dr * s;
      const nc = c + dc * s;
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
      if (board[nr][nc] === target) cnt++;
      else {
        if (board[nr][nc] === 0) openEnds++;
        break;
      }
    }
    for (let s = 1; s <= 4; s++) {
      const nr = r - dr * s;
      const nc = c - dc * s;
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) break;
      if (board[nr][nc] === target) cnt++;
      else {
        if (board[nr][nc] === 0) openEnds++;
        break;
      }
    }
    if (cnt >= 4) total += 10000;
    else if (cnt === 3 && openEnds === 2) total += 2000;
    else if (cnt === 3 && openEnds === 1) total += 400;
    else if (cnt === 2 && openEnds === 2) total += 200;
    else total += cnt * 20 + openEnds * 5;
  }
  return total;
}

function pickBestMove(board: Stone[][], forStone: Stone, randFactor: number): [number, number] | null {
  const opp: Stone = forStone === 1 ? 2 : 1;
  let bestScore = -1;
  let bestMoves: [number, number][] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] !== 0) continue;
      const atk = evaluateCell(board, r, c, forStone);
      const def = evaluateCell(board, r, c, opp);
      const centerBonus = 10 - (Math.abs(r - 5) + Math.abs(c - 5));
      const score = atk * 1.15 + def + centerBonus + Math.random() * randFactor;
      if (score > bestScore) {
        bestScore = score;
        bestMoves = [[r, c]];
      } else if (Math.abs(score - bestScore) < 1) {
        bestMoves.push([r, c]);
      }
    }
  }
  if (!bestMoves.length) return null;
  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

export const GomokuGame: React.FC<GameProps> = ({
  onTriggerRescue,
  onAddScore,
  isPaused,
  difficulty,
}) => {
  const [board, setBoard] = useState<Stone[][]>(() =>
    Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0))
  );
  const [history, setHistory] = useState<Stone[][][]>([]);
  const [winner, setWinner] = useState<Stone>(0);
  const [hintCell, setHintCell] = useState<[number, number] | null>(null);
  const [doubleMovesLeft, setDoubleMovesLeft] = useState(0);

  const randFactor = difficulty === 'easy' ? 180 : difficulty === 'medium' ? 40 : 4;

  const resetBoard = useCallback(() => {
    setBoard(Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0)));
    setHistory([]);
    setWinner(0);
    setHintCell(null);
    setDoubleMovesLeft(0);
  }, []);

  const handleCellClick = (r: number, c: number) => {
    if (isPaused || winner !== 0 || board[r][c] !== 0) return;

    const snapshot = board.map((row) => [...row]);
    const next = board.map((row) => [...row]);
    next[r][c] = 1;
    setHintCell(null);

    if (checkWin(next, r, c, 1)) {
      setBoard(next);
      setWinner(1);
      onAddScore(25, 15);
      return;
    }

    if (doubleMovesLeft > 0) {
      setHistory((h) => [...h, snapshot]);
      setBoard(next);
      setDoubleMovesLeft((d) => d - 1);
      return;
    }

    // AI move
    const aiMove = pickBestMove(next, 2, randFactor);
    if (aiMove) {
      const [ar, ac] = aiMove;
      next[ar][ac] = 2;
      if (checkWin(next, ar, ac, 2)) {
        setBoard(next);
        setWinner(2);
        return;
      }
    }

    setHistory((h) => [...h, snapshot]);
    setBoard(next);
  };

  const requestHint = () => {
    if (winner !== 0) return;
    onTriggerRescue({
      triggerType: 'hint',
      reasonText: '想请智慧精灵帮你算一步绝妙好棋吗？答对这题立刻高亮最佳落子点！',
      onSuccess: () => {
        const best = pickBestMove(board, 1, 0);
        setHintCell(best);
      },
    });
  };

  const requestUndo = () => {
    if (history.length === 0) return;
    onTriggerRescue({
      triggerType: 'hint',
      reasonText: '使用“时光倒流”悔棋锦囊！答对这题即可撤回上一步！',
      onSuccess: () => {
        const prev = history[history.length - 1];
        setBoard(prev);
        setHistory((h) => h.slice(0, -1));
        setWinner(0);
      },
    });
  };

  const requestDoubleMove = () => {
    if (winner !== 0) return;
    onTriggerRescue({
      triggerType: 'powerup',
      reasonText: '激活“双子连下”神技！答对这题本回合可连续落两子！',
      onSuccess: () => {
        setDoubleMovesLeft(1);
      },
    });
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ fontWeight: 800, fontSize: 15 }}>
          ⚫ 你（黑棋） vs ⚪ 智慧AI（白棋）
          {doubleMovesLeft > 0 && (
            <span className="badge-pill badge-medium" style={{ marginLeft: 8 }}>
              ⚡ 双子连下生效中！
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-tactile btn-amber" style={{ padding: '6px 12px', fontSize: 13 }} onClick={requestHint}>
            <Lightbulb size={15} /> 绝杀提示
          </button>
          <button
            type="button"
            className="btn-tactile btn-soft"
            style={{ padding: '6px 12px', fontSize: 13 }}
            disabled={history.length === 0}
            onClick={requestUndo}
          >
            <Undo2 size={15} /> 悔棋
          </button>
          <button type="button" className="btn-tactile btn-primary" style={{ padding: '6px 12px', fontSize: 13 }} onClick={requestDoubleMove}>
            <Zap size={15} /> 双子连下
          </button>
          <button type="button" className="btn-tactile btn-soft" style={{ padding: '6px 12px', fontSize: 13 }} onClick={resetBoard}>
            <RotateCcw size={15} /> 重开
          </button>
        </div>
      </div>

      {winner !== 0 && (
        <div
          style={{
            marginBottom: 12,
            padding: '12px 16px',
            borderRadius: 12,
            background: winner === 1 ? '#dcfce7' : '#ffe4e6',
            color: winner === 1 ? '#14532d' : '#881337',
            fontWeight: 900,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>
            {winner === 1
              ? '🎉 恭喜你五子连珠击败了 AI！获得 🪙+25、⭐+15！'
              : '🤖 AI 抢先连成五子了！点击“重开”再来挑战，善用锦囊哦！'}
          </span>
          <button type="button" className="btn-tactile btn-success" style={{ padding: '6px 14px' }} onClick={resetBoard}>
            再来一局
          </button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(26px, 36px))`,
            gap: 2,
            background: '#d97706',
            padding: 10,
            borderRadius: 14,
            border: '3px solid #b45309',
          }}
        >
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isHint = hintCell && hintCell[0] === r && hintCell[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  style={{
                    aspectRatio: '1',
                    background: isHint ? '#fef08a' : '#fde68a',
                    border: '1px solid #d97706',
                    borderRadius: 4,
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {cell === 1 && (
                    <span
                      style={{
                        width: '78%',
                        height: '78%',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 30%, #475569, #0f172a)',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.4)',
                      }}
                    />
                  )}
                  {cell === 2 && (
                    <span
                      style={{
                        width: '78%',
                        height: '78%',
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 30%, #ffffff, #cbd5e1)',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
                      }}
                    />
                  )}
                  {cell === 0 && isHint && (
                    <span style={{ fontSize: 14 }}>✨</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
