const FEEDBACK_STORAGE_KEY = 'tutorialRankerFeedback';

type FeedbackStore = {
  [identifier: string]: 'up' | 'down';
};

const getFeedbackStore = (): FeedbackStore => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = localStorage.getItem(FEEDBACK_STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    }
    return {};
  } catch (e) {
    console.error("Could not parse feedback from localStorage", e);
    return {};
  }
};

const saveFeedbackStore = (store: FeedbackStore) => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(store));
    }
  } catch (e) {
    console.error("Could not save feedback to localStorage", e);
  }
};

/**
 * Creates a stable identifier for a tutorial using its URL or title.
 */
export const createIdentifier = (url: string, title: string): string => {
  return (url || '').trim() || (title || '').trim();
};

/**
 * Retrieves the feedback for a given tutorial identifier.
 */
export const getFeedbackForIdentifier = (identifier: string): 'up' | 'down' | null => {
  if (!identifier) return null;
  const store = getFeedbackStore();
  return store[identifier] || null;
};

/**
 * Sets or toggles the feedback for a given tutorial identifier.
 */
export const setFeedbackForIdentifier = (identifier: string, vote: 'up' | 'down') => {
  if (!identifier) return;
  const store = getFeedbackStore();
  if (store[identifier] === vote) {
    // If clicking the same button again, clear the vote
    delete store[identifier];
  } else {
    store[identifier] = vote;
  }
  saveFeedbackStore(store);
};
