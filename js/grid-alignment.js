const GridAlignment = {
    toggleSnapToGrid() {
        state.snapToGrid = !state.snapToGrid;
        const snapCheck = document.getElementById('snapToggleCheck');
        const snapModeDropdown = document.getElementById('snapModeDropdown');

        if (snapCheck) {
            snapCheck.style.visibility = state.snapToGrid ? 'visible' : 'hidden';
        }

        if (snapModeDropdown) {
            snapModeDropdown.disabled = !state.snapToGrid;
        }

        if (state.gridOverlay) {
            this.createGridOverlay();
        }
    },

    setSnapMode(mode) {
        if (!state.snapToGrid && mode !== state.snapMode) return;

        state.snapMode = mode;

        const checks = document.querySelectorAll('.snap-mode-check');
        checks.forEach(check => {
            check.style.visibility = 'hidden';
        });

        const activeCheck = document.getElementById(`snap${mode.charAt(0).toUpperCase() + mode.slice(1)}Check`);
        if (activeCheck) {
            activeCheck.style.visibility = 'visible';
        }

        if (state.gridOverlay) {
            this.createGridOverlay();
        }
    },

    snapToGridPosition(obj) {
        if (!state.snapToGrid) return;

        let gridSize, snapThreshold;

        if (state.snapMode === 'precise') {
            gridSize = 5;
            snapThreshold = 3;
        } else if (state.snapMode === 'normal') {
            gridSize = 10;
            snapThreshold = 5;
        } else {
            gridSize = 20;
            snapThreshold = 10;
        }

        const left = obj.left;
        const top = obj.top;

        const snappedLeft = Math.round(left / gridSize) * gridSize;
        const snappedTop = Math.round(top / gridSize) * gridSize;

        if (Math.abs(left - snappedLeft) < snapThreshold) {
            obj.set({ left: snappedLeft });
        }

        if (Math.abs(top - snappedTop) < snapThreshold) {
            obj.set({ top: snappedTop });
        }
    },

    showAlignmentLines(obj) {
        if (!obj || obj.isAlignmentLine || obj.excludeFromExport) return;

        this.clearAlignmentLines();

        const objBounds = obj.getBoundingRect();
        const objects = state.canvas.getObjects().filter(o => o !== obj && o.data && !o.isAlignmentLine && !o.excludeFromExport);

        objects.forEach(otherObj => {
            const otherBounds = otherObj.getBoundingRect();

            const objLeft = objBounds.left;
            const objRight = objBounds.left + objBounds.width;
            const objTop = objBounds.top;
            const objBottom = objBounds.top + objBounds.height;

            const otherLeft = otherBounds.left;
            const otherRight = otherBounds.left + otherBounds.width;
            const otherTop = otherBounds.top;
            const otherBottom = otherBounds.top + otherBounds.height;

            if (Math.abs(objLeft - otherLeft) < state.snapDistance) {
                const line = new fabric.Line([objLeft, 0, objLeft, state.canvas.height], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objRight - otherRight) < state.snapDistance) {
                const line = new fabric.Line([objRight, 0, objRight, state.canvas.height], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objLeft - otherRight) < state.snapDistance) {
                const line = new fabric.Line([objLeft, 0, objLeft, state.canvas.height], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objRight - otherLeft) < state.snapDistance) {
                const line = new fabric.Line([objRight, 0, objRight, state.canvas.height], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objTop - otherTop) < state.snapDistance) {
                const line = new fabric.Line([0, objTop, state.canvas.width, objTop], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objBottom - otherBottom) < state.snapDistance) {
                const line = new fabric.Line([0, objBottom, state.canvas.width, objBottom], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objTop - otherBottom) < state.snapDistance) {
                const line = new fabric.Line([0, objTop, state.canvas.width, objTop], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objBottom - otherTop) < state.snapDistance) {
                const line = new fabric.Line([0, objBottom, state.canvas.width, objBottom], {
                    stroke: '#ff0000',
                    strokeWidth: 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }
        });
    },

    clearAlignmentLines() {
        try {
            const objectsToRemove = [];

            if (state.alignmentLines && Array.isArray(state.alignmentLines)) {
                state.alignmentLines.forEach(line => {
                    if (line && state.canvas.getObjects().indexOf(line) !== -1) {
                        objectsToRemove.push(line);
                    }
                });
            }

            const allObjects = state.canvas.getObjects();
            if (allObjects && Array.isArray(allObjects)) {
                allObjects.forEach(obj => {
                    if (obj && obj.isAlignmentLine && !obj.isExportBoundary && objectsToRemove.indexOf(obj) === -1) {
                        objectsToRemove.push(obj);
                    }
                });
            }

            objectsToRemove.forEach(obj => {
                try {
                    state.canvas.remove(obj);
                } catch (error) {
                    console.error('Błąd podczas usuwania linii alignment:', error);
                }
            });

            state.alignmentLines = [];
            state.canvas.renderAll();
        } catch (error) {
            console.error('Błąd podczas czyszczenia linii alignment:', error);
            state.alignmentLines = [];
        }
    },

    createExportBoundary() {
        if (state.exportBoundary) {
            state.canvas.remove(state.exportBoundary);
        }

        const rect = new fabric.Rect({
            left: config.exportMargin.left,
            top: config.exportMargin.top,
            width: config.exportSize.width,
            height: config.exportSize.height,
            fill: 'transparent',
            stroke: '#ff6b6b',
            strokeWidth: 2,
            strokeDashArray: [10, 5],
            selectable: false,
            evented: false,
            excludeFromExport: true,
            isExportBoundary: true
        });

        state.exportBoundary = rect;
        state.canvas.add(state.exportBoundary);
        state.canvas.bringToFront(state.exportBoundary);
        state.canvas.renderAll();
    },

    createGridOverlay() {
        if (state.gridOverlay) {
            state.canvas.remove(state.gridOverlay);
        }

        const gridCanvas = document.createElement('canvas');
        gridCanvas.width = state.canvas.width;
        gridCanvas.height = state.canvas.height;
        const gridCtx = gridCanvas.getContext('2d');

        const w = gridCanvas.width;
        const h = gridCanvas.height;

        let step;
        if (state.snapMode === 'precise') {
            step = 5;
        } else if (state.snapMode === 'normal') {
            step = 10;
        } else {
            step = 20;
        }

        gridCtx.strokeStyle = 'rgba(0,0,0,0.1)';
        gridCtx.lineWidth = 1;
        for (let x = 0; x <= w; x += step) {
            gridCtx.beginPath();
            gridCtx.moveTo(x + 0.5, 0);
            gridCtx.lineTo(x + 0.5, h);
            gridCtx.stroke();
        }
        for (let y = 0; y <= h; y += step) {
            gridCtx.beginPath();
            gridCtx.moveTo(0, y + 0.5);
            gridCtx.lineTo(w, y + 0.5);
            gridCtx.stroke();
        }

        gridCtx.strokeStyle = 'rgba(0,0,0,0.25)';
        gridCtx.lineWidth = 1.5;
        gridCtx.beginPath();
        gridCtx.moveTo(w / 2 + 0.5, 0);
        gridCtx.lineTo(w / 2 + 0.5, h);
        gridCtx.stroke();
        gridCtx.beginPath();
        gridCtx.moveTo(0, h / 2 + 0.5);
        gridCtx.lineTo(w, h / 2 + 0.5);
        gridCtx.stroke();

        fabric.Image.fromURL(gridCanvas.toDataURL(), function (img) {
            state.gridOverlay = img;
            state.gridOverlay.set({
                left: 0,
                top: 0,
                selectable: false,
                evented: false,
                excludeFromExport: false,
                moveable: false,
                lockMovementX: true,
                lockMovementY: true
            });
            state.canvas.add(state.gridOverlay);
            state.canvas.sendToBack(state.gridOverlay);
            state.canvas.renderAll();
        });
    }
};
