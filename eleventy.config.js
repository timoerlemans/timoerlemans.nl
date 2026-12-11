import cssmin from './src/_lib/cssmin.js';
import { formatDate, isoDate } from './src/_lib/dates.js';
import { starsHtml } from './src/_lib/letterboxd.js';
import { hobbySentence } from './src/_lib/hobbies.js';
import { emailLink, encodeEntities } from './src/_lib/email.js';

// Lokaal staat READWISE_TOKEN in .env; op Netlify is er geen .env en komt het uit de omgeving.
try {
    process.loadEnvFile();
} catch {
    // geen .env: niets te laden
}

export default config => {
    // Tell 11ty to use the .eleventyignore and ignore our .gitignore file
    config.setUseGitIgnore(false);

    // WSL: wijzigingen op een Windows-schijf (/mnt/c) geven geen inotify-events.
    if (process.platform === 'linux' && process.cwd().startsWith('/mnt/')) {
        config.setChokidarConfig({ usePolling: true, interval: 300 });
    }

    config.addPassthroughCopy('./src/assets/fonts/');
    config.addPassthroughCopy({ './src/favicon.svg': 'favicon.svg', './src/apple-touch-icon.png': 'apple-touch-icon.png' });

    config.addFilter('cssmin', cssmin);
    config.addFilter('formatDate', (date, lang, style) => formatDate(date, lang, style));
    config.addNunjucksGlobal('hobbySentence', hobbySentence);
    config.addNunjucksGlobal('emailLink', emailLink);
    config.addFilter('entities', encodeEntities);
    config.addFilter('isoDate', isoDate);
    config.addFilter('stars', starsHtml);

    return {
        markdownTemplateEngine: 'njk',
        dataTemplateEngine: 'njk',
        htmlTemplateEngine: 'njk',
        dir: {
            // De outputmap (dist) staat in de package.json-scripts, zodat tests een eigen map kunnen kiezen.
            input: 'src'
        }
    };
};
