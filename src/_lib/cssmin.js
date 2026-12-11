import CleanCSS from 'clean-css';

const cleaner = new CleanCSS({ level: 1 });

export default function cssmin(css) {
    return cleaner.minify(css).styles;
}
