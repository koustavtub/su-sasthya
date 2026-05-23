export interface OnboardingPreferences {
  primaryRole: string;
  theme: "light" | "dark" | "system";
  compactNav: boolean;
}

export interface OnboardingState {
  completed: boolean;
  preferences: OnboardingPreferences;
}

const DEFAULT_PREFS: OnboardingPreferences = {
  primaryRole: "",
  theme: "system",
  compactNav: false,
};

function storageKey(userId: string) {
  return `su_Swasthya_onboarding_${userId}`;
}

export function getOnboardingState(userId: string): OnboardingState {
  if (typeof window === "undefined") {
    return { completed: true, preferences: DEFAULT_PREFS };
  }
  const raw = localStorage.getItem(storageKey(userId));
  if (!raw) {
    return { completed: false, preferences: DEFAULT_PREFS };
  }
  try {
    return JSON.parse(raw) as OnboardingState;
  } catch {
    return { completed: false, preferences: DEFAULT_PREFS };
  }
}

export function saveOnboardingState(userId: string, state: OnboardingState): void {
  localStorage.setItem(storageKey(userId), JSON.stringify(state));
}

export function completeOnboarding(
  userId: string,
  preferences: OnboardingPreferences,
): void {
  saveOnboardingState(userId, { completed: true, preferences });

  if (preferences.theme === "dark") {
    document.documentElement.classList.add("dark");
    localStorage.setItem("theme", "dark");
  } else if (preferences.theme === "light") {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", "light");
  }

  if (preferences.compactNav) {
    localStorage.setItem("nav_compact", "true");
  }
}

export function resetOnboarding(userId: string): void {
  localStorage.removeItem(storageKey(userId));
}
