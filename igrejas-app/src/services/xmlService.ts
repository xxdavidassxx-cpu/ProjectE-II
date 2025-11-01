export class XmlService {
    private fs = require('fs');
    private path = require('path');

    constructor(private dataDirectory: string) {}

    public readXmlFile(igrejaId: string): Promise<any> {
        return new Promise((resolve, reject) => {
            const filePath = path.join(this.dataDirectory, igrejaId, 'content.xml');
            this.fs.readFile(filePath, 'utf8', (err: any, data: string) => {
                if (err) {
                    return reject(err);
                }
                resolve(this.parseXml(data));
            });
        });
    }

    private parseXml(xmlData: string): any {
        // Assuming xmlParser is a utility that converts XML to JSON
        const xmlParser = require('../parsers/xmlParser');
        return xmlParser.parse(xmlData);
    }
}