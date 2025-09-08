const ZoomPan = {
    zoomCanvas(delta) {
        const zoom = state.canvas.getZoom();
        const newZoom = Math.max(0.1, Math.min(5, zoom + delta));
        state.canvas.setZoom(newZoom);
        state.currentZoom = newZoom;
        this.updateZoomDisplay();
        GridAlignment.clearAlignmentLines();
    },

    centerWorkspace() {
        try {
            const canvasElement = state.canvas.getElement();
            const canvasWrap = document.getElementById('canvasWrap');

            if (canvasWrap && canvasElement) {
                const wrapRect = canvasWrap.getBoundingClientRect();
                const canvasRect = canvasElement.getBoundingClientRect();

                const availableWidth = wrapRect.width;
                const availableHeight = wrapRect.height;

                const canvasDisplayWidth = state.canvas.width * state.canvas.getZoom();
                const canvasDisplayHeight = state.canvas.height * state.canvas.getZoom();

                const centerX = (availableWidth - canvasDisplayWidth) / 2;
                const centerY = (availableHeight - canvasDisplayHeight) / 2;

                const vpt = state.canvas.viewportTransform.slice();
                vpt[4] = centerX;
                vpt[5] = centerY;

                state.canvas.setViewportTransform(vpt);
                state.canvas.requestRenderAll();
            }
        } catch (error) {
            console.log('Błąd podczas centrowania workspace:', error);
        }
    },

    resetZoom() {
        state.canvas.setZoom(1);
        state.currentZoom = 1;
        this.updateZoomDisplay();
        this.centerWorkspace();
        GridAlignment.clearAlignmentLines();
    },

    updateZoomDisplay() {
        const zoomDisplay = document.getElementById('zoomDisplay');
        const zoomDisplayBottom = document.getElementById('zoomDisplayBottom');
        const zoomInput = document.getElementById('zoomInput');
        const zoomText = Math.round(state.currentZoom * 100) + '%';
        const zoomValue = Math.round(state.currentZoom * 100);

        if (zoomDisplay) {
            zoomDisplay.textContent = zoomText;
        }
        if (zoomDisplayBottom) {
            zoomDisplayBottom.textContent = zoomText;
        }
        if (zoomInput) {
            zoomInput.value = zoomValue;
        }
    },

    setZoomFromInput(value) {
        const zoomPercent = parseInt(value);
        if (isNaN(zoomPercent) || zoomPercent < 10 || zoomPercent > 500) return;

        const newZoom = zoomPercent / 100;
        state.canvas.setZoom(newZoom);
        state.currentZoom = newZoom;
        this.updateZoomDisplay();
        GridAlignment.clearAlignmentLines();
    },

    startPanning(e) {
        if (e.button === 1 || (e.button === 0 && e.altKey)) {
            state.isPanning = true;
            state.lastPanPoint = { x: e.clientX, y: e.clientY };
            state.canvas.selection = false;
            state.canvas.forEachObject(function (obj) {
                obj.selectable = false;
            });
            state.canvas.renderAll();
            e.preventDefault();
            return false;
        }
    },

    doPanning(e) {
        if (!state.isPanning) return;

        const deltaX = e.clientX - state.lastPanPoint.x;
        const deltaY = e.clientY - state.lastPanPoint.y;

        const vpt = state.canvas.viewportTransform;
        vpt[4] += deltaX;
        vpt[5] += deltaY;

        state.canvas.requestRenderAll();
        state.lastPanPoint = { x: e.clientX, y: e.clientY };
        e.preventDefault();
    },

    stopPanning() {
        if (state.isPanning) {
            state.isPanning = false;
            state.canvas.selection = true;
            state.canvas.forEachObject(function (obj) {
                obj.selectable = true;
            });
            state.canvas.renderAll();
        }
    },

    handleMouseWheel(opt) {
        if (!opt.e.ctrlKey) {
            return;
        }

        const delta = opt.e.deltaY;
        let zoom = state.canvas.getZoom();
        zoom *= 0.999 ** delta;
        if (zoom > 5) zoom = 5;
        if (zoom < 0.1) zoom = 0.1;
        state.canvas.setZoom(zoom);
        state.currentZoom = zoom;
        this.updateZoomDisplay();
        opt.e.preventDefault();
        opt.e.stopPropagation();
    }
};
