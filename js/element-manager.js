const ElementManager = {
    updateTireItemVisibility() {
        for (let i = 0; i < 4; i++) {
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
        for (let i = 0; i < 4; i++) {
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


    getCurrentElementSize(element) {
        if (!element) return 0;
        const scaledWidth = element.width * element.scaleX;
        const scaledHeight = element.height * element.scaleY;
        return Math.max(scaledWidth, scaledHeight);
    },

    updateElementSize(elementType, index, pixelSize) {
        const element = elementType === 'opona' ? state.oponyImgs[index] : state.felgiImgs[index];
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
        const element = elementType === 'opona' ? state.oponyImgs[index] : state.felgiImgs[index];
        if (element) {
            const currentSize = Math.round(this.getCurrentElementSize(element));
            const inputSelector = elementType === 'opona' ?
                `.tire-item[data-index="${index}"] .tire-size` :
                `.rim-item[data-index="${index}"] .rim-size`;
            const input = document.querySelector(inputSelector);
            if (input) {
                input.value = currentSize;
            }

            if (elementType === 'opona') {
                state.tireSizes[index] = currentSize;
            } else {
                state.rimSizes[index] = currentSize;
            }
        }
    },

    removeElement(elementType, index) {
        const element = elementType === 'opona' ? state.oponyImgs[index] : state.felgiImgs[index];
        if (element) {
            state.canvas.remove(element);

            if (element._originalElement && element._originalElement.src && element._originalElement.src.startsWith('blob:')) {
                URL.revokeObjectURL(element._originalElement.src);
            }
            element.dispose && element.dispose();

            if (elementType === 'opona') {
                state.oponyImgs[index] = null;
                state.tireSizes[index] = 200;
            } else {
                state.felgiImgs[index] = null;
                state.rimSizes[index] = 150;
            }

            this.updateTireItemVisibility();
            this.updateRimItemVisibility();
            state.canvas.renderAll();
        }
    },

    setupEventHandlers() {
        document.querySelectorAll('.tire-size').forEach((input, index) => {
            input.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 200;
                state.tireSizes[index] = pixelSize;
                this.updateElementSize('opona', index, pixelSize);
            });

            input.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            input.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        });

        document.querySelectorAll('.rim-size').forEach((input, index) => {
            input.addEventListener('input', (e) => {
                const pixelSize = parseInt(e.target.value) || 150;
                state.rimSizes[index] = pixelSize;
                this.updateElementSize('felga', index, pixelSize);
            });

            input.addEventListener('keydown', (e) => {
                e.stopPropagation();
            });

            input.addEventListener('keyup', (e) => {
                e.stopPropagation();
            });
        });

        document.querySelectorAll('.tire-remove').forEach((button, index) => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeElement('opona', index);
            });
        });

        document.querySelectorAll('.rim-remove').forEach((button, index) => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.removeElement('felga', index);
            });
        });

    },

    onElementAdded(elementType, index) {
        this.updateTireItemVisibility();
        this.updateRimItemVisibility();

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

        if ((elementType === 'opona' || elementType === 'felga') && index !== undefined) {
            setTimeout(() => {
                this.updateInputValue(elementType, index);
            }, 10);
        }
    }
};
