/**
 * Reset localStorage challenges to use proper cid_*_structure
 * Run this in browser console to clear old dummy challenges
 */

export const resetToProperChallenges = () => {
  // Clear old localStorage data
  localStorage.removeItem('nexus_projects');
  
  // Clear any old challenge data
  const keys = Object.keys(localStorage);
  keys.forEach(key => {
    if (key.startsWith('nexus_challenge_') && !key.includes('cid_')) {
      localStorage.removeItem(key);
    }
  });
  
  console.log('✅ Cleared old challenge data. Refresh page to see proper cid_*_structure challenges.');
  
  // Optionally reload the page
  if (window.confirm('Reload page to see new challenge structure?')) {
    window.location.reload();
  }
};

// Browser console helper
if (typeof window !== 'undefined') {
  window.resetToProperChallenges = resetToProperChallenges;
}