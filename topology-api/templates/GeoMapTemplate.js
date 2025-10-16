class GeoMapTemplate {
    constructor(template) {
        this.id = 'GeoMapTemplate';
        this.name = 'GeoMap Template';
        this.description = 'GeoMap Template';
        this.template = template;
        this.image = "/assets/geomap.png";
        this.params = [];
        this.fields = [];
    }
    generateNodes() {
        // TODO: Implement nodes and edges generation
        return { nodes: [], edges: [] };
    }
    generateEdges() {
        return [];
    }

    async setFields() {

    }
}

module.exports = GeoMapTemplate;