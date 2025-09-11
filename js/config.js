const config = {
    workspaceSize: { width: 1000, height: 600 },
    exportSize: { width: 1000, height: 600 },

    get exportMargin() {
        return {
            left: 0,
            top: 0
        };
    },

    templateLayouts: {
        single: {
            opony: [{ "centerX": 0.5, "centerY": 0.5, "widthNorm": 0.4, "angle": 0 }],
            felgi: [{ "centerX": 0.5, "centerY": 0.5, "widthNorm": 0.3, "angle": 0 }],
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 }
        },
        double: {
            opony: [
                { "centerX": 0.3, "centerY": 0.5, "widthNorm": 0.35, "angle": 0 },
                { "centerX": 0.7, "centerY": 0.5, "widthNorm": 0.35, "angle": 0 }
            ],
            felgi: [
                { "centerX": 0.3, "centerY": 0.5, "widthNorm": 0.25, "angle": 0 },
                { "centerX": 0.7, "centerY": 0.5, "widthNorm": 0.25, "angle": 0 }
            ],
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 }
        },
        triple: {
            opony: [
                { "centerX": 0.2, "centerY": 0.5, "widthNorm": 0.25, "angle": 0 },
                { "centerX": 0.5, "centerY": 0.5, "widthNorm": 0.25, "angle": 0 },
                { "centerX": 0.8, "centerY": 0.5, "widthNorm": 0.25, "angle": 0 }
            ],
            felgi: [
                { "centerX": 0.2, "centerY": 0.5, "widthNorm": 0.18, "angle": 0 },
                { "centerX": 0.5, "centerY": 0.5, "widthNorm": 0.18, "angle": 0 },
                { "centerX": 0.8, "centerY": 0.5, "widthNorm": 0.18, "angle": 0 }
            ],
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 }
        },
        quad: {
            opony: [
                { "centerX": 0.25, "centerY": 0.25, "widthNorm": 0.3, "angle": 0 },
                { "centerX": 0.75, "centerY": 0.25, "widthNorm": 0.3, "angle": 0 },
                { "centerX": 0.25, "centerY": 0.75, "widthNorm": 0.3, "angle": 0 },
                { "centerX": 0.75, "centerY": 0.75, "widthNorm": 0.3, "angle": 0 }
            ],
            felgi: [
                { "centerX": 0.25, "centerY": 0.25, "widthNorm": 0.2, "angle": 0 },
                { "centerX": 0.75, "centerY": 0.25, "widthNorm": 0.2, "angle": 0 },
                { "centerX": 0.25, "centerY": 0.75, "widthNorm": 0.2, "angle": 0 },
                { "centerX": 0.75, "centerY": 0.75, "widthNorm": 0.2, "angle": 0 }
            ],
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 }
        }
    },

    get defaultTemplate() {
        return {
            "canvas": { "width": this.workspaceSize.width, "height": this.workspaceSize.height },
            "exportArea": {
                "width": this.exportSize.width,
                "height": this.exportSize.height,
                "left": this.exportMargin.left,
                "top": this.exportMargin.top
            },
            "opony": this.templateLayouts.quad.opony,
            "felgi": this.templateLayouts.quad.felgi,
            "marka": this.templateLayouts.quad.marka
        };
    }
};

const state = {
    canvas: null,
    oponyImgs: new Array(20).fill(null),
    felgiImgs: new Array(20).fill(null),
    markaImg: null,
    currentTemplate: null,
    copiedOpona: null,
    copiedFelga: null,
    copiedMarka: null,
    copiedGroup: null,
    lastCopiedType: null,
    selectedElements: [],
    history: [],
    historyIndex: -1,
    currentZoom: 1,
    isPanning: false,
    lastPanPoint: { x: 0, y: 0 },
    snapToGrid: false,
    snapDistance: 20,
    alignmentLines: [],
    snapMode: 'precise',
    historyTimeout: null,
    gridOverlay: null,
    exportBoundary: null,
    alignmentTimeout: null,
    tireSizes: new Array(20).fill(300),
    rimSizes: new Array(20).fill(200),
    brandSize: 100,
    showSpacingGuides: true
};

function initializeState() {
    state.canvas = new fabric.Canvas('zestaw');
    state.canvas.setBackgroundColor('#ffffff');
    state.currentTemplate = config.defaultTemplate;
}
