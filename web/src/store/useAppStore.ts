import { useState, useEffect, useCallback } from 'react';
import { type UserProfile } from '../types';

const STORAGE_KEY = 'kid_brain_game_profiles_v1';
const ACTIVE_KEY = 'kid_brain_game_active_profile_v1';

export const SHOP_ITEMS = [
  { id: 'skin_astronaut', name: '星际宇航员', icon: '🧑‍🚀', price: 0, desc: '初始探索套装' },
  { id: 'skin_wizard', name: '智慧小巫师', icon: '🧙', price: 30, desc: '佩戴魔法星辰帽' },
  { id: 'skin_robot', name: '机甲小博士', icon: '🤖', price: 50, desc: '搭载百科超级芯片' },
  { id: 'skin_panda', name: '功夫小熊猫', icon: '🐼', price: 80, desc: '国宝级探险伙伴' },
  { id: 'skin_dragon', name: '烈焰小飞龙', icon: '🐲', price: 120, desc: '传说级龙族皮肤' },
  { id: 'pet_rocket', name: '迷你太空舱', icon: '🚀', price: 60, desc: '基地专属装饰' },
  { id: 'pet_telescope', name: '天文望远镜', icon: '🔭', price: 90, desc: '探索遥远星系' },
];

export function getExplorerRank(stars: number): { title: string; nextStars: number } {
  if (stars < 50) return { title: '好奇萌新', nextStars: 50 };
  if (stars < 150) return { title: '智慧学徒', nextStars: 150 };
  if (stars < 350) return { title: '科学小达人', nextStars: 350 };
  if (stars < 700) return { title: '知识领航员', nextStars: 700 };
  return { title: '百科全能王', nextStars: 1500 };
}

function createDefaultProfile(nickname = '小小探险家', avatar = '🧑‍🚀'): UserProfile {
  return {
    id: 'profile_' + Date.now(),
    nickname,
    avatar,
    stars: 0,
    coins: 20,
    unlockedCards: [],
    wrongCardIds: [],
    ownedItems: ['skin_astronaut'],
    equippedSkin: 'skin_astronaut',
    totalAnswered: 0,
    totalCorrect: 0,
  };
}

export function useAppStore() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [createDefaultProfile()];
  });

  const [activeId, setActiveId] = useState<string>(() => {
    return localStorage.getItem(ACTIVE_KEY) || '';
  });

  const activeProfile =
    profiles.find((p) => p.id === activeId) || profiles[0];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
      if (activeProfile) {
        localStorage.setItem(ACTIVE_KEY, activeProfile.id);
      }
    } catch {
      // ignore
    }
  }, [profiles, activeProfile]);

  const updateActiveProfile = useCallback(
    (updater: (prev: UserProfile) => UserProfile) => {
      setProfiles((prevList) =>
        prevList.map((p) => (p.id === activeProfile.id ? updater(p) : p))
      );
    },
    [activeProfile.id]
  );

  const recordAnswer = useCallback(
    (cardId: string, isCorrect: boolean, starsEarned: number, coinsEarned: number) => {
      updateActiveProfile((prev) => {
        const unlocked =
          isCorrect && !prev.unlockedCards.includes(cardId)
            ? [...prev.unlockedCards, cardId]
            : prev.unlockedCards;
        const wrong = isCorrect
          ? prev.wrongCardIds.filter((id) => id !== cardId)
          : prev.wrongCardIds.includes(cardId)
          ? prev.wrongCardIds
          : [...prev.wrongCardIds, cardId];

        return {
          ...prev,
          stars: prev.stars + (isCorrect ? starsEarned : 0),
          coins: prev.coins + (isCorrect ? coinsEarned : 0),
          unlockedCards: unlocked,
          wrongCardIds: wrong,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        };
      });
    },
    [updateActiveProfile]
  );

  const addBonusCoins = useCallback(
    (coins: number, stars = 0) => {
      updateActiveProfile((prev) => ({
        ...prev,
        coins: prev.coins + coins,
        stars: prev.stars + stars,
      }));
    },
    [updateActiveProfile]
  );

  const buyOrEquipItem = useCallback(
    (itemId: string, price: number) => {
      updateActiveProfile((prev) => {
        const owned = prev.ownedItems.includes(itemId);
        if (owned) {
          const item = SHOP_ITEMS.find((i) => i.id === itemId);
          return {
            ...prev,
            equippedSkin: itemId,
            avatar: item ? item.icon : prev.avatar,
          };
        }
        if (prev.coins < price) return prev;
        const item = SHOP_ITEMS.find((i) => i.id === itemId);
        return {
          ...prev,
          coins: prev.coins - price,
          ownedItems: [...prev.ownedItems, itemId],
          equippedSkin: itemId,
          avatar: item ? item.icon : prev.avatar,
        };
      });
    },
    [updateActiveProfile]
  );

  const createProfile = useCallback((nickname: string, avatar = '🧑‍🚀') => {
    const newP = createDefaultProfile(nickname.trim() || '小小探险家', avatar);
    setProfiles((prev) => [...prev, newP]);
    setActiveId(newP.id);
  }, []);

  const switchProfile = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  return {
    profiles,
    activeProfile,
    recordAnswer,
    addBonusCoins,
    buyOrEquipItem,
    createProfile,
    switchProfile,
  };
}
