import * as xml2js from 'xml2js';
import { promisify } from 'util';
import { readFile } from 'fs';
import { join } from 'path';

const parseString = promisify(xml2js.parseString);

export const parseXMLFile = async (filePath: string): Promise<any> => {
    try {
        const data = await readFile(filePath, 'utf-8');
        const result = await parseString(data);
        return result;
    } catch (error) {
        throw new Error(`Error parsing XML file: ${error.message}`);
    }
};

export const extractPastor = (xmlData: any): any => {
    return xmlData.igreja.pastor[0];
};

export const extractLideres = (xmlData: any): any => {
    return xmlData.igreja.lideres[0].lider;
};

export const extractContato = (xmlData: any): any => {
    return xmlData.igreja.contato[0];
};