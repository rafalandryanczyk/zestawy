const Templates = {
    getTemplateForImage(img) {
        const centerX = (img.left + img.getScaledWidth() / 2 - config.exportMargin.left) / config.exportSize.width;
        const centerY = (img.top + img.getScaledHeight() / 2 - config.exportMargin.top) / config.exportSize.height;
        const widthNorm = img.getScaledWidth() / config.exportSize.width;
        const angle = img.angle || 0;

        return {
            centerX,
            centerY,
            widthNorm,
            angle,
            exactDimensions: {
                scaleX: img.scaleX || 1,
                scaleY: img.scaleY || 1,
                width: img.width,
                height: img.height,
                scaledWidth: img.getScaledWidth(),
                scaledHeight: img.getScaledHeight()
            }
        };
    },

    getOptimalLayout(oponyCount, felgiCount) {
        const maxCount = Math.max(oponyCount, felgiCount);

        if (maxCount <= 1) return 'single';
        if (maxCount <= 2) return 'double';
        if (maxCount <= 4) return 'triple';
        return 'quad';
    },

    generateDynamicLayout(count, elementType) {
        if (count <= 0) return [];
        if (count === 1) return config.templateLayouts.single[elementType];
        if (count === 2) return config.templateLayouts.double[elementType];
        if (count === 4) return config.templateLayouts.triple[elementType];

        const positions = [];
        const cols = Math.ceil(Math.sqrt(count));
        const rows = Math.ceil(count / cols);
        let baseSize;
        if (elementType === 'opony') {
            baseSize = 0.25;
        } else if (elementType === 'felgi') {
            baseSize = 0.18;
        } else if (elementType === 'custom') {
            baseSize = 0.2;
        } else {
            baseSize = 0.2;
        }

        for (let i = 0; i < count; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);

            const centerX = (col + 0.5) / cols;
            const centerY = (row + 0.5) / rows;

            positions.push({
                centerX: centerX,
                centerY: centerY,
                widthNorm: baseSize,
                angle: 0
            });
        }

        return positions;
    },

    getActiveElementsCount() {
        const oponyCount = state.oponyImgs.filter(img => img !== null).length;
        const felgiCount = state.felgiImgs.filter(img => img !== null).length;
        const customCount = state.customImgs.filter(img => img !== null).length;
        return { oponyCount, felgiCount, customCount };
    },

    applyAutomaticLayout() {
        const { oponyCount, felgiCount, customCount } = this.getActiveElementsCount();
        const layout = this.getOptimalLayout(oponyCount, felgiCount);
        const preserveSizeCheckbox = document.getElementById('preserveSize');
        const preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;
        const useExactDimensionsCheckbox = document.getElementById('useExactDimensions');
        const useExactDimensions = useExactDimensionsCheckbox ? useExactDimensionsCheckbox.checked : true;

        const newTemplate = {
            canvas: { width: state.canvas.width, height: state.canvas.height },
            exportArea: {
                width: config.exportSize.width,
                height: config.exportSize.height,
                left: config.exportMargin.left,
                top: config.exportMargin.top
            },
            opony: this.generateDynamicLayout(oponyCount, 'opony'),
            felgi: this.generateDynamicLayout(felgiCount, 'felgi'),
            custom: this.generateDynamicLayout(customCount, 'custom'),
            marka: config.templateLayouts.single.marka
        };

        state.currentTemplate = newTemplate;

        const validOpony = [];
        const validFelgi = [];
        const validCustom = [];

        state.canvas.getObjects().forEach(obj => {
            if (obj.data && !obj.isAlignmentLine && !obj.excludeFromExport && !obj.isLabel) {
                if (obj.data.type === 'opona') {
                    validOpony.push(obj);
                } else if (obj.data.type === 'felga') {
                    validFelgi.push(obj);
                } else if (obj.data.type === 'custom') {
                    validCustom.push(obj);
                }
            }
        });

        validOpony.sort((a, b) => a.left - b.left);
        validOpony.forEach((img, sortedIndex) => {
            if (newTemplate.opony[sortedIndex]) {
                this.applyTemplateToImage(img, newTemplate.opony[sortedIndex], preserveSize, useExactDimensions);
            }
        });

        validFelgi.sort((a, b) => a.left - b.left);
        validFelgi.forEach((img, sortedIndex) => {
            if (newTemplate.felgi[sortedIndex]) {
                this.applyTemplateToImage(img, newTemplate.felgi[sortedIndex], preserveSize, useExactDimensions);
            }
        });

        validCustom.sort((a, b) => a.left - b.left);
        validCustom.forEach((img, sortedIndex) => {
            if (newTemplate.custom[sortedIndex]) {
                this.applyTemplateToImage(img, newTemplate.custom[sortedIndex], preserveSize, useExactDimensions);
            }
        });

        if (state.markaImg) {
            this.applyTemplateToImage(state.markaImg, newTemplate.marka, preserveSize, useExactDimensions);
        }

        state.canvas.renderAll();
    },

    buildTemplate() {
        const tpl = {
            canvas: { width: state.canvas.width, height: state.canvas.height },
            exportArea: {
                width: config.exportSize.width,
                height: config.exportSize.height,
                left: config.exportMargin.left,
                top: config.exportMargin.top
            },
            opony: [],
            felgi: [],
            custom: [],
            tireSizes: {},
            rimSizes: {},
            customSizes: {}
        };

        const validOpony = [];
        state.oponyImgs.forEach((img, index) => {
            if (img) {
                validOpony.push({
                    img: img,
                    originalIndex: index,
                    left: img.left
                });
            }
        });
        validOpony.sort((a, b) => a.left - b.left);
        validOpony.forEach((item, sortedIndex) => {
            tpl.opony[sortedIndex] = this.getTemplateForImage(item.img);
            tpl.tireSizes[sortedIndex] = state.tireSizes[item.originalIndex];
        });

        const validFelgi = [];
        state.felgiImgs.forEach((img, index) => {
            if (img) {
                validFelgi.push({
                    img: img,
                    originalIndex: index,
                    left: img.left
                });
            }
        });
        validFelgi.sort((a, b) => a.left - b.left);
        validFelgi.forEach((item, sortedIndex) => {
            tpl.felgi[sortedIndex] = this.getTemplateForImage(item.img);
            tpl.rimSizes[sortedIndex] = state.rimSizes[item.originalIndex];
        });

        const validCustom = [];
        state.customImgs.forEach((img, index) => {
            if (img) {
                validCustom.push({
                    img: img,
                    originalIndex: index,
                    left: img.left
                });
            }
        });
        validCustom.sort((a, b) => a.left - b.left);
        validCustom.forEach((item, sortedIndex) => {
            tpl.custom[sortedIndex] = this.getTemplateForImage(item.img);
            tpl.customSizes[sortedIndex] = state.customSizes[item.originalIndex];
        });

        if (state.markaImg) tpl.marka = this.getTemplateForImage(state.markaImg);
        return tpl;
    },

    applyTemplateToImage(img, data, preserveSize = true, useExactDimensions = true) {
        if (!img || !data) return;

        if (useExactDimensions && data.exactDimensions) {
            img.set({
                scaleX: data.exactDimensions.scaleX,
                scaleY: data.exactDimensions.scaleY,
                left: config.exportMargin.left + data.centerX * config.exportSize.width - data.exactDimensions.scaledWidth / 2,
                top: config.exportMargin.top + data.centerY * config.exportSize.height - data.exactDimensions.scaledHeight / 2,
                angle: data.angle || 0
            });
        } else if (preserveSize) {
            let currentWidth = img.getScaledWidth();
            let currentHeight = img.getScaledHeight();

            if (img.data && img.data.type === 'marka') {
                const scale = state.brandSize / Math.max(img.width, img.height);
                img.set({
                    scaleX: scale,
                    scaleY: scale
                });
                currentWidth = img.getScaledWidth();
                currentHeight = img.getScaledHeight();
            }

            img.set({
                left: config.exportMargin.left + data.centerX * config.exportSize.width - currentWidth / 2,
                top: config.exportMargin.top + data.centerY * config.exportSize.height - currentHeight / 2,
                angle: data.angle || 0
            });
        } else {
            const scale = (data.widthNorm * config.exportSize.width) / img.width;
            const targetW = img.width * scale;
            const targetH = img.height * scale;
            img.set({
                scaleX: scale,
                scaleY: scale,
                left: config.exportMargin.left + data.centerX * config.exportSize.width - targetW / 2,
                top: config.exportMargin.top + data.centerY * config.exportSize.height - targetH / 2,
                angle: data.angle || 0
            });
        }
        img.setCoords();

        if (img.data && img.data.type === 'marka') {
            GridAlignment.constrainBrandToCanvas();
        }
    },

    applyTemplateIfAvailable(kind, index = null, preserveSize = null, useExactDimensions = null) {
        if (!state.currentTemplate) return;

        if (preserveSize === null) {
            const preserveSizeCheckbox = document.getElementById('preserveSize');
            preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;
        }

        if (useExactDimensions === null) {
            const useExactDimensionsCheckbox = document.getElementById('useExactDimensions');
            useExactDimensions = useExactDimensionsCheckbox ? useExactDimensionsCheckbox.checked : true;
        }

        if (kind === 'opona' && index !== null && state.currentTemplate.opony && state.currentTemplate.opony[index]) {
            this.applyTemplateToImage(state.oponyImgs[index], state.currentTemplate.opony[index], preserveSize, useExactDimensions);
        }
        if (kind === 'felga' && index !== null && state.currentTemplate.felgi && state.currentTemplate.felgi[index]) {
            this.applyTemplateToImage(state.felgiImgs[index], state.currentTemplate.felgi[index], preserveSize, useExactDimensions);
        }
        if (kind === 'custom' && index !== null && state.currentTemplate.custom && state.currentTemplate.custom[index]) {
            this.applyTemplateToImage(state.customImgs[index], state.currentTemplate.custom[index], preserveSize, useExactDimensions);
        }
        if (kind === 'marka' && state.currentTemplate.marka) {
            this.applyTemplateToImage(state.markaImg, state.currentTemplate.marka, preserveSize, useExactDimensions);
        }
        state.canvas.requestRenderAll();
    },

    applySelectedTemplate() {
        const templateSelect = document.getElementById('templateSelect');
        const selectedLayout = templateSelect.value;
        const preserveSizeCheckbox = document.getElementById('preserveSize');
        const preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;
        const useExactDimensionsCheckbox = document.getElementById('useExactDimensions');
        const useExactDimensions = useExactDimensionsCheckbox ? useExactDimensionsCheckbox.checked : true;

        if (selectedLayout === 'auto') {
            this.applyAutomaticLayout();
        } else if (config.templateLayouts[selectedLayout]) {
            const { oponyCount, felgiCount, customCount } = this.getActiveElementsCount();
            const layout = config.templateLayouts[selectedLayout];

            const newTemplate = {
                canvas: { width: state.canvas.width, height: state.canvas.height },
                exportArea: {
                    width: config.exportSize.width,
                    height: config.exportSize.height,
                    left: config.exportMargin.left,
                    top: config.exportMargin.top
                },
                opony: layout.opony.slice(0, oponyCount),
                felgi: layout.felgi.slice(0, felgiCount),
                custom: [],
                marka: layout.marka,
                tireSizes: layout.tireSizes || {},
                rimSizes: layout.rimSizes || {},
                customSizes: layout.customSizes || {}
            };

            state.currentTemplate = newTemplate;

            if (selectedLayout === 'przyklad0') {
                const przyklad0Template = {
                    "canvas": {
                        "width": 1000,
                        "height": 600
                    },
                    "exportArea": {
                        "width": 1000,
                        "height": 600,
                        "left": 0,
                        "top": 0
                    },
                    "opony": [
                        {
                            "centerX": 0.33299999798584007,
                            "centerY": 0.5783333333333334,
                            "widthNorm": 0.2979452054794521,
                            "angle": 0
                        },
                        {
                            "centerX": 0.6600000024414062,
                            "centerY": 0.5766666666666667,
                            "widthNorm": 0.2979452054794521,
                            "angle": 0
                        }
                    ],
                    "felgi": [
                        {
                            "centerX": 0.33299999798584007,
                            "centerY": 0.5783333333333334,
                            "widthNorm": 0.2,
                            "angle": 0
                        },
                        {
                            "centerX": 0.6600000024414062,
                            "centerY": 0.5766666666666667,
                            "widthNorm": 0.2,
                            "angle": 0
                        }
                    ],
                    "custom": [],
                    "tireSizes": {
                        "0": 300,
                        "1": 300
                    },
                    "rimSizes": {
                        "0": 200,
                        "1": 200
                    },
                    "customSizes": {},
                    "marka": {
                        "centerX": 0.07300002606201007,
                        "centerY": 0.11333333333333333,
                        "widthNorm": 0.1,
                        "angle": 0
                    }
                };
                this.loadTemplateFromJson(przyklad0Template);
                return;
            }

            if (selectedLayout === 'przyklad1') {
                const przyklad1Template = {
                    "canvas": {
                        "width": 1000,
                        "height": 600
                    },
                    "exportArea": {
                        "width": 1000,
                        "height": 600,
                        "left": 0,
                        "top": 0
                    },
                    "opony": [
                        {
                            "centerX": 0.2809299966430666,
                            "centerY": 0.5382,
                            "widthNorm": 0.2958,
                            "angle": 0
                        },
                        {
                            "centerX": 0.5147200000000001,
                            "centerY": 0.537875,
                            "widthNorm": 0.12739999999999999,
                            "angle": 0
                        },
                        {
                            "centerX": 0.66572,
                            "centerY": 0.537875,
                            "widthNorm": 0.12739999999999999,
                            "angle": 0
                        },
                        {
                            "centerX": 0.81572,
                            "centerY": 0.537875,
                            "widthNorm": 0.12739999999999999,
                            "angle": 0
                        }
                    ],
                    "felgi": [
                        {
                            "centerX": 0.2820000133056632,
                            "centerY": 0.5433333333333333,
                            "widthNorm": 0.2,
                            "angle": 0
                        }
                    ],
                    "custom": [],
                    "tireSizes": {
                        "0": 300,
                        "1": 300,
                        "2": 300,
                        "3": 300
                    },
                    "rimSizes": {
                        "0": 200
                    },
                    "customSizes": {},
                    "marka": {
                        "centerX": 0.09977773730468771,
                        "centerY": 0.14962961832682292,
                        "widthNorm": 0.1,
                        "angle": 0
                    }
                };
                this.loadTemplateFromJson(przyklad1Template);
                return;
            }

            const validOpony = [];
            const validFelgi = [];

            state.canvas.getObjects().forEach(obj => {
                if (obj.data && !obj.isAlignmentLine && !obj.excludeFromExport && !obj.isLabel) {
                    if (obj.data.type === 'opona') {
                        validOpony.push(obj);
                    } else if (obj.data.type === 'felga') {
                        validFelgi.push(obj);
                    }
                }
            });

            validOpony.sort((a, b) => a.left - b.left);
            validOpony.forEach((img, sortedIndex) => {
                if (newTemplate.opony[sortedIndex]) {
                    this.applyTemplateToImage(img, newTemplate.opony[sortedIndex], preserveSize, useExactDimensions);
                }
            });

            validFelgi.sort((a, b) => a.left - b.left);
            validFelgi.forEach((img, sortedIndex) => {
                if (newTemplate.felgi[sortedIndex]) {
                    this.applyTemplateToImage(img, newTemplate.felgi[sortedIndex], preserveSize, useExactDimensions);
                }
            });

            if (state.markaImg) {
                this.applyTemplateToImage(state.markaImg, newTemplate.marka, preserveSize, useExactDimensions);
            }

            if (newTemplate.tireSizes && Object.keys(newTemplate.tireSizes).length > 0) {
                this.applySizesByPosition('tire', newTemplate.tireSizes, state.oponyImgs, state.tireSizes, 'tire-item');
            }
            if (newTemplate.rimSizes && Object.keys(newTemplate.rimSizes).length > 0) {
                this.applySizesByPosition('rim', newTemplate.rimSizes, state.felgiImgs, state.rimSizes, 'rim-item');
            }
            if (newTemplate.customSizes && Object.keys(newTemplate.customSizes).length > 0) {
                this.applySizesByPosition('custom', newTemplate.customSizes, state.customImgs, state.customSizes, 'custom-item');
            }

            state.canvas.renderAll();
        }
    },

    refreshCurrentTemplate() {
        const templateSelect = document.getElementById('templateSelect');
        const selectedLayout = templateSelect.value;

        if (selectedLayout && selectedLayout !== 'none') {
            this.applySelectedTemplate();
        }
    },

    saveTemplate() {
        const tpl = this.buildTemplate();
        const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'szablon-zestawu.json';
        link.click();
        URL.revokeObjectURL(link.href);
    },

    loadTemplateFromJson(templateData) {
        try {
            state.currentTemplate = templateData;
            this.applyLoadedTemplate(templateData);
        } catch (err) {
            console.error('Błąd podczas wczytywania szablonu z JSON:', err);
        }
    },

    applySizesByPosition(elementType, templateSizes, stateArray, stateSizeArray, cssClass) {
        const validElements = [];
        stateArray.forEach((img, index) => {
            if (img) {
                validElements.push({
                    img: img,
                    originalIndex: index,
                    left: img.left
                });
            }
        });

        validElements.sort((a, b) => a.left - b.left);

        if (Array.isArray(templateSizes)) {
            validElements.forEach((item, sortedIndex) => {
                if (sortedIndex < templateSizes.length) {
                    const pixelSize = templateSizes[sortedIndex];
                    stateSizeArray[item.originalIndex] = pixelSize;
                    const input = document.querySelector(`.${cssClass}[data-index="${item.originalIndex}"] .${elementType}-size`);
                    if (input) input.value = pixelSize;

                    const elementTypeMap = { 'tire': 'opona', 'rim': 'felga', 'custom': 'custom' };
                    const mappedType = elementTypeMap[elementType];
                    if (mappedType) {
                        ElementManager.updateElementSize(mappedType, item.originalIndex, pixelSize);
                    }
                }
            });
        } else {
            Object.keys(templateSizes).forEach((sortedIndex, arrayIndex) => {
                if (arrayIndex < validElements.length) {
                    const pixelSize = templateSizes[sortedIndex];
                    const element = validElements[arrayIndex];
                    stateSizeArray[element.originalIndex] = pixelSize;
                    const input = document.querySelector(`.${cssClass}[data-index="${element.originalIndex}"] .${elementType}-size`);
                    if (input) input.value = pixelSize;

                    const elementTypeMap = { 'tire': 'opona', 'rim': 'felga', 'custom': 'custom' };
                    const mappedType = elementTypeMap[elementType];
                    if (mappedType) {
                        ElementManager.updateElementSize(mappedType, element.originalIndex, pixelSize);
                    }
                }
            });
        }
    },

    applyLoadedTemplate(parsed) {
        const preserveSize = false; // Dla pełnego szablonu zawsze dostosowuj rozmiary

        for (let i = 0; i < state.oponyImgs.length; i++) {
            Templates.applyTemplateIfAvailable('opona', i, false, true);
        }
        for (let i = 0; i < state.felgiImgs.length; i++) {
            Templates.applyTemplateIfAvailable('felga', i, false, true);
        }
        for (let i = 0; i < state.customImgs.length; i++) {
            Templates.applyTemplateIfAvailable('custom', i, false, true);
        }
        Templates.applyTemplateIfAvailable('marka', null, false, true);

        if (parsed.tireSizes) {
            this.applySizesByPosition('tire', parsed.tireSizes, state.oponyImgs, state.tireSizes, 'tire-item');
        }

        if (parsed.rimSizes) {
            this.applySizesByPosition('rim', parsed.rimSizes, state.felgiImgs, state.rimSizes, 'rim-item');
        }

        if (parsed.customSizes) {
            this.applySizesByPosition('custom', parsed.customSizes, state.customImgs, state.customSizes, 'custom-item');
        }

        const showExportBounds = document.getElementById('showExportBounds');
        if (showExportBounds && showExportBounds.checked) {
            GridAlignment.createExportBoundary();
        }

        state.canvas.renderAll();
    },

    loadTemplate(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            try {
                const parsed = JSON.parse(ev.target.result);
                Templates.applyLoadedTemplate(parsed);
            } catch (err) { }
        };
        reader.readAsText(file);
    }
};
