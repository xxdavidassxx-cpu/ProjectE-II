import fs from 'fs';
import path from 'path';

export const loadXMLFile = (filePath: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                return reject(err);
            }
            resolve(data);
        });
    });
};

export const loadAllXMLFiles = (directory: string): Promise<string[]> => {
    return new Promise((resolve, reject) => {
        fs.readdir(directory, (err, files) => {
            if (err) {
                return reject(err);
            }

            const xmlFiles = files.filter(file => path.extname(file) === '.xml');
            const fileReadPromises = xmlFiles.map(file => loadXMLFile(path.join(directory, file)));

            Promise.all(fileReadPromises)
                .then(resolve)
                .catch(reject);
        });
    });
};