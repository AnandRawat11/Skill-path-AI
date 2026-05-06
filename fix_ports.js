import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dirPath));
    });
}

walkDir('./client/src', function(filePath) {
    if (filePath.endsWith('.jsx') || filePath.endsWith('.js')) {
        let content = fs.readFileSync(filePath, 'utf-8');
        if (content.includes('localhost:5000')) {
            content = content.replace(/localhost:5000/g, 'localhost:5001');
            fs.writeFileSync(filePath, content, 'utf-8');
            console.log('Fixed', filePath);
        }
    }
});
