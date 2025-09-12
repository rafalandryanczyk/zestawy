const ElementManager = {
    updateTireItemVisibility() {
        for (let i = 0; i < state.oponyImgs.length; i++) {
            const tireItem = document.querySelector(`.tire-item[data-index="${i}"]`);
            if (tireItem) {
                if (state.oponyImgs[i]) {
                    tireItem.style.display = 'block';
                } else {
                    tireItem.style.display = 'none';
                }
            }
        }
    },

    updateRimItemVisibility() {
        for (let i = 0; i < state.felgiImgs.length; i++) {
            const rimItem = document.querySelector(`.rim-item[data-index="${i}"]`);
            if (rimItem) {
                if (state.felgiImgs[i]) {
                    rimItem.style.display = 'block';
                } else {
                    rimItem.style.display = 'none';
                }
            }
        }
    },

    updateBrandVisibility() {
        const markaManager = document.getElementById('markaManager');
        if (markaManager) {
            if (state.markaImg) {
                markaManager.style.display = 'block';
            } else {
                markaManager.style.display = 'none';
            }
        }
    },

    updateCustomImageVisibility() {
        for (let i = 0; i < state.customImgs.length; i++) {
            const customItem = document.querySelector(`.custom-item[data-index="${i}"]`);
            if (customItem) {
                if (state.customImgs[i]) {
                    customItem.style.display = 'block';
                } else {
                    customItem.style.display = 'none';
                }
            }
        }
    },

    createTireItem(index) {
        const tireItem = document.createElement('div');
        tireItem.className = 'tire-item';
        tireItem.setAttribute('data-index', index);
        tireItem.style.display = 'none';

        tireItem.innerHTML = `
            <div class="d-flex align-items-center mb-2">
                <span class="tire-label fw-semibold me-3">Opona ${index + 1}</span>
                <input type="number" class="form-control form-control-sm me-2 tire-size"
                    placeholder="300" min="50" max="1000" step="1" value="300"
                    style="max-width: 120px;">
                <button class="btn btn-outline-danger btn-sm tire-remove">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        return tireItem;
    },

    createRimItem(index) {
        const rimItem = document.createElement('div');
        rimItem.className = 'rim-item';
        rimItem.setAttribute('data-index', index);
        rimItem.style.display = 'none';

        rimItem.innerHTML = `
            <div class="d-flex align-items-center mb-2">
                <span class="rim-label fw-semibold me-3">Felga ${index + 1}</span>
                <input type="number" class="form-control form-control-sm me-2 rim-size"
                    placeholder="200" min="50" max="1000" step="1" value="200"
                    style="max-width: 120px;">
                <button class="btn btn-outline-danger btn-sm rim-remove">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        return rimItem;
    },

    createCustomItem(index) {
        const customItem = document.createElement('div');
        customItem.className = 'custom-item';
        customItem.setAttribute('data-index', index);
        customItem.style.display = 'none';

        customItem.innerHTML = `
            <div class="d-flex align-items-center mb-2">
                <span class="custom-label fw-semibold me-3">Obrazek ${index + 1}</span>
                <input type="number" class="form-control form-control-sm me-2 custom-size"
                    placeholder="200" min="50" max="1000" step="1" value="200"
                    style="max-width: 120px;">
                <button class="btn btn-outline-danger btn-sm custom-remove">
                    <i class="bi bi-trash"></i>
                </button>
            </div>
        `;

        return customItem;
    },

    ensureTireItemsExist() {
        const oponyManager = document.getElementById('oponyManager');
        if (!oponyManager) return;

        for (let i = 0; i < state.oponyImgs.length; i++) {
            let tireItem = document.querySelector(`.tire-item[data-index="${i}"]`);
            if (!tireItem) {
                tireItem = this.createTireItem(i);
                oponyManager.appendChild(tireItem);
                this.setupTireItemEvents(tireItem, i);
            }
        }
    },

    ensureRimItemsExist() {
        const felgiManager = document.getElementById('felgiManager');
        if (!felgiManager) return;

        for (let i = 0; i < state.felgiImgs.length; i++) {
            let rimItem = document.querySelector(`.rim-item[data-index="${i}"]`);
            if (!rimItem) {
                rimItem = this.createRimItem(i);
                felgiManager.appendChild(rimItem);
                this.setupRimItemEvents(rimItem, i);
            }
        }
    },

    ensureCustomItemsExist() {
        const customImagesManager = document.getElementById('customImagesManager');
        if (!customImagesManager) return;

        for (let i = 0; i < state.customImgs.length; i++) {
            let customItem = document.querySelector(`.custom-item[data-index="${i}"]`);
            if (!customItem) {
                customItem = this.createCustomItem(i);
                customImagesManager.appendChild(customItem);
                this.setupCustomItemEvents(customItem, i);
            }
        }
    },

    setupTireItemEvents(tireItem, index) {
        const sizeInput = tireItem.querySelector('.tire-size');
        const removeButton = tireItem.querySelector('.tire-remove');

        if (sizeInput) {
            sizeInput.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 300;
                state.tireSizes[index] = pixelSize;
                this.updateElementSize('opona', index, pixelSize);
            });

            sizeInput.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            sizeInput.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        }

        if (removeButton) {
            removeButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeElement('opona', index);
            });
        }
    },

    setupRimItemEvents(rimItem, index) {
        const sizeInput = rimItem.querySelector('.rim-size');
        const removeButton = rimItem.querySelector('.rim-remove');

        if (sizeInput) {
            sizeInput.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 200;
                state.rimSizes[index] = pixelSize;
                this.updateElementSize('felga', index, pixelSize);
            });

            sizeInput.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            sizeInput.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        }

        if (removeButton) {
            removeButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeElement('felga', index);
            });
        }
    },

    setupCustomItemEvents(customItem, index) {
        const sizeInput = customItem.querySelector('.custom-size');
        const removeButton = customItem.querySelector('.custom-remove');

        if (sizeInput) {
            sizeInput.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 200;
                state.customSizes[index] = pixelSize;
                this.updateElementSize('custom', index, pixelSize);
            });

            sizeInput.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            sizeInput.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        }

        if (removeButton) {
            removeButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeElement('custom', index);
            });
        }
    },

    getCurrentElementSize(element) {
        if (!element) return 0;
        const scaledWidth = element.width * element.scaleX;
        const scaledHeight = element.height * element.scaleY;
        return Math.max(scaledWidth, scaledHeight);
    },

    updateElementSize(elementType, index, pixelSize) {
        let element;
        if (elementType === 'marka') {
            element = state.markaImg;
        } else if (elementType === 'opona') {
            element = state.oponyImgs[index];
        } else if (elementType === 'felga') {
            element = state.felgiImgs[index];
        } else if (elementType === 'custom') {
            element = state.customImgs[index];
        }

        if (element && pixelSize > 0) {
            const scale = pixelSize / Math.max(element.width, element.height);
            element.set({
                scaleX: scale,
                scaleY: scale
            });
            element.setCoords();
            state.canvas.renderAll();
        }
    },

    updateInputValue(elementType, index) {
        let element, inputSelector;

        if (elementType === 'marka') {
            element = state.markaImg;
            inputSelector = '#brandSize';
        } else if (elementType === 'opona') {
            element = state.oponyImgs[index];
            inputSelector = `.tire-item[data-index="${index}"] .tire-size`;
        } else if (elementType === 'felga') {
            element = state.felgiImgs[index];
            inputSelector = `.rim-item[data-index="${index}"] .rim-size`;
        } else if (elementType === 'custom') {
            element = state.customImgs[index];
            inputSelector = `.custom-item[data-index="${index}"] .custom-size`;
        }

        if (element) {
            const currentSize = Math.round(this.getCurrentElementSize(element));
            const input = document.querySelector(inputSelector);
            if (input) {
                input.value = currentSize;
            }

            if (elementType === 'opona') {
                state.tireSizes[index] = currentSize;
            } else if (elementType === 'felga') {
                state.rimSizes[index] = currentSize;
            } else if (elementType === 'custom') {
                state.customSizes[index] = currentSize;
            } else if (elementType === 'marka') {
                state.brandSize = currentSize;
            }
        }
    },

    removeElement(elementType, index) {
        let element;
        if (elementType === 'opona') {
            element = state.oponyImgs[index];
        } else if (elementType === 'felga') {
            element = state.felgiImgs[index];
        } else if (elementType === 'custom') {
            element = state.customImgs[index];
        }

        if (element) {
            state.canvas.remove(element);

            if (element._originalElement && element._originalElement.src && element._originalElement.src.startsWith('blob:')) {
                URL.revokeObjectURL(element._originalElement.src);
            }
            element.dispose && element.dispose();

            if (elementType === 'opona') {
                state.oponyImgs[index] = null;
                state.tireSizes[index] = 300;
            } else if (elementType === 'felga') {
                state.felgiImgs[index] = null;
                state.rimSizes[index] = 200;
            } else if (elementType === 'custom') {
                state.customImgs[index] = null;
                state.customSizes[index] = 200;
            }

            this.updateTireItemVisibility();
            this.updateRimItemVisibility();
            this.updateCustomImageVisibility();
            state.canvas.renderAll();
        }
    },

    setupEventHandlers() {
        this.ensureTireItemsExist();
        this.ensureRimItemsExist();
        this.ensureCustomItemsExist();

        const brandSizeInput = document.getElementById('brandSize');
        if (brandSizeInput) {
            brandSizeInput.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 100;
                state.brandSize = pixelSize;
                this.updateElementSize('marka', null, pixelSize);
                GridAlignment.constrainBrandToCanvas();
            });

            brandSizeInput.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            brandSizeInput.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        }

    },

    onElementAdded(elementType, index) {
        this.ensureTireItemsExist();
        this.ensureRimItemsExist();
        this.ensureCustomItemsExist();
        this.updateTireItemVisibility();
        this.updateRimItemVisibility();
        this.updateCustomImageVisibility();
        this.updateBrandVisibility();

        setTimeout(() => {
            this.updateInputValue(elementType, index);
        }, 100);
    },

    onElementMoved(element) {
    },

    onElementScaled(element) {
        if (!element.data) return;

        const elementType = element.data.type;
        const index = element.data.index;

        if ((elementType === 'opona' || elementType === 'felga' || elementType === 'custom') && index !== undefined) {
            setTimeout(() => {
                this.updateInputValue(elementType, index);
            }, 10);
        } else if (elementType === 'marka') {
            setTimeout(() => {
                this.updateInputValue(elementType, null);
            }, 10);
        }
    }
};
