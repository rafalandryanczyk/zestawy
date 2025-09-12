const ExportImport = {
    saveImage() {
        ImageManager.updateArraysFromCanvas();

        const hasOpony = state.canvas.getObjects().some(obj => obj.data && obj.data.type === 'opona');
        const hasFelgi = state.canvas.getObjects().some(obj => obj.data && obj.data.type === 'felga');
        const hasCustom = state.canvas.getObjects().some(obj => obj.data && obj.data.type === 'custom');

        if (!hasOpony && !hasFelgi && !hasCustom) {
            alert('Aby zapisać obraz, dodaj przynajmniej jeden element (opona, felga lub dowolny obrazek).');
            return;
        }

        const scaleInput = document.getElementById('exportScale');
        const sizeSelect = document.getElementById('exportSize');
        const exportWidthInput = document.getElementById('exportWidth');
        const exportHeightInput = document.getElementById('exportHeight');

        let targetW, targetH, exportBounds = null;

        if (sizeSelect && sizeSelect.value === 'auto') {
            exportBounds = EventHandlers.calculateElementsBounds();
            const autoMarginInput = document.getElementById('autoMargin');
            const autoSquareInput = document.getElementById('autoSquare');

            const margin = parseInt(autoMarginInput?.value || '20', 10);
            const forceSquare = autoSquareInput?.checked || false;

            targetW = Math.max(100, exportBounds.maxX - exportBounds.minX + (margin * 2));
            targetH = Math.max(100, exportBounds.maxY - exportBounds.minY + (margin * 2));

            if (forceSquare) {
                const maxDimension = Math.max(targetW, targetH);
                targetW = maxDimension;
                targetH = maxDimension;
            }
        } else if (sizeSelect && sizeSelect.value === 'custom') {
            targetW = Math.max(1, parseInt(exportWidthInput && exportWidthInput.value ? exportWidthInput.value : '1000', 10));
            targetH = Math.max(1, parseInt(exportHeightInput && exportHeightInput.value ? exportHeightInput.value : '600', 10));
        } else if (sizeSelect && sizeSelect.value === '1000x600') {
            targetW = 1000;
            targetH = 600;
        } else {
            const side = Math.max(1, parseInt(sizeSelect && sizeSelect.value ? sizeSelect.value : String(state.canvas.width), 10));
            targetW = side;
            targetH = side;
        }

        const qualityMult = Math.max(1, parseFloat(scaleInput && scaleInput.value ? scaleInput.value : '1')) || 1;
        const baseMult = Math.max(targetW / state.canvas.width, targetH / state.canvas.height);
        const combinedMult = baseMult * qualityMult;

        const objectsToExport = state.canvas.getObjects().filter(obj => !obj.excludeFromExport);
        const originalObjects = state.canvas.getObjects();
        const originalBackground = state.canvas.backgroundColor;

        state.canvas.clear();
        if (originalBackground) {
            state.canvas.setBackgroundColor(originalBackground);
        }
        objectsToExport.forEach(obj => state.canvas.add(obj));

        let exportOptions = {
            format: 'png',
            quality: 1.0,
            multiplier: combinedMult,
            enableRetinaScaling: false,
            withoutTransform: false
        };

        if (sizeSelect && sizeSelect.value === 'auto' && exportBounds) {
            const autoMarginInput = document.getElementById('autoMargin');
            const autoSquareInput = document.getElementById('autoSquare');
            const margin = parseInt(autoMarginInput?.value || '20', 10);
            const forceSquare = autoSquareInput?.checked || false;

            let cropLeft = exportBounds.minX - margin;
            let cropTop = exportBounds.minY - margin;
            let cropWidth = exportBounds.maxX - exportBounds.minX + (margin * 2);
            let cropHeight = exportBounds.maxY - exportBounds.minY + (margin * 2);

            if (forceSquare) {
                const maxDimension = Math.max(cropWidth, cropHeight);
                const widthDiff = maxDimension - cropWidth;
                const heightDiff = maxDimension - cropHeight;

                cropLeft -= widthDiff / 2;
                cropTop -= heightDiff / 2;
                cropWidth = maxDimension;
                cropHeight = maxDimension;
            }

            exportOptions.left = cropLeft;
            exportOptions.top = cropTop;
            exportOptions.width = cropWidth;
            exportOptions.height = cropHeight;
        } else {
            exportOptions.left = config.exportMargin.left;
            exportOptions.top = config.exportMargin.top;
            exportOptions.width = config.exportSize.width;
            exportOptions.height = config.exportSize.height;
        }

        const largeDataURL = state.canvas.toDataURL(exportOptions);

        state.canvas.clear();
        if (originalBackground) {
            state.canvas.setBackgroundColor(originalBackground);
        }
        originalObjects.forEach(obj => state.canvas.add(obj));

        const tmpImg = new Image();
        tmpImg.onload = function () {
            const out = document.createElement('canvas');
            out.width = targetW;
            out.height = targetH;
            const ctx = out.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            const bgInput = document.getElementById('bgColor');
            const bg = (bgInput && bgInput.value) ? bgInput.value : '#ffffff';
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, targetW, targetH);

            const scaleMode = document.getElementById('scaleMode');
            const mode = scaleMode ? scaleMode.value : 'fit';

            if (mode === 'fit') {
                const scale = Math.min(out.width / tmpImg.width, out.height / tmpImg.height);
                const drawW = tmpImg.width * scale;
                const drawH = tmpImg.height * scale;
                const dx = (out.width - drawW) / 2;
                const dy = (out.height - drawH) / 2;
                ctx.drawImage(tmpImg, dx, dy, drawW, drawH);
            } else if (mode === 'stretch') {
                ctx.drawImage(tmpImg, 0, 0, targetW, targetH);
            } else if (mode === 'crop') {
                const scale = Math.max(out.width / tmpImg.width, out.height / tmpImg.height);
                const drawW = tmpImg.width * scale;
                const drawH = tmpImg.height * scale;
                const dx = (out.width - drawW) / 2;
                const dy = (out.height - drawH) / 2;
                ctx.drawImage(tmpImg, dx, dy, drawW, drawH);
            }

            const finalURL = out.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = finalURL;

            let filename = 'zestaw-felga-opona-' + targetW + 'x' + targetH;
            if (sizeSelect && sizeSelect.value === 'auto') {
                filename += '-auto';
            }
            link.download = filename + '.png';
            link.click();
        };
        tmpImg.src = largeDataURL;
    },

    setupFileInputHandlers() {
        document.getElementById('oponyInput').addEventListener('change', function (e) {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            const availableSlots = [];
            for (let i = 0; i < state.oponyImgs.length; i++) {
                if (state.oponyImgs[i] === null) {
                    availableSlots.push(i);
                }
            }

            if (files.length > availableSlots.length) {
                alert(`Można dodać maksymalnie ${availableSlots.length} kolejnych opon. Wybrano: ${files.length}. Dostępne miejsca: ${availableSlots.length}`);
                return;
            }

            const uploadCard = e.target.closest('.upload-card');
            const statusElement = document.getElementById('oponyStatus');
            const countElement = document.getElementById('oponyCount');

            uploadCard.classList.add('has-file');
            statusElement.style.opacity = '1';
            countElement.textContent = `Wybrano: ${files.length} opon`;

            files.forEach((file, fileIndex) => {
                const slotIndex = availableSlots[fileIndex];
                ImageManager.loadImage(file, function (img) {
                    state.oponyImgs[slotIndex] = img;
                    state.oponyImgs[slotIndex].set({
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: 'opona', index: slotIndex }
                    });
                    const tireSize = 300;
                    const scale = tireSize / Math.max(img.width, img.height);
                    state.oponyImgs[slotIndex].set({
                        scaleX: scale,
                        scaleY: scale
                    });
                    state.tireSizes[slotIndex] = tireSize;
                    state.oponyImgs[slotIndex].set({
                        left: config.exportMargin.left + config.exportSize.width / 2 - state.oponyImgs[slotIndex].getScaledWidth() / 2,
                        top: config.exportMargin.top + config.exportSize.height / 2 - state.oponyImgs[slotIndex].getScaledHeight() / 2
                    });
                    state.canvas.add(state.oponyImgs[slotIndex]);
                    state.canvas.sendToBack(state.oponyImgs[slotIndex]);
                    state.canvas.setActiveObject(state.oponyImgs[slotIndex]);
                    ElementManager.onElementAdded('opona', slotIndex);

                    state.canvas.renderAll();
                });
            });

            e.target.value = '';
        });

        document.getElementById('felgiInput').addEventListener('change', function (e) {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            const availableSlots = [];
            for (let i = 0; i < state.felgiImgs.length; i++) {
                if (state.felgiImgs[i] === null) {
                    availableSlots.push(i);
                }
            }

            if (files.length > availableSlots.length) {
                alert(`Można dodać maksymalnie ${availableSlots.length} kolejnych felg. Wybrano: ${files.length}. Dostępne miejsca: ${availableSlots.length}`);
                return;
            }

            const uploadCard = e.target.closest('.upload-card');
            const statusElement = document.getElementById('felgiStatus');
            const countElement = document.getElementById('felgiCount');

            uploadCard.classList.add('has-file');
            statusElement.style.opacity = '1';
            countElement.textContent = `Wybrano: ${files.length} felg`;

            files.forEach((file, fileIndex) => {
                const slotIndex = availableSlots[fileIndex];
                ImageManager.loadImage(file, function (img) {
                    state.felgiImgs[slotIndex] = img;
                    const rimSize = 200;
                    const scale = rimSize / Math.max(img.width, img.height);
                    state.felgiImgs[slotIndex].set({
                        scaleX: scale,
                        scaleY: scale
                    });
                    state.rimSizes[slotIndex] = rimSize;
                    state.felgiImgs[slotIndex].set({
                        left: config.exportMargin.left + config.exportSize.width / 2 - state.felgiImgs[slotIndex].getScaledWidth() / 2,
                        top: config.exportMargin.top + config.exportSize.height / 2 - state.felgiImgs[slotIndex].getScaledHeight() / 2,
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: 'felga', index: slotIndex }
                    });
                    state.canvas.add(state.felgiImgs[slotIndex]);
                    state.canvas.bringToFront(state.felgiImgs[slotIndex]);
                    state.canvas.setActiveObject(state.felgiImgs[slotIndex]);
                    ElementManager.onElementAdded('felga', slotIndex);

                    state.canvas.renderAll();
                });
            });

            e.target.value = '';
        });

        document.getElementById('markaInput').addEventListener('change', function (e) {
            const file = e.target.files[0];
            if (!file) return;
            const uploadCard = e.target.closest('.upload-card');
            uploadCard.classList.add('has-file');
            ImageManager.loadImage(file, function (img) {
                if (state.markaImg) {
                    const oldImg = state.markaImg;
                    state.canvas.remove(oldImg);
                    if (oldImg._originalElement && oldImg._originalElement.src && oldImg._originalElement.src.startsWith('blob:')) {
                        URL.revokeObjectURL(oldImg._originalElement.src);
                    }
                    oldImg.dispose && oldImg.dispose();
                }
                state.markaImg = img;
                const brandSize = 100;
                const scale = brandSize / Math.max(img.width, img.height);
                state.brandSize = brandSize;
                state.markaImg.set({
                    scaleX: scale,
                    scaleY: scale,
                    left: config.exportMargin.left + config.exportSize.width / 2 - state.markaImg.getScaledWidth() / 2,
                    top: config.exportMargin.top + config.exportSize.height / 2 - state.markaImg.getScaledHeight() / 2,
                    selectable: true,
                    hasControls: true,
                    hasBorders: true,
                    data: { type: 'marka' }
                });
                state.canvas.add(state.markaImg);
                state.canvas.bringToFront(state.markaImg);
                state.canvas.setActiveObject(state.markaImg);
                ElementManager.onElementAdded('marka', null);
                GridAlignment.constrainBrandToCanvas();

                const markaManager = document.getElementById('markaManager');
                if (markaManager) {
                    markaManager.style.display = 'block';
                }

                state.canvas.renderAll();
            });
        });

        document.getElementById('customImagesInput').addEventListener('change', function (e) {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            const availableSlots = [];
            for (let i = 0; i < state.customImgs.length; i++) {
                if (state.customImgs[i] === null) {
                    availableSlots.push(i);
                }
            }

            if (files.length > availableSlots.length) {
                alert(`Można dodać maksymalnie ${availableSlots.length} kolejnych dowolnych obrazków. Wybrano: ${files.length}. Dostępne miejsca: ${availableSlots.length}`);
                return;
            }

            const uploadCard = e.target.closest('.upload-card');
            const statusElement = document.getElementById('customImagesStatus');
            const countElement = document.getElementById('customImagesCount');

            uploadCard.classList.add('has-file');
            statusElement.style.opacity = '1';
            countElement.textContent = `Wybrano: ${files.length} obrazków`;

            files.forEach((file, fileIndex) => {
                const slotIndex = availableSlots[fileIndex];
                ImageManager.loadImage(file, function (img) {
                    state.customImgs[slotIndex] = img;
                    state.customImgs[slotIndex].set({
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: 'custom', index: slotIndex }
                    });
                    const customSize = 200;
                    const scale = customSize / Math.max(img.width, img.height);
                    state.customImgs[slotIndex].set({
                        scaleX: scale,
                        scaleY: scale
                    });
                    state.customSizes[slotIndex] = customSize;
                    state.customImgs[slotIndex].set({
                        left: config.exportMargin.left + config.exportSize.width / 2 - state.customImgs[slotIndex].getScaledWidth() / 2,
                        top: config.exportMargin.top + config.exportSize.height / 2 - state.customImgs[slotIndex].getScaledHeight() / 2
                    });
                    state.canvas.add(state.customImgs[slotIndex]);
                    state.canvas.bringToFront(state.customImgs[slotIndex]);
                    state.canvas.setActiveObject(state.customImgs[slotIndex]);
                    ElementManager.onElementAdded('custom', slotIndex);

                    state.canvas.renderAll();
                });
            });

            e.target.value = '';
        });
    }
};
