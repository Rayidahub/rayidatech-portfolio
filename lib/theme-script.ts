/** Set only when a visitor uses the theme button, never by default. */
export const THEME_CHOICE_KEY = 'theme_choice';

/**
 * Inline script that sets the theme before first paint.
 *
 * Everyone starts in light mode. A theme the visitor picked is kept across
 * page loads until an admin locks the toggle or resets the theme version.
 * The older `theme` key is not trusted as a choice, because earlier releases
 * saved the site default there for every visitor.
 */
export function buildThemeScript(allowToggle: boolean, themeVersion: number): string {
  return `
(function() {
  var theme = 'light';
  try {
    var storedVersion = parseInt(localStorage.getItem('theme_version') || '0', 10);
    var choice = localStorage.getItem('${THEME_CHOICE_KEY}');
    if (${allowToggle} && storedVersion >= ${themeVersion} && (choice === 'light' || choice === 'dark')) {
      theme = choice;
    } else {
      localStorage.removeItem('${THEME_CHOICE_KEY}');
      localStorage.setItem('theme_version', '${themeVersion}');
    }
    localStorage.setItem('theme', theme);
  } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);
})();
`;
}
