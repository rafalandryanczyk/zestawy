const Templates = {
    getTemplateForImage(img) {
        const centerX = (img.left + img.getScaledWidth() / 2 - config.exportMargin.left) / config.exportSize.width;
        const centerY = (img.top + img.getScaledHeight() / 2 - config.exportMargin.top) / config.exportSize.height;
        const widthNorm = img.getScaledWidth() / config.exportSize.width;
        const angle = img.angle || 0;
        return { centerX, centerY, widthNorm, angle };
    },

    getOptimalLayout(oponyCount, felgiCount) {
        const maxCount = Math.max(oponyCount, felgiCount);

        if (maxCount <= 1) return 'single';
        if (maxCount <= 2) return 'double';
        if (maxCount <= 3) return 'triple';
        return 'quad';
    },

    generateDynamicLayout(count, elementType) {
        if (count <= 0) return [];
        if (count === 1) return config.templateLayouts.single[elementType];
        if (count === 2) return config.templateLayouts.double[elementType];
        if (count === 3) return config.templateLayouts.triple[elementType];
        if (count === 4) return config.templateLayouts.quad[elementType];

        const positions = [];
        const cols = Math.ceil(Math.sqrt(count));
        const rows = Math.ceil(count / cols);
        const baseSize = elementType === 'opony' ? 0.25 : 0.18;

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
        return { oponyCount, felgiCount };
    },

    applyAutomaticLayout() {
        const { oponyCount, felgiCount } = this.getActiveElementsCount();
        const layout = this.getOptimalLayout(oponyCount, felgiCount);
        const preserveSizeCheckbox = document.getElementById('preserveSize');
        const preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;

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
            marka: config.templateLayouts.single.marka
        };

        state.currentTemplate = newTemplate;

        for (let i = 0; i < oponyCount; i++) {
            if (state.oponyImgs[i]) {
                this.applyTemplateToImage(state.oponyImgs[i], newTemplate.opony[i], preserveSize);
            }
        }

        for (let i = 0; i < felgiCount; i++) {
            if (state.felgiImgs[i]) {
                this.applyTemplateToImage(state.felgiImgs[i], newTemplate.felgi[i], preserveSize);
            }
        }

        if (state.markaImg) {
            this.applyTemplateToImage(state.markaImg, newTemplate.marka, preserveSize);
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
            tireSizes: [...state.tireSizes],
            rimSizes: [...state.rimSizes]
        };

        state.oponyImgs.forEach((img, index) => {
            if (img) {
                tpl.opony[index] = this.getTemplateForImage(img);
            }
        });

        state.felgiImgs.forEach((img, index) => {
            if (img) {
                tpl.felgi[index] = this.getTemplateForImage(img);
            }
        });

        if (state.markaImg) tpl.marka = this.getTemplateForImage(state.markaImg);
        return tpl;
    },

    applyTemplateToImage(img, data, preserveSize = true) {
        if (!img || !data) return;

        if (preserveSize) {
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
    },

    applyTemplateIfAvailable(kind, index = null, preserveSize = null) {
        if (!state.currentTemplate) return;

        if (preserveSize === null) {
            const preserveSizeCheckbox = document.getElementById('preserveSize');
            preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;
        }

        if (kind === 'opona' && index !== null && state.currentTemplate.opony && state.currentTemplate.opony[index]) {
            this.applyTemplateToImage(state.oponyImgs[index], state.currentTemplate.opony[index], preserveSize);
        }
        if (kind === 'felga' && index !== null && state.currentTemplate.felgi && state.currentTemplate.felgi[index]) {
            this.applyTemplateToImage(state.felgiImgs[index], state.currentTemplate.felgi[index], preserveSize);
        }
        if (kind === 'marka' && state.currentTemplate.marka) {
            this.applyTemplateToImage(state.markaImg, state.currentTemplate.marka, preserveSize);
        }
        state.canvas.requestRenderAll();
    },

    applySelectedTemplate() {
        const templateSelect = document.getElementById('templateSelect');
        const selectedLayout = templateSelect.value;
        const preserveSizeCheckbox = document.getElementById('preserveSize');
        const preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;

        if (selectedLayout === 'auto') {
            this.applyAutomaticLayout();
        } else if (config.templateLayouts[selectedLayout]) {
            const { oponyCount, felgiCount } = this.getActiveElementsCount();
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
                marka: layout.marka
            };

            state.currentTemplate = newTemplate;

            for (let i = 0; i < oponyCount; i++) {
                if (state.oponyImgs[i] && newTemplate.opony[i]) {
                    this.applyTemplateToImage(state.oponyImgs[i], newTemplate.opony[i], preserveSize);
                }
            }

            for (let i = 0; i < felgiCount; i++) {
                if (state.felgiImgs[i] && newTemplate.felgi[i]) {
                    this.applyTemplateToImage(state.felgiImgs[i], newTemplate.felgi[i], preserveSize);
                }
            }

            if (state.markaImg) {
                this.applyTemplateToImage(state.markaImg, newTemplate.marka, preserveSize);
            }

            state.canvas.renderAll();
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

    loadTemplate(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
            try {
                const parsed = JSON.parse(ev.target.result);
                state.currentTemplate = parsed;

                if (parsed.tireSizes) {
                    state.tireSizes = [...parsed.tireSizes];
                    parsed.tireSizes.forEach((pixelSize, index) => {
                        const input = document.querySelector(`.tire-item[data-index="${index}"] .tire-size`);
                        if (input) input.value = pixelSize;
                    });
                }

                if (parsed.rimSizes) {
                    state.rimSizes = [...parsed.rimSizes];
                    parsed.rimSizes.forEach((pixelSize, index) => {
                        const input = document.querySelector(`.rim-item[data-index="${index}"] .rim-size`);
                        if (input) input.value = pixelSize;
                    });
                }

                const preserveSizeCheckbox = document.getElementById('preserveSize');
                const preserveSize = preserveSizeCheckbox ? preserveSizeCheckbox.checked : true;

                for (let i = 0; i < state.oponyImgs.length; i++) {
                    Templates.applyTemplateIfAvailable('opona', i, preserveSize);
                }
                for (let i = 0; i < state.felgiImgs.length; i++) {
                    Templates.applyTemplateIfAvailable('felga', i, preserveSize);
                }
                Templates.applyTemplateIfAvailable('marka', null, preserveSize);


                const showExportBounds = document.getElementById('showExportBounds');
                if (showExportBounds && showExportBounds.checked) {
                    GridAlignment.createExportBoundary();
                }

                state.canvas.renderAll();
            } catch (err) { }
        };
        reader.readAsText(file);
    }
};
