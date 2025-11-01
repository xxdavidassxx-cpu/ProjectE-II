class IgrejaController {
    constructor(private xmlService: XmlService) {}

    async getIgrejaData(igrejaId: string) {
        try {
            const data = await this.xmlService.readXmlFile(igrejaId);
            return data;
        } catch (error) {
            throw new Error(`Error fetching data for igreja ${igrejaId}: ${error.message}`);
        }
    }

    async getAllIgrejas() {
        try {
            const igrejasData = await this.xmlService.readAllXmlFiles();
            return igrejasData;
        } catch (error) {
            throw new Error(`Error fetching all igrejas data: ${error.message}`);
        }
    }
}

export default IgrejaController;