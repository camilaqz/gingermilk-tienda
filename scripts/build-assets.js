const fs = require('node:fs');
const path = require('node:path');
const CleanCSS = require('clean-css');
const { minify } = require('terser');

const root = path.resolve(__dirname, '..');
const assets = ['css', 'js'].flatMap(directory => {
    const absoluteDirectory = path.join(root, directory);
    return fs.readdirSync(absoluteDirectory)
        .filter(file => /\.(css|js)$/.test(file) && !/\.min\.(css|js)$/i.test(file))
        .map(file => path.join(absoluteDirectory, file));
});
assets.push(path.join(root, 'dashboard.css'), path.join(root, 'dashboard.js'));

async function build() {
    for (const sourcePath of assets) {
        const source = fs.readFileSync(sourcePath, 'utf8');
        const extension = path.extname(sourcePath);
        const outputPath = sourcePath.slice(0, -extension.length) + `.min${extension}`;

        if (extension === '.css') {
            const result = new CleanCSS({ level: 2 }).minify(source);
            if (result.errors.length) throw new Error(`${sourcePath}: ${result.errors.join('; ')}`);
            fs.writeFileSync(outputPath, result.styles);
            continue;
        }

        const result = await minify(source, { format: { comments: false } });
        if (!result.code) throw new Error(`Terser no generó código para ${sourcePath}`);
        fs.writeFileSync(outputPath, result.code);
    }

    console.log(`Assets minificados: ${assets.length}`);
}

build().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
