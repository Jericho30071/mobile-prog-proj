import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bgColor: string;
  points: number;
  category: 'savings' | 'usage' | 'streak' | 'community' | 'special';
  requirement: number;
  unit: string;
  earned: boolean;
  earnedDate?: string;
  progress: number;
}

export interface UserAchievements {
  totalPoints: number;
  level: number;
  levelTitle: string;
  achievements: Achievement[];
  streakDays: number;
  lastActiveDate: string;
}

// Achievement definitions
const ACHIEVEMENTS: Omit<Achievement, 'earned' | 'earnedDate' | 'progress'>[] = [
  // Savings achievements
  {
    id: 'first_saver',
    title: 'First Saver',
    description: 'Save energy for the first time',
    icon: 'zap',
    color: '#3b82f6',
    bgColor: '#dbeafe',
    points: 50,
    category: 'savings',
    requirement: 1,
    unit: 'kWh saved',
  },
  {
    id: 'energy_champion',
    title: 'Energy Champion',
    description: 'Save 100 kWh of energy',
    icon: 'award',
    color: '#eab308',
    bgColor: '#fef9c3',
    points: 200,
    category: 'savings',
    requirement: 100,
    unit: 'kWh saved',
  },
  {
    id: 'eco_warrior',
    title: 'Eco Warrior',
    description: 'Save 500 kWh of energy',
    icon: 'shield',
    color: '#10b981',
    bgColor: '#d1fae5',
    points: 500,
    category: 'savings',
    requirement: 500,
    unit: 'kWh saved',
  },
  {
    id: 'planet_protector',
    title: 'Planet Protector',
    description: 'Save 1000 kWh of energy',
    icon: 'globe',
    color: '#06b6d4',
    bgColor: '#cffafe',
    points: 1000,
    category: 'savings',
    requirement: 1000,
    unit: 'kWh saved',
  },
  
  // Usage achievements
  {
    id: 'device_master',
    title: 'Device Master',
    description: 'Connect 5 smart devices',
    icon: 'cpu',
    color: '#8b5cf6',
    bgColor: '#ede9fe',
    points: 100,
    category: 'usage',
    requirement: 5,
    unit: 'devices',
  },
  {
    id: 'smart_home',
    title: 'Smart Home',
    description: 'Connect 10 smart devices',
    icon: 'home',
    color: '#6366f1',
    bgColor: '#e0e7ff',
    points: 250,
    category: 'usage',
    requirement: 10,
    unit: 'devices',
  },
  {
    id: 'scheduler_pro',
    title: 'Scheduler Pro',
    description: 'Create 5 automated schedules',
    icon: 'clock',
    color: '#f97316',
    bgColor: '#ffedd5',
    points: 150,
    category: 'usage',
    requirement: 5,
    unit: 'schedules',
  },
  {
    id: 'goal_setter',
    title: 'Goal Setter',
    description: 'Set your first energy goal',
    icon: 'target',
    color: '#ef4444',
    bgColor: '#fee2e2',
    points: 75,
    category: 'usage',
    requirement: 1,
    unit: 'goals',
  },
  
  // Streak achievements
  {
    id: 'week_warrior',
    title: 'Week Warrior',
    description: 'Use the app for 7 consecutive days',
    icon: 'calendar',
    color: '#10b981',
    bgColor: '#d1fae5',
    points: 100,
    category: 'streak',
    requirement: 7,
    unit: 'days',
  },
  {
    id: 'month_master',
    title: 'Month Master',
    description: 'Use the app for 30 consecutive days',
    icon: 'star',
    color: '#eab308',
    bgColor: '#fef9c3',
    points: 300,
    category: 'streak',
    requirement: 30,
    unit: 'days',
  },
  {
    id: 'dedicated_saver',
    title: 'Dedicated Saver',
    description: 'Use the app for 100 consecutive days',
    icon: 'heart',
    color: '#ef4444',
    bgColor: '#fee2e2',
    points: 1000,
    category: 'streak',
    requirement: 100,
    unit: 'days',
  },
  
  // Community achievements
  {
    id: 'tip_collector',
    title: 'Tip Collector',
    description: 'Save 10 energy tips to favorites',
    icon: 'bookmark',
    color: '#f97316',
    bgColor: '#ffedd5',
    points: 50,
    category: 'community',
    requirement: 10,
    unit: 'tips',
  },
  {
    id: 'challenge_accepted',
    title: 'Challenge Accepted',
    description: 'Complete your first community challenge',
    icon: 'flag',
    color: '#8b5cf6',
    bgColor: '#ede9fe',
    points: 150,
    category: 'community',
    requirement: 1,
    unit: 'challenges',
  },
  
  // Special achievements
  {
    id: 'early_adopter',
    title: 'Early Adopter',
    description: 'Join SmartEnergySaver in 2024',
    icon: 'gift',
    color: '#ec4899',
    bgColor: '#fce7f3',
    points: 200,
    category: 'special',
    requirement: 1,
    unit: 'special',
  },
  {
    id: 'carbon_neutral',
    title: 'Carbon Neutral',
    description: 'Offset 100 kg of CO₂ emissions',
    icon: 'leaf',
    color: '#22c55e',
    bgColor: '#dcfce7',
    points: 500,
    category: 'special',
    requirement: 100,
    unit: 'kg CO₂',
  },
];

// Level definitions
const LEVELS = [
  { level: 1, title: 'Energy Newbie', minPoints: 0 },
  { level: 2, title: 'Energy Apprentice', minPoints: 100 },
  { level: 3, title: 'Energy Saver', minPoints: 300 },
  { level: 4, title: 'Energy Expert', minPoints: 600 },
  { level: 5, title: 'Energy Master', minPoints: 1000 },
  { level: 6, title: 'Energy Champion', minPoints: 1500 },
  { level: 7, title: 'Energy Legend', minPoints: 2500 },
  { level: 8, title: 'Eco Warrior', minPoints: 4000 },
  { level: 9, title: 'Planet Protector', minPoints: 6000 },
  { level: 10, title: 'Sustainability Hero', minPoints: 10000 },
];

const STORAGE_KEY = 'user_achievements';

/**
 * Get user's current level based on points
 */
export const getLevel = (points: number): { level: number; title: string } => {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (points >= LEVELS[i].minPoints) {
      return { level: LEVELS[i].level, title: LEVELS[i].title };
    }
  }
  return { level: 1, title: 'Energy Newbie' };
};

/**
 * Get points needed for next level
 */
export const getNextLevelPoints = (currentPoints: number): number => {
  for (const level of LEVELS) {
    if (currentPoints < level.minPoints) {
      return level.minPoints;
    }
  }
  return LEVELS[LEVELS.length - 1].minPoints;
};

/**
 * Initialize achievements for a new user
 */
export const initializeAchievements = (): UserAchievements => {
  const achievements: Achievement[] = ACHIEVEMENTS.map(a => ({
    ...a,
    earned: false,
    progress: 0,
  }));
  
  // Auto-earn "Early Adopter" for 2024 users
  const earlyAdopter = achievements.find(a => a.id === 'early_adopter');
  if (earlyAdopter && new Date().getFullYear() === 2024) {
    earlyAdopter.earned = true;
    earlyAdopter.earnedDate = new Date().toISOString();
    earlyAdopter.progress = 1;
  }
  
  const totalPoints = achievements.filter(a => a.earned).reduce((sum, a) => sum + a.points, 0);
  const { level, title } = getLevel(totalPoints);
  
  return {
    totalPoints,
    level,
    levelTitle: title,
    achievements,
    streakDays: 0,
    lastActiveDate: new Date().toISOString().split('T')[0],
  };
};

/**
 * Load achievements from storage
 */
export const loadAchievements = async (): Promise<UserAchievements> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading achievements:', error);
  }
  return initializeAchievements();
};

/**
 * Save achievements to storage
 */
export const saveAchievements = async (data: UserAchievements): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving achievements:', error);
  }
};

/**
 * Update achievement progress
 */
export const updateAchievementProgress = async (
  achievementId: string,
  progress: number
): Promise<{ earned: boolean; achievement?: Achievement }> => {
  const data = await loadAchievements();
  const achievement = data.achievements.find(a => a.id === achievementId);
  
  if (!achievement || achievement.earned) {
    return { earned: false };
  }
  
  achievement.progress = Math.min(progress, achievement.requirement);
  
  if (achievement.progress >= achievement.requirement) {
    achievement.earned = true;
    achievement.earnedDate = new Date().toISOString();
    data.totalPoints += achievement.points;
    
    const { level, title } = getLevel(data.totalPoints);
    data.level = level;
    data.levelTitle = title;
    
    await saveAchievements(data);
    return { earned: true, achievement };
  }
  
  await saveAchievements(data);
  return { earned: false };
};

/**
 * Update daily streak
 */
export const updateStreak = async (): Promise<{ streakDays: number; newStreak: boolean }> => {
  const data = await loadAchievements();
  const today = new Date().toISOString().split('T')[0];
  const lastActive = data.lastActiveDate;
  
  if (lastActive === today) {
    return { streakDays: data.streakDays, newStreak: false };
  }
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (lastActive === yesterdayStr) {
    data.streakDays += 1;
  } else {
    data.streakDays = 1;
  }
  
  data.lastActiveDate = today;
  
  // Check streak achievements
  const streakAchievements = ['week_warrior', 'month_master', 'dedicated_saver'];
  for (const id of streakAchievements) {
    await updateAchievementProgress(id, data.streakDays);
  }
  
  await saveAchievements(data);
  return { streakDays: data.streakDays, newStreak: true };
};

/**
 * Get achievement categories with counts
 */
export const getAchievementCategories = (achievements: Achievement[]): Array<{
  category: string;
  total: number;
  earned: number;
}> => {
  const categories = ['savings', 'usage', 'streak', 'community', 'special'];
  return categories.map(cat => ({
    category: cat.charAt(0).toUpperCase() + cat.slice(1),
    total: achievements.filter(a => a.category === cat).length,
    earned: achievements.filter(a => a.category === cat && a.earned).length,
  }));
};

/**
 * Get recently earned achievements
 */
export const getRecentAchievements = (achievements: Achievement[], limit: number = 3): Achievement[] => {
  return achievements
    .filter(a => a.earned && a.earnedDate)
    .sort((a, b) => new Date(b.earnedDate!).getTime() - new Date(a.earnedDate!).getTime())
    .slice(0, limit);
};

/**
 * Get next achievable achievements
 */
export const getNextAchievements = (achievements: Achievement[], limit: number = 3): Achievement[] => {
  return achievements
    .filter(a => !a.earned && a.progress > 0)
    .sort((a, b) => (b.progress / b.requirement) - (a.progress / a.requirement))
    .slice(0, limit);
};
