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

    toggleSpacingGuides() {
        state.showSpacingGuides = !state.showSpacingGuides;
        const spacingGuidesCheck = document.getElementById('spacingGuidesToggleCheck');

        if (spacingGuidesCheck) {
            spacingGuidesCheck.style.visibility = state.showSpacingGuides ? 'visible' : 'hidden';
        }

        this.clearAlignmentLines();

        const activeObject = state.canvas.getActiveObject();
        if (activeObject && !activeObject.isAlignmentLine && !activeObject.excludeFromExport) {
            this.showAlignmentLines(activeObject);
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
            gridSize = 1;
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

        this.showEdgeAlignmentLines(obj, objBounds, objects);
        this.showSpacingGuideLines(obj, objBounds, objects);
    },

    showEdgeAlignmentLines(obj, objBounds, objects) {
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

            if (Math.abs(objLeft - otherLeft) <= 1) {
                const diff = Math.abs(objLeft - otherLeft);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([objLeft, 0, objLeft, state.canvas.height], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objRight - otherRight) <= 1) {
                const diff = Math.abs(objRight - otherRight);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([objRight, 0, objRight, state.canvas.height], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objLeft - otherRight) <= 1) {
                const diff = Math.abs(objLeft - otherRight);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([objLeft, 0, objLeft, state.canvas.height], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objRight - otherLeft) <= 1) {
                const diff = Math.abs(objRight - otherLeft);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([objRight, 0, objRight, state.canvas.height], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objTop - otherTop) <= 1) {
                const diff = Math.abs(objTop - otherTop);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([0, objTop, state.canvas.width, objTop], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objBottom - otherBottom) <= 1) {
                const diff = Math.abs(objBottom - otherBottom);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([0, objBottom, state.canvas.width, objBottom], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objTop - otherBottom) <= 1) {
                const diff = Math.abs(objTop - otherBottom);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([0, objTop, state.canvas.width, objTop], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);
            }

            if (Math.abs(objBottom - otherTop) <= 1) {
                const diff = Math.abs(objBottom - otherTop);
                const color = diff === 0 ? '#00ff00' : '#ff0000';
                const line = new fabric.Line([0, objBottom, state.canvas.width, objBottom], {
                    stroke: color,
                    strokeWidth: diff === 0 ? 2 : 1,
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

    showSpacingGuideLines(obj, objBounds, objects) {
        if (!state.showSpacingGuides) return;

        const objLeft = objBounds.left;
        const objRight = objBounds.left + objBounds.width;
        const objTop = objBounds.top;
        const objBottom = objBounds.top + objBounds.height;
        const objCenterX = objLeft + objBounds.width / 2;
        const objCenterY = objTop + objBounds.height / 2;

        const spacings = this.findConsistentSpacings(objects);

        objects.forEach(otherObj => {
            const otherBounds = otherObj.getBoundingRect();
            const otherLeft = otherBounds.left;
            const otherRight = otherBounds.left + otherBounds.width;
            const otherTop = otherBounds.top;
            const otherBottom = otherBounds.top + otherBounds.height;
            const otherCenterX = otherLeft + otherBounds.width / 2;
            const otherCenterY = otherTop + otherBounds.height / 2;

            const horizontalGap = this.calculateHorizontalGap(objBounds, otherBounds);
            const verticalGap = this.calculateVerticalGap(objBounds, otherBounds);

            if (horizontalGap !== null) {
                const consistentSpacing = spacings.horizontal.find(s => Math.abs(s - Math.abs(horizontalGap)) <= 5);
                if (consistentSpacing) {
                    this.createSpacingGuideLine(objBounds, otherBounds, 'horizontal', consistentSpacing);
                }
            }

            if (verticalGap !== null) {
                const consistentSpacing = spacings.vertical.find(s => Math.abs(s - Math.abs(verticalGap)) <= 5);
                if (consistentSpacing) {
                    this.createSpacingGuideLine(objBounds, otherBounds, 'vertical', consistentSpacing);
                }
            }

            const centerDistanceX = Math.abs(objCenterX - otherCenterX);
            const centerDistanceY = Math.abs(objCenterY - otherCenterY);

            const consistentCenterSpacingX = spacings.centerX.find(s => Math.abs(s - centerDistanceX) <= 5);
            if (consistentCenterSpacingX && centerDistanceX > 0) {
                const line = new fabric.Line([objCenterX, Math.min(objCenterY, otherCenterY) - 20, objCenterX, Math.max(objCenterY, otherCenterY) + 20], {
                    stroke: '#0066ff',
                    strokeWidth: 1,
                    strokeDashArray: [5, 5],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);

                const line2 = new fabric.Line([otherCenterX, Math.min(objCenterY, otherCenterY) - 20, otherCenterX, Math.max(objCenterY, otherCenterY) + 20], {
                    stroke: '#0066ff',
                    strokeWidth: 1,
                    strokeDashArray: [5, 5],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line2);
                state.canvas.add(line2);
            }

            const consistentCenterSpacingY = spacings.centerY.find(s => Math.abs(s - centerDistanceY) <= 5);
            if (consistentCenterSpacingY && centerDistanceY > 0) {
                const line = new fabric.Line([Math.min(objCenterX, otherCenterX) - 20, objCenterY, Math.max(objCenterX, otherCenterX) + 20, objCenterY], {
                    stroke: '#0066ff',
                    strokeWidth: 1,
                    strokeDashArray: [5, 5],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);

                const line2 = new fabric.Line([Math.min(objCenterX, otherCenterX) - 20, otherCenterY, Math.max(objCenterX, otherCenterX) + 20, otherCenterY], {
                    stroke: '#0066ff',
                    strokeWidth: 1,
                    strokeDashArray: [5, 5],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line2);
                state.canvas.add(line2);
            }
        });
    },

    findConsistentSpacings(objects) {
        const horizontalSpacings = [];
        const verticalSpacings = [];
        const centerXSpacings = [];
        const centerYSpacings = [];

        for (let i = 0; i < objects.length; i++) {
            for (let j = i + 1; j < objects.length; j++) {
                const obj1Bounds = objects[i].getBoundingRect();
                const obj2Bounds = objects[j].getBoundingRect();

                const horizontalGap = this.calculateHorizontalGap(obj1Bounds, obj2Bounds);
                const verticalGap = this.calculateVerticalGap(obj1Bounds, obj2Bounds);

                if (horizontalGap !== null) {
                    horizontalSpacings.push(Math.abs(horizontalGap));
                }

                if (verticalGap !== null) {
                    verticalSpacings.push(Math.abs(verticalGap));
                }

                const centerX1 = obj1Bounds.left + obj1Bounds.width / 2;
                const centerY1 = obj1Bounds.top + obj1Bounds.height / 2;
                const centerX2 = obj2Bounds.left + obj2Bounds.width / 2;
                const centerY2 = obj2Bounds.top + obj2Bounds.height / 2;

                centerXSpacings.push(Math.abs(centerX1 - centerX2));
                centerYSpacings.push(Math.abs(centerY1 - centerY2));
            }
        }

        return {
            horizontal: this.findFrequentValues(horizontalSpacings),
            vertical: this.findFrequentValues(verticalSpacings),
            centerX: this.findFrequentValues(centerXSpacings),
            centerY: this.findFrequentValues(centerYSpacings)
        };
    },

    findFrequentValues(values, tolerance = 10) {
        const groups = [];

        values.forEach(value => {
            let found = false;
            for (let group of groups) {
                if (Math.abs(group.value - value) <= tolerance) {
                    group.count++;
                    group.value = (group.value * (group.count - 1) + value) / group.count;
                    found = true;
                    break;
                }
            }
            if (!found) {
                groups.push({ value, count: 1 });
            }
        });

        return groups
            .filter(group => group.count >= 2)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(group => Math.round(group.value));
    },

    calculateHorizontalGap(bounds1, bounds2) {
        const left1 = bounds1.left;
        const right1 = bounds1.left + bounds1.width;
        const left2 = bounds2.left;
        const right2 = bounds2.left + bounds2.width;
        const top1 = bounds1.top;
        const bottom1 = bounds1.top + bounds1.height;
        const top2 = bounds2.top;
        const bottom2 = bounds2.top + bounds2.height;

        const verticalOverlap = Math.max(0, Math.min(bottom1, bottom2) - Math.max(top1, top2));
        if (verticalOverlap < 10) return null;

        if (right1 <= left2) {
            return left2 - right1;
        } else if (right2 <= left1) {
            return left1 - right2;
        }

        return null;
    },

    calculateVerticalGap(bounds1, bounds2) {
        const left1 = bounds1.left;
        const right1 = bounds1.left + bounds1.width;
        const left2 = bounds2.left;
        const right2 = bounds2.left + bounds2.width;
        const top1 = bounds1.top;
        const bottom1 = bounds1.top + bounds1.height;
        const top2 = bounds2.top;
        const bottom2 = bounds2.top + bounds2.height;

        const horizontalOverlap = Math.max(0, Math.min(right1, right2) - Math.max(left1, left2));
        if (horizontalOverlap < 10) return null;

        if (bottom1 <= top2) {
            return top2 - bottom1;
        } else if (bottom2 <= top1) {
            return top1 - bottom2;
        }

        return null;
    },

    createSpacingGuideLine(bounds1, bounds2, direction, spacing) {
        const tolerance = 5;

        if (direction === 'horizontal') {
            const actualGap = Math.abs(this.calculateHorizontalGap(bounds1, bounds2));
            if (Math.abs(actualGap - spacing) <= tolerance) {
                const left1 = bounds1.left;
                const right1 = bounds1.left + bounds1.width;
                const left2 = bounds2.left;
                const right2 = bounds2.left + bounds2.width;

                let lineY = Math.max(bounds1.top, bounds2.top) + Math.min(bounds1.height, bounds2.height) / 2;
                let lineX1, lineX2;

                if (right1 <= left2) {
                    lineX1 = right1;
                    lineX2 = left2;
                } else {
                    lineX1 = right2;
                    lineX2 = left1;
                }

                const line = new fabric.Line([lineX1, lineY, lineX2, lineY], {
                    stroke: '#ff6600',
                    strokeWidth: 2,
                    strokeDashArray: [3, 3],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);

                const distanceText = new fabric.Text(Math.round(spacing) + 'px', {
                    left: (lineX1 + lineX2) / 2,
                    top: lineY - 10,
                    fontSize: 12,
                    fill: '#ff6600',
                    fontFamily: 'Arial',
                    textAlign: 'center',
                    originX: 'center',
                    originY: 'center',
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)'
                });
                state.alignmentLines.push(distanceText);
                state.canvas.add(distanceText);
            }
        } else if (direction === 'vertical') {
            const actualGap = Math.abs(this.calculateVerticalGap(bounds1, bounds2));
            if (Math.abs(actualGap - spacing) <= tolerance) {
                const top1 = bounds1.top;
                const bottom1 = bounds1.top + bounds1.height;
                const top2 = bounds2.top;
                const bottom2 = bounds2.top + bounds2.height;

                let lineX = Math.max(bounds1.left, bounds2.left) + Math.min(bounds1.width, bounds2.width) / 2;
                let lineY1, lineY2;

                if (bottom1 <= top2) {
                    lineY1 = bottom1;
                    lineY2 = top2;
                } else {
                    lineY1 = bottom2;
                    lineY2 = top1;
                }

                const line = new fabric.Line([lineX, lineY1, lineX, lineY2], {
                    stroke: '#ff6600',
                    strokeWidth: 2,
                    strokeDashArray: [3, 3],
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true
                });
                state.alignmentLines.push(line);
                state.canvas.add(line);

                const distanceText = new fabric.Text(Math.round(spacing) + 'px', {
                    left: lineX + 10,
                    top: (lineY1 + lineY2) / 2,
                    fontSize: 12,
                    fill: '#ff6600',
                    fontFamily: 'Arial',
                    textAlign: 'center',
                    originX: 'center',
                    originY: 'center',
                    selectable: false,
                    evented: false,
                    excludeFromExport: true,
                    isAlignmentLine: true,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)'
                });
                state.alignmentLines.push(distanceText);
                state.canvas.add(distanceText);
            }
        }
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
            state.exportBoundary = null;
        }
    },

    constrainObjectToCanvas(obj) {
        if (!obj || obj.isAlignmentLine || obj.excludeFromExport || obj.isLabel) return;

        const objBounds = obj.getBoundingRect();
        const canvasWidth = state.canvas.width;
        const canvasHeight = state.canvas.height;

        let newLeft = obj.left;
        let newTop = obj.top;

        if (objBounds.left < 0) {
            newLeft = obj.left - objBounds.left;
        }
        if (objBounds.top < 0) {
            newTop = obj.top - objBounds.top;
        }
        if (objBounds.left + objBounds.width > canvasWidth) {
            newLeft = obj.left - (objBounds.left + objBounds.width - canvasWidth);
        }
        if (objBounds.top + objBounds.height > canvasHeight) {
            newTop = obj.top - (objBounds.top + objBounds.height - canvasHeight);
        }

        if (newLeft !== obj.left || newTop !== obj.top) {
            obj.set({
                left: newLeft,
                top: newTop
            });
            obj.setCoords();
        }
    },

    constrainBrandToCanvas() {
        if (!state.markaImg) return;

        const objBounds = state.markaImg.getBoundingRect();
        const canvasWidth = state.canvas.width;
        const canvasHeight = state.canvas.height;

        let newLeft = state.markaImg.left;
        let newTop = state.markaImg.top;

        if (objBounds.left < 0) {
            newLeft = state.markaImg.left - objBounds.left;
        }
        if (objBounds.top < 0) {
            newTop = state.markaImg.top - objBounds.top;
        }
        if (objBounds.left + objBounds.width > canvasWidth) {
            newLeft = state.markaImg.left - (objBounds.left + objBounds.width - canvasWidth);
        }
        if (objBounds.top + objBounds.height > canvasHeight) {
            newTop = state.markaImg.top - (objBounds.top + objBounds.height - canvasHeight);
        }

        if (newLeft !== state.markaImg.left || newTop !== state.markaImg.top) {
            state.markaImg.set({
                left: newLeft,
                top: newTop
            });
            state.markaImg.setCoords();
            state.canvas.renderAll();
        }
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
            step = 10;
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
                excludeFromExport: true,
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
