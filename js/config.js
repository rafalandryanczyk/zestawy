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
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 },
            tireSizes: { "0": 300 },
            rimSizes: { "0": 200 },
            customSizes: {}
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
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 },
            tireSizes: { "0": 300, "1": 300 },
            rimSizes: { "0": 200, "1": 200 },
            customSizes: {}
        },
        triple: {
            opony: [
                {
                    "centerX": 0.11395582285340192,
                    "centerY": 0.7968853713186369,
                    "widthNorm": 0.2262,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.26,
                        "scaleY": 0.26,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 226.20000000000002,
                        "scaledHeight": 227.76000000000002
                    }
                },
                {
                    "centerX": 0.36899997827148573,
                    "centerY": 0.7962962849934896,
                    "widthNorm": 0.2262,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.26,
                        "scaleY": 0.26,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 226.20000000000002,
                        "scaledHeight": 227.76000000000002
                    }
                },
                {
                    "centerX": 0.6239999625854515,
                    "centerY": 0.7962962849934896,
                    "widthNorm": 0.2262,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.26,
                        "scaleY": 0.26,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 226.20000000000002,
                        "scaledHeight": 227.76000000000002
                    }
                },
                {
                    "centerX": 0.8825996580425942,
                    "centerY": 0.7879629516601563,
                    "widthNorm": 0.2262,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.26,
                        "scaleY": 0.26,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 226.20000000000002,
                        "scaledHeight": 227.76000000000002
                    }
                }
            ],
            felgi: [
                {
                    "centerX": 0.11395951483892926,
                    "centerY": 0.8020152804395905,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.36900367025701303,
                    "centerY": 0.8014261941144432,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.6240036545709788,
                    "centerY": 0.8014261941144432,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.8826033500281214,
                    "centerY": 0.7914261941144431,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                }
            ],
            marka: {
                "centerX": 0.05877773980712894,
                "centerY": 0.3762962849934896,
                "widthNorm": 0.1,
                "angle": 0,
                "exactDimensions": {
                    "scaleX": 0.032552083333333336,
                    "scaleY": 0.032552083333333336,
                    "width": 3072,
                    "height": 3072,
                    "scaledWidth": 100,
                    "scaledHeight": 100
                }
            },
            tireSizes: {
                "0": 228,
                "1": 228,
                "2": 228,
                "3": 228
            },
            rimSizes: {
                "0": 150,
                "1": 150,
                "2": 150,
                "3": 150
            },
            customSizes: {}
        },
        przyklad0: {
            opony: [
                { "centerX": 0.3310000103149408, "centerY": 0.4816666666666667, "widthNorm": 0.2979452054794521, "angle": 0 },
                { "centerX": 0.5839999948730472, "centerY": 0.485, "widthNorm": 0.17728813559322032, "angle": 0 }
            ],
            felgi: [
                { "centerX": 0.33300001019287045, "centerY": 0.485, "widthNorm": 0.2, "angle": 0 }
            ],
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 },
            tireSizes: { "0": 300, "1": 200 },
            rimSizes: { "0": 200 },
            customSizes: {}
        },
        przyklad1: {
            opony: [
                { "centerX": 0.2809299966430666, "centerY": 0.5382, "widthNorm": 0.2958, "angle": 0 },
                { "centerX": 0.5147200000000001, "centerY": 0.537875, "widthNorm": 0.12739999999999999, "angle": 0 },
                { "centerX": 0.66572, "centerY": 0.537875, "widthNorm": 0.12739999999999999, "angle": 0 },
                { "centerX": 0.81572, "centerY": 0.537875, "widthNorm": 0.12739999999999999, "angle": 0 }
            ],
            felgi: [
                { "centerX": 0.2820000133056632, "centerY": 0.5433333333333333, "widthNorm": 0.2, "angle": 0 }
            ],
            marka: { "centerX": 0.09977773730468771, "centerY": 0.14962961832682292, "widthNorm": 0.1, "angle": 0 },
            tireSizes: { "0": 300, "1": 150, "2": 150, "3": 150 },
            rimSizes: { "0": 200 },
            customSizes: {}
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
            marka: { "centerX": 0.5, "centerY": 0.1, "widthNorm": 0.15, "angle": 0 },
            tireSizes: { "0": 300, "1": 300, "2": 300, "3": 300 },
            rimSizes: { "0": 200, "1": 200, "2": 200, "3": 200 },
            customSizes: {}
        },
        fiveWheelsPlusOne: {
            opony: [
                {
                    "centerX": 0.21888997131347826,
                    "centerY": 0.7579166666666667,
                    "widthNorm": 0.2175,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 217.5,
                        "scaledHeight": 219
                    }
                },
                {
                    "centerX": 0.21977999682617205,
                    "centerY": 0.3175,
                    "widthNorm": 0.2175,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 217.5,
                        "scaledHeight": 219
                    }
                },
                {
                    "centerX": 0.4901099713134783,
                    "centerY": 0.7520833333333333,
                    "widthNorm": 0.2175,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 217.5,
                        "scaledHeight": 219
                    }
                },
                {
                    "centerX": 0.49099999682617207,
                    "centerY": 0.31166666666666665,
                    "widthNorm": 0.2175,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 217.5,
                        "scaledHeight": 219
                    }
                },
                {
                    "centerX": 0.771999996826172,
                    "centerY": 0.31,
                    "widthNorm": 0.2175,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 870,
                        "height": 876,
                        "scaledWidth": 217.5,
                        "scaledHeight": 219
                    }
                },
                {
                    "centerX": 0.7710660836895453,
                    "centerY": 0.7508333333333334,
                    "widthNorm": 0.12942033898305083,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.24745762711864408,
                        "scaleY": 0.24745762711864408,
                        "width": 523,
                        "height": 885,
                        "scaledWidth": 129.42033898305084,
                        "scaledHeight": 219
                    }
                }
            ],
            felgi: [
                {
                    "centerX": 0.2203299713134783,
                    "centerY": 0.757,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.22121999682617213,
                    "centerY": 0.3165833333333333,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.4915499713134783,
                    "centerY": 0.7511666666666666,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.49243999682617207,
                    "centerY": 0.31074999999999997,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                },
                {
                    "centerX": 0.773439996826172,
                    "centerY": 0.31074999999999997,
                    "widthNorm": 0.15,
                    "angle": 0,
                    "exactDimensions": {
                        "scaleX": 0.25,
                        "scaleY": 0.25,
                        "width": 600,
                        "height": 600,
                        "scaledWidth": 150,
                        "scaledHeight": 150
                    }
                }
            ],
            marka: { "centerX": 0.1, "centerY": 0.1, "widthNorm": 0.1, "angle": 0 },
            tireSizes: {
                "0": 219,
                "1": 219,
                "2": 219,
                "3": 219,
                "4": 219,
                "5": 219
            },
            rimSizes: {
                "0": 150,
                "1": 150,
                "2": 150,
                "3": 150,
                "4": 150
            },
            customSizes: {}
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
    customImgs: new Array(50).fill(null),
    currentTemplate: null,
    copiedOpona: null,
    copiedFelga: null,
    copiedMarka: null,
    copiedCustom: null,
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
    customSizes: new Array(50).fill(200),
    showSpacingGuides: true
};

function initializeState() {
    state.canvas = new fabric.Canvas('zestaw');
    state.canvas.setBackgroundColor('#ffffff');
    state.currentTemplate = config.defaultTemplate;
}
