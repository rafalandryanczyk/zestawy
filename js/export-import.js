const ExportImport = {
    saveImage() {
        ImageManager.updateArraysFromCanvas();

        const hasOpony = state.canvas.getObjects().some(obj => obj.data && obj.data.type === 'opona');
        const hasFelgi = state.canvas.getObjects().some(obj => obj.data && obj.data.type === 'felga');

        if (!hasOpony || !hasFelgi) {
            alert('Aby zapisać obraz, dodaj przynajmniej jedną oponę i jedną felgę.');
            return;
        }

        const scaleInput = document.getElementById('exportScale');
        const sizeSelect = document.getElementById('exportSize');
        const exportWidthInput = document.getElementById('exportWidth');
        const exportHeightInput = document.getElementById('exportHeight');

        let targetW, targetH;
        if (sizeSelect && sizeSelect.value === 'custom') {
            targetW = Math.max(1, parseInt(exportWidthInput && exportWidthInput.value ? exportWidthInput.value : '1200', 10));
            targetH = Math.max(1, parseInt(exportHeightInput && exportHeightInput.value ? exportHeightInput.value : '1200', 10));
        } else {
            const side = Math.max(1, parseInt(sizeSelect && sizeSelect.value ? sizeSelect.value : String(state.canvas.width), 10));
            targetW = side;
            targetH = side;
        }

        const qualityMult = Math.max(1, parseFloat(scaleInput && scaleInput.value ? scaleInput.value : '1')) || 1;
        const baseMult = Math.max(targetW / state.canvas.width, targetH / state.canvas.height);
        const combinedMult = baseMult * qualityMult;

        const largeDataURL = state.canvas.toDataURL({
            format: 'png',
            quality: 1.0,
            multiplier: combinedMult,
            left: config.exportMargin.left,
            top: config.exportMargin.top,
            width: config.exportSize.width,
            height: config.exportSize.height
        });

        const tmpImg = new Image();
        tmpImg.onload = function () {
            const out = document.createElement('canvas');
            out.width = targetW;
            out.height = targetH;
            const ctx = out.getContext('2d');
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';

            const bg = (document.getElementById('bgColor') && document.getElementById('bgColor').value) ?
                document.getElementById('bgColor').value : '#ffffff';
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, out.width, out.height);

            const scale = Math.min(out.width / tmpImg.width, out.height / tmpImg.height);
            const drawW = tmpImg.width * scale;
            const drawH = tmpImg.height * scale;
            const dx = (out.width - drawW) / 2;
            const dy = (out.height - drawH) / 2;

            ctx.drawImage(tmpImg, dx, dy, drawW, drawH);

            const finalURL = out.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = finalURL;
            link.download = 'zestaw-felga-opona-' + targetW + 'x' + targetH + '.png';
            link.click();
        };
        tmpImg.src = largeDataURL;
    },

    setupFileInputHandlers() {
        document.getElementById('oponyInput').addEventListener('change', function (e) {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            if (files.length > 4) {
                alert('Można wybrać maksymalnie 4 opony. Wybrano: ' + files.length);
                return;
            }

            const uploadCard = e.target.closest('.upload-card');
            const statusElement = document.getElementById('oponyStatus');
            const countElement = document.getElementById('oponyCount');

            uploadCard.classList.add('has-file');
            statusElement.style.opacity = '1';
            countElement.textContent = `Wybrano: ${files.length} opon`;

            files.forEach((file, index) => {
                ImageManager.loadImage(file, function (img) {
                    if (state.oponyImgs[index]) {
                        const oldImg = state.oponyImgs[index];
                        state.canvas.remove(oldImg);
                        if (oldImg._originalElement && oldImg._originalElement.src && oldImg._originalElement.src.startsWith('blob:')) {
                            URL.revokeObjectURL(oldImg._originalElement.src);
                        }
                        oldImg.dispose && oldImg.dispose();
                    }
                    state.oponyImgs[index] = img;
                    state.oponyImgs[index].set({
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: 'opona', index: index }
                    });
                    state.oponyImgs[index].scaleToWidth(config.exportSize.width * 0.3);
                    state.oponyImgs[index].set({
                        left: config.exportMargin.left + config.exportSize.width / 2 - state.oponyImgs[index].getScaledWidth() / 2,
                        top: config.exportMargin.top + config.exportSize.height / 2 - state.oponyImgs[index].getScaledHeight() / 2
                    });
                    state.canvas.add(state.oponyImgs[index]);
                    state.canvas.sendToBack(state.oponyImgs[index]);
                    state.canvas.setActiveObject(state.oponyImgs[index]);
                    Templates.applyTemplateIfAvailable('opona', index, false);
                    ElementManager.onElementAdded('opona', index);

                    const templateSelect = document.getElementById('templateSelect');
                    if (templateSelect && templateSelect.value === 'auto') {
                        setTimeout(() => Templates.applyAutomaticLayout(), 100);
                    }

                    state.canvas.renderAll();
                });
            });
        });

        document.getElementById('felgiInput').addEventListener('change', function (e) {
            const files = Array.from(e.target.files);
            if (files.length === 0) return;

            if (files.length > 4) {
                alert('Można wybrać maksymalnie 4 felgi. Wybrano: ' + files.length);
                return;
            }

            const uploadCard = e.target.closest('.upload-card');
            const statusElement = document.getElementById('felgiStatus');
            const countElement = document.getElementById('felgiCount');

            uploadCard.classList.add('has-file');
            statusElement.style.opacity = '1';
            countElement.textContent = `Wybrano: ${files.length} felg`;

            files.forEach((file, index) => {
                ImageManager.loadImage(file, function (img) {
                    if (state.felgiImgs[index]) {
                        const oldImg = state.felgiImgs[index];
                        state.canvas.remove(oldImg);
                        if (oldImg._originalElement && oldImg._originalElement.src && oldImg._originalElement.src.startsWith('blob:')) {
                            URL.revokeObjectURL(oldImg._originalElement.src);
                        }
                        oldImg.dispose && oldImg.dispose();
                    }
                    state.felgiImgs[index] = img;
                    state.felgiImgs[index].scale(0.6);
                    state.felgiImgs[index].set({
                        left: config.exportMargin.left + config.exportSize.width / 2 - state.felgiImgs[index].getScaledWidth() / 2,
                        top: config.exportMargin.top + config.exportSize.height / 2 - state.felgiImgs[index].getScaledHeight() / 2,
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: 'felga', index: index }
                    });
                    state.canvas.add(state.felgiImgs[index]);
                    state.canvas.bringToFront(state.felgiImgs[index]);
                    state.canvas.setActiveObject(state.felgiImgs[index]);
                    Templates.applyTemplateIfAvailable('felga', index, false);
                    ElementManager.onElementAdded('felga', index);

                    const templateSelect = document.getElementById('templateSelect');
                    if (templateSelect && templateSelect.value === 'auto') {
                        setTimeout(() => Templates.applyAutomaticLayout(), 100);
                    }

                    state.canvas.renderAll();
                });
            });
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
                state.markaImg.scale(0.3);
                state.markaImg.set({
                    left: config.exportMargin.left + config.exportSize.width / 2 - state.markaImg.getScaledWidth() / 2,
                    top: config.exportMargin.top + config.exportSize.height / 2 - state.markaImg.getScaledHeight() / 2,
                    selectable: true,
                    hasControls: true,
                    hasBorders: true
                });
                state.canvas.add(state.markaImg);
                state.canvas.bringToFront(state.markaImg);
                state.canvas.setActiveObject(state.markaImg);
                Templates.applyTemplateIfAvailable('marka', null, false);
                state.canvas.renderAll();
            });
        });
    }
};
