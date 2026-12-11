import { useState, useEffect, useCallback } from 'react';
import {
  Gamepad2,
  BookOpen,
  ShoppingBag,
  Clock,
  ArrowLeft,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import {
  type Difficulty,
  DIFFICULTY_META,
  type GameId,
  type KnowledgeCard,
  type RescueTrigger,
  type SubjectId,
  SUBJECT_META,
} from './types';
import { useAppStore, getExplorerRank } from './store/useAppStore';
import { AuthGate } from './components/AuthGate';
import { EyeCareLock } from './components/EyeCareLock';
import { KnowledgeRescueModal } from './components/KnowledgeRescueModal';
import { EncyclopediaView } from './components/EncyclopediaView';
import { ShopView } from './components/ShopView';
import { SpaceParkourGame } from './games/SpaceParkourGame';
import { MazeGame } from './games/MazeGame';
import { GomokuGame } from './games/GomokuGame';
import { MeteorMatchGame } from './games/MeteorMatchGame';
import { CastleDefenseGame } from './games/CastleDefenseGame';
import { ScienceLabGame } from './games/ScienceLabGame';

const GAME_LIST: {
  id: GameId;
  title: string;
  emoji: string;
  desc: string;
  triggerHint: string;
}[] = [
  {
    id: 'parkour',
    title: '太空救援跑酷',
    emoji: '🚀',
    desc: '控制宇航员跳跃躲避陨石、收集星星。',
    triggerHint: '撞障触发知识救援 → 满血复活 + 护盾',
  },
  {
    id: 'maze',
    title: '迷宫大挑战',
    emoji: '🧭',
    desc: '探索随机迷宫，破解魔法门与神秘宝箱。',
    triggerHint: '遇锁门/宝箱答题 → 开门通行 + 额外金币',
  },
  {
    id: 'gomoku',
    title: '智慧五子棋',
    emoji: '⚫',
    desc: '挑战三档棋力 AI，巧用智慧锦囊反败为胜。',
    triggerHint: '答对知识点解锁：绝杀提示 / 悔棋 / 双子连下',
  },
  {
    id: 'meteor',
    title: '知识流星雨',
    emoji: '☄️',
    desc: '快速匹配落下的学科流星，考验反应与知识面。',
    triggerHint: '护盾耗尽触发救援 → 恢复全满能量盾',
  },
  {
    id: 'defense',
    title: '魔法城堡守卫战',
    emoji: '🏰',
    desc: '点击击退来袭的怪兽军团，保卫魔法城堡！',
    triggerHint: '答题释放“全屏超级大招”与“城墙修复”',
  },
  {
    id: 'lab',
    title: '奇趣科学实验室',
    emoji: '🧪',
    desc: '亲手调节杠杆天平、酸碱变色魔法水与电路。',
    triggerHint: '实验过关或解锁神秘配方触发趣味百科检验',
  },
];

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function App() {
  const [authQuestions, setAuthQuestions] = useState<KnowledgeCard[]>([]);
  const [allCards, setAllCards] = useState<KnowledgeCard[]>([]);
  const [loading, setLoading] = useState(true);

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [sessionMinutes, setSessionMinutes] = useState<15 | 20>(15);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const [sessionStars, setSessionStars] = useState(0);
  const [sessionCoins, setSessionCoins] = useState(0);

  const [navTab, setNavTab] = useState<'hall' | 'encyclopedia' | 'shop'>('hall');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('all');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  const [pendingRescue, setPendingRescue] = useState<{
    card: KnowledgeCard;
    trigger: RescueTrigger;
  } | null>(null);

  const {
    profiles,
    activeProfile,
    recordAnswer,
    addBonusCoins,
    buyOrEquipItem,
    createProfile,
    switchProfile,
  } = useAppStore();

  useEffect(() => {
    fetch('/data/auth_gate_questions.json')
      .then((r) => r.json())
      .then((authData) => {
        setAuthQuestions(authData);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    const subjects = [
      'chinese',
      'english',
      'math',
      'geography',
      'physics',
      'chemistry',
      'comprehensive',
    ];
    Promise.all(
      subjects.map((s) =>
        fetch(`/data/subjects/${s}.json`)
          .then((r) => r.json())
          .catch(() => [])
      )
    ).then((arrays) => {
      setAllCards(arrays.flat());
    });
  }, []);

  // Eye-care countdown timer (15-20 min)
  useEffect(() => {
    if (!isUnlocked || isTimeUp) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsTimeUp(true);
          setPendingRescue(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isUnlocked, isTimeUp]);

  const handleUnlock = (mins: 15 | 20) => {
    setSessionMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsTimeUp(false);
    setSessionStars(0);
    setSessionCoins(0);
    setIsUnlocked(true);
  };

  const handleRestartGate = () => {
    setIsUnlocked(false);
    setIsTimeUp(false);
    setActiveGame(null);
  };

  const pickRescueCard = useCallback((): KnowledgeCard | null => {
    if (!allCards.length) return null;
    let pool = allCards.filter((c) => c.difficulty === difficulty);
    if (selectedSubject !== 'all') {
      const subjPool = pool.filter((c) => c.subject === selectedSubject);
      if (subjPool.length > 0) pool = subjPool;
      else pool = allCards.filter((c) => c.subject === selectedSubject);
    }
    if (!pool.length) pool = allCards;
    return pool[Math.floor(Math.random() * pool.length)];
  }, [allCards, difficulty, selectedSubject]);

  const handleTriggerRescue = useCallback(
    (trigger: RescueTrigger) => {
      const card = pickRescueCard();
      if (!card) {
        trigger.onSuccess();
        return;
      }
      setPendingRescue({ card, trigger });
    },
    [pickRescueCard]
  );

  const handleRescueSuccess = (card: KnowledgeCard, stars: number, coins: number) => {
    recordAnswer(card.id, true, stars, coins);
    setSessionStars((s) => s + stars);
    setSessionCoins((c) => c + coins);
    const cb = pendingRescue?.trigger.onSuccess;
    setPendingRescue(null);
    cb?.();
  };

  const handleRescueWrong = (card: KnowledgeCard) => {
    recordAnswer(card.id, false, 0, 0);
  };

  const handleGameScore = useCallback(
    (coins: number, stars = 0) => {
      addBonusCoins(coins, stars);
      setSessionCoins((c) => c + coins);
      setSessionStars((s) => s + stars);
    },
    [addBonusCoins]
  );

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>🚀</div>
          <h2>正在准备 1,750+ 全学科知识库...</h2>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <AuthGate
        questions={authQuestions}
        profiles={profiles}
        activeProfile={activeProfile}
        onSelectProfile={switchProfile}
        onCreateProfile={createProfile}
        onUnlock={handleUnlock}
      />
    );
  }

  if (isTimeUp) {
    return (
      <EyeCareLock
        profile={activeProfile}
        sessionMinutes={sessionMinutes}
        sessionStars={sessionStars}
        sessionCoins={sessionCoins}
        onRestartGate={handleRestartGate}
      />
    );
  }

  const rank = getExplorerRank(activeProfile.stars);
  const showWarning = secondsLeft <= 180; // 3 min warning
  const isUrgent = secondsLeft <= 60; // 1 min urgent

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 30 }}>{activeProfile.avatar}</span>
            <div>
              <div style={{ fontWeight: 900, fontSize: 16 }}>
                {activeProfile.nickname}{' '}
                <span className="badge-pill badge-easy" style={{ marginLeft: 4 }}>
                  {rank.title}
                </span>
              </div>
              <div style={{ fontSize: 12, color: '#64748b', fontWeight: 700 }}>
                ⭐ {activeProfile.stars} 智慧星 · 🪙 {activeProfile.coins} 能量币 · 📖 图鉴 {activeProfile.unlockedCards.length}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div
              className="badge-pill"
              style={{
                background: isUrgent ? '#ffe4e6' : showWarning ? '#fef3c7' : '#eff6ff',
                color: isUrgent ? '#be123c' : showWarning ? '#92400e' : '#1d4ed8',
              }}
            >
              <Clock size={14} /> 护眼倒计时 {formatSeconds(secondsLeft)}
            </div>

            <button
              type="button"
              className={`btn-tactile ${navTab === 'hall' ? 'btn-primary' : 'btn-soft'}`}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => {
                setNavTab('hall');
                setActiveGame(null);
              }}
            >
              <Gamepad2 size={15} /> 游戏大厅
            </button>
            <button
              type="button"
              className={`btn-tactile ${navTab === 'encyclopedia' ? 'btn-primary' : 'btn-soft'}`}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => {
                setNavTab('encyclopedia');
                setActiveGame(null);
              }}
            >
              <BookOpen size={15} /> 图鉴
            </button>
            <button
              type="button"
              className={`btn-tactile ${navTab === 'shop' ? 'btn-primary' : 'btn-soft'}`}
              style={{ padding: '7px 14px', fontSize: 13 }}
              onClick={() => {
                setNavTab('shop');
                setActiveGame(null);
              }}
            >
              <ShoppingBag size={15} /> 基地商店
            </button>
            <button
              type="button"
              className="btn-tactile btn-soft"
              style={{ padding: '7px 10px', fontSize: 13 }}
              title="退出重新答题"
              onClick={handleRestartGate}
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Early Eye-Care Warning Banner */}
      {showWarning && (
        <div
          style={{
            background: isUrgent ? '#ffe4e6' : '#fef3c7',
            color: isUrgent ? '#9f1239' : '#92400e',
            padding: '10px 16px',
            textAlign: 'center',
            fontWeight: 800,
            fontSize: 14,
            borderBottom: '2px solid #fde68a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <AlertTriangle size={18} />
          {isUrgent
            ? `护眼提醒：还剩不到 1 分钟（${secondsLeft}秒），马上就要休息啦！`
            : `护眼提醒：本轮游玩还剩 ${Math.ceil(secondsLeft / 60)} 分钟，注意保护眼睛哦！`}
        </div>
      )}

      {/* Main Content */}
      <main className="main-container">
        {navTab === 'encyclopedia' && (
          <EncyclopediaView
            allCards={allCards}
            unlockedIds={activeProfile.unlockedCards}
            wrongIds={activeProfile.wrongCardIds}
          />
        )}

        {navTab === 'shop' && (
          <ShopView profile={activeProfile} onBuyOrEquip={buyOrEquipItem} />
        )}

        {navTab === 'hall' && !activeGame && (
          <div>
            {/* Mode & Difficulty Selector */}
            <div className="card-surface" style={{ padding: 20, marginBottom: 22 }}>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#475569', marginBottom: 8 }}>
                  1️⃣ 选择挑战难度（随时可切换）
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {(['easy', 'medium', 'challenge'] as Difficulty[]).map((d) => {
                    const meta = DIFFICULTY_META[d];
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`btn-tactile ${difficulty === d ? 'btn-primary' : 'btn-soft'}`}
                        style={{ padding: '9px 16px' }}
                      >
                        {meta.label} <span style={{ fontSize: 12, opacity: 0.85 }}>({meta.desc})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#475569', marginBottom: 8 }}>
                  2️⃣ 选择知识领域（全科综合冒险 或 专精领域）
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {(Object.keys(SUBJECT_META) as SubjectId[]).map((sid) => {
                    const meta = SUBJECT_META[sid];
                    const active = selectedSubject === sid;
                    return (
                      <button
                        key={sid}
                        type="button"
                        onClick={() => setSelectedSubject(sid)}
                        className={`btn-tactile ${active ? 'btn-amber' : 'btn-soft'}`}
                        style={{ padding: '7px 14px', fontSize: 13 }}
                      >
                        {meta.emoji} {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6 Mini-Games Grid */}
            <h1 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 900 }}>
              🎮 选择一款小游戏开始探险
            </h1>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                gap: 18,
              }}
            >
              {GAME_LIST.map((g) => (
                <div
                  key={g.id}
                  className="card-surface"
                  style={{
                    padding: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 40, marginBottom: 8 }}>{g.emoji}</div>
                    <h2 style={{ margin: '0 0 6px', fontSize: 19, fontWeight: 900 }}>{g.title}</h2>
                    <p style={{ margin: '0 0 10px', fontSize: 14, color: '#475569' }}>{g.desc}</p>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 800,
                        color: '#1d4ed8',
                        background: '#eff6ff',
                        padding: '6px 10px',
                        borderRadius: 8,
                      }}
                    >
                      ✨ {g.triggerHint}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-tactile btn-success"
                    style={{ width: '100%' }}
                    onClick={() => setActiveGame(g.id)}
                  >
                    立即出发游玩
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {navTab === 'hall' && activeGame && (
          <div className="card-surface" style={{ padding: 20 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
                paddingBottom: 12,
                borderBottom: '2px solid #e2e8f0',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <button
                type="button"
                className="btn-tactile btn-soft"
                style={{ padding: '7px 14px', fontSize: 13 }}
                onClick={() => setActiveGame(null)}
              >
                <ArrowLeft size={15} /> 返回游戏大厅
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge-pill" style={{ background: SUBJECT_META[selectedSubject].bg, color: SUBJECT_META[selectedSubject].color }}>
                  {SUBJECT_META[selectedSubject].emoji} {SUBJECT_META[selectedSubject].label}
                </span>
                <span className={`badge-pill ${DIFFICULTY_META[difficulty].badgeClass}`}>
                  {DIFFICULTY_META[difficulty].label}
                </span>
              </div>
            </div>

            {activeGame === 'parkour' && (
              <SpaceParkourGame
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
            {activeGame === 'maze' && (
              <MazeGame
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
            {activeGame === 'gomoku' && (
              <GomokuGame
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
            {activeGame === 'meteor' && (
              <MeteorMatchGame
                cards={
                  selectedSubject === 'all'
                    ? allCards
                    : allCards.filter((c) => c.subject === selectedSubject)
                }
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
            {activeGame === 'defense' && (
              <CastleDefenseGame
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
            {activeGame === 'lab' && (
              <ScienceLabGame
                onTriggerRescue={handleTriggerRescue}
                onAddScore={handleGameScore}
                isPaused={Boolean(pendingRescue)}
                difficulty={difficulty}
              />
            )}
          </div>
        )}
      </main>

      {/* Unified Knowledge Rescue Modal */}
      {pendingRescue && (
        <KnowledgeRescueModal
          card={pendingRescue.card}
          reasonText={pendingRescue.trigger.reasonText}
          onSuccess={handleRescueSuccess}
          onWrongAttempt={handleRescueWrong}
        />
      )}
    </div>
  );
}

export default App;
