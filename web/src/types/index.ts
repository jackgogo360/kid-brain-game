export type SubjectId =
  | 'all'
  | 'chinese'
  | 'english'
  | 'math'
  | 'geography'
  | 'physics'
  | 'chemistry'
  | 'comprehensive';

export type Difficulty = 'easy' | 'medium' | 'challenge';

export type GameId =
  | 'parkour'
  | 'defense'
  | 'lab'
  | 'meteor'
  | 'maze'
  | 'gomoku';

export interface KnowledgeCard {
  id: string;
  subject: Exclude<SubjectId, 'all'>;
  difficulty: Difficulty;
  title: string;
  knowledge: string;
  extension: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  hint: string;
  speechText?: string;
  speechLang?: 'zh-CN' | 'en-US' | '';
  speechPinyin?: string;
  svgAsset?: string;
}

export interface UserProfile {
  id: string;
  nickname: string;
  avatar: string;
  stars: number; // 智慧星 XP（只增不减）
  coins: number; // 能量币（可消费）
  unlockedCards: string[];
  wrongCardIds: string[];
  ownedItems: string[];
  equippedSkin: string;
  totalAnswered: number;
  totalCorrect: number;
}

export interface RescueTrigger {
  triggerType: 'revive' | 'powerup' | 'gate' | 'hint';
  reasonText: string;
  onSuccess: () => void;
}

export const SUBJECT_META: Record<
  SubjectId,
  { label: string; emoji: string; color: string; bg: string }
> = {
  all: { label: '全科综合冒险', emoji: '🌟', color: '#2563eb', bg: '#eff6ff' },
  chinese: { label: '语文诗海', emoji: '📜', color: '#dc2626', bg: '#fef2f2' },
  english: { label: '英语魔法城', emoji: '🔤', color: '#0284c7', bg: '#f0f9ff' },
  math: { label: '数学齿轮谷', emoji: '🔢', color: '#d97706', bg: '#fffbeb' },
  geography: { label: '地理环球岛', emoji: '🌍', color: '#16a34a', bg: '#f0fdf4' },
  physics: { label: '物理实验室', emoji: '⚡', color: '#0d9488', bg: '#f0fdfa' },
  chemistry: { label: '化学炼金坊', emoji: '🧪', color: '#ea580c', bg: '#fff7ed' },
  comprehensive: { label: '三公/幼升小', emoji: '🏆', color: '#be123c', bg: '#fff1f2' },
};

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; badgeClass: string; multiplier: number; desc: string }
> = {
  easy: { label: '容易', badgeClass: 'badge-easy', multiplier: 1, desc: '基础启蒙 · 轻松上手' },
  medium: { label: '中等', badgeClass: 'badge-medium', multiplier: 1.5, desc: '日常进阶 · 思维拓展' },
  challenge: { label: '挑战', badgeClass: 'badge-challenge', multiplier: 2, desc: '高阶难题 · 双倍积分' },
};
