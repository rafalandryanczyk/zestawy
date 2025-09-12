const EventHandlers = {
    saveToHistory() {
        if (state.historyTimeout) {
            clearTimeout(state.historyTimeout);
        }

        state.historyTimeout = setTimeout(() => {
            const stateData = JSON.stringify(state.canvas.toJSON(['data', 'excludeFromExport', 'isAlignmentLine']));

            if (state.history.length === 0 || state.history[state.historyIndex] !== stateData) {
                state.history = state.history.slice(0, state.historyIndex + 1);
                state.history.push(stateData);
                state.historyIndex++;

                if (state.history.length > 50) {
                    state.history.shift();
                    state.historyIndex--;
                }
            }
            state.historyTimeout = null;
        }, 300);
    },

    undo() {
        try {
            if (state.historyTimeout) {
                clearTimeout(state.historyTimeout);
                state.historyTimeout = null;
            }

            if (state.historyIndex > 0) {
                state.historyIndex--;
                const stateData = state.history[state.historyIndex];

                if (!stateData) {
                    console.error('Błąd: Brak stanu historii');
                    state.historyIndex++;
                    return;
                }

                state.canvas.loadFromJSON(stateData, function () {
                    try {
                        state.canvas.renderAll();
                        ImageManager.updateArraysFromCanvas();
                        GridAlignment.clearAlignmentLines();

                        const showExportBounds = document.getElementById('showExportBounds');
                        if (showExportBounds && showExportBounds.checked) {
                            GridAlignment.createExportBoundary();
                        }
                    } catch (error) {
                        console.error('Błąd podczas przywracania stanu:', error);
                    }
                });
            }
        } catch (error) {
            console.error('Błąd podczas operacji undo:', error);
        }
    },

    redo() {
        try {
            if (state.historyTimeout) {
                clearTimeout(state.historyTimeout);
                state.historyTimeout = null;
            }

            if (state.historyIndex < state.history.length - 1) {
                state.historyIndex++;
                const stateData = state.history[state.historyIndex];

                if (!stateData) {
                    console.error('Błąd: Brak stanu historii');
                    state.historyIndex--;
                    return;
                }

                state.canvas.loadFromJSON(stateData, function () {
                    try {
                        state.canvas.renderAll();
                        ImageManager.updateArraysFromCanvas();
                        GridAlignment.clearAlignmentLines();

                        const showExportBounds = document.getElementById('showExportBounds');
                        if (showExportBounds && showExportBounds.checked) {
                            GridAlignment.createExportBoundary();
                        }
                    } catch (error) {
                        console.error('Błąd podczas ponawiania stanu:', error);
                    }
                });
            }
        } catch (error) {
            console.error('Błąd podczas operacji redo:', error);
        }
    },

    initializeDropdownStates() {
        GridAlignment.setSnapMode('precise');
    },

    setupCanvasEvents() {
        state.canvas.on('selection:created', function (e) {
            state.selectedElements = e.selected || [];
            GridAlignment.clearAlignmentLines();
        });

        state.canvas.on('selection:updated', function (e) {
            state.selectedElements = e.selected || [];
            GridAlignment.clearAlignmentLines();
        });

        state.canvas.on('selection:cleared', function (e) {
            state.selectedElements = [];
            GridAlignment.clearAlignmentLines();
        });

        state.canvas.on('object:added', function (e) {
            if (!e.target.isAlignmentLine && !e.target.excludeFromExport && !e.target.isLabel) {
                ImageManager.updateArraysFromCanvas();
                EventHandlers.saveToHistory();
            }
        });

        state.canvas.on('object:removed', function (e) {
            if (!e.target.isAlignmentLine && !e.target.excludeFromExport && !e.target.isLabel) {
                ImageManager.updateArraysFromCanvas();
                EventHandlers.saveToHistory();
            }
            GridAlignment.clearAlignmentLines();
        });

        state.canvas.on('object:modified', function (e) {
            if (!e.target.isAlignmentLine && !e.target.excludeFromExport && !e.target.isLabel) {
                EventHandlers.saveToHistory();
            }
        });

        state.canvas.on('object:moving', function (e) {
            GridAlignment.constrainObjectToCanvas(e.target);

            if (e.target.data && e.target.data.type === 'marka') {
                GridAlignment.constrainBrandToCanvas();
            }

            if (state.snapToGrid) {
                GridAlignment.snapToGridPosition(e.target);
            }

            if (state.alignmentTimeout) {
                clearTimeout(state.alignmentTimeout);
            }
            state.alignmentTimeout = setTimeout(() => {
                GridAlignment.showAlignmentLines(e.target);
                state.alignmentTimeout = null;
            }, 16);
        });

        state.canvas.on('object:moved', function (e) {
            GridAlignment.constrainObjectToCanvas(e.target);

            if (e.target.data && e.target.data.type === 'marka') {
                GridAlignment.constrainBrandToCanvas();
            }

            if (state.alignmentTimeout) {
                clearTimeout(state.alignmentTimeout);
                state.alignmentTimeout = null;
            }
            GridAlignment.clearAlignmentLines();
            ElementManager.onElementMoved(e.target);
        });

        state.canvas.on('object:scaling', function (e) {
            GridAlignment.constrainObjectToCanvas(e.target);

            if (e.target.data && e.target.data.type === 'marka') {
                GridAlignment.constrainBrandToCanvas();
            }

            if (state.alignmentTimeout) {
                clearTimeout(state.alignmentTimeout);
            }
            state.alignmentTimeout = setTimeout(() => {
                GridAlignment.showAlignmentLines(e.target);
                state.alignmentTimeout = null;
            }, 16);
            ElementManager.onElementScaled(e.target);
        });

        state.canvas.on('object:scaled', function (e) {
            GridAlignment.constrainObjectToCanvas(e.target);

            if (e.target.data && e.target.data.type === 'marka') {
                GridAlignment.constrainBrandToCanvas();
            }

            if (state.alignmentTimeout) {
                clearTimeout(state.alignmentTimeout);
                state.alignmentTimeout = null;
            }
            GridAlignment.clearAlignmentLines();
            ElementManager.onElementScaled(e.target);
        });

        state.canvas.on('mouse:wheel', function (opt) {
            ZoomPan.handleMouseWheel(opt);
        });

        state.canvas.on('mouse:down', function (opt) {
            ZoomPan.startPanning(opt.e);
        });

        state.canvas.on('mouse:move', function (opt) {
            ZoomPan.doPanning(opt.e);
        });

        state.canvas.on('mouse:up', function (opt) {
            ZoomPan.stopPanning();
        });
    },

    setupUI() {
        const bgInput = document.getElementById('bgColor');
        if (bgInput) {
            state.canvas.setBackgroundColor(bgInput.value || '#ffffff', state.canvas.renderAll.bind(state.canvas));
            bgInput.addEventListener('input', function (e) {
                const color = e.target.value || '#ffffff';
                state.canvas.setBackgroundColor(color, state.canvas.renderAll.bind(state.canvas));
            });
        }

        const showExportBounds = document.getElementById('showExportBounds');
        if (showExportBounds) {
            showExportBounds.addEventListener('change', function (e) {
                if (e.target.checked) {
                    GridAlignment.createExportBoundary();
                } else if (state.exportBoundary) {
                    state.canvas.remove(state.exportBoundary);
                    state.exportBoundary = null;
                    state.canvas.renderAll();
                }
            });
            GridAlignment.createExportBoundary();
        }

        const toggleGrid = document.getElementById('toggleGrid');
        if (toggleGrid) {
            toggleGrid.addEventListener('change', function (e) {
                if (e.target.checked) {
                    GridAlignment.createGridOverlay();
                } else if (state.gridOverlay) {
                    state.canvas.remove(state.gridOverlay);
                    state.gridOverlay = null;
                    state.canvas.renderAll();
                }
            });
        }

        const sizeSelect = document.getElementById('exportSize');
        const customSizeGroup = document.getElementById('customSizeGroup');
        const autoSizeGroup = document.getElementById('autoSizeGroup');
        if (sizeSelect && customSizeGroup && autoSizeGroup) {
            sizeSelect.addEventListener('change', function (e) {
                customSizeGroup.style.display = e.target.value === 'custom' ? 'flex' : 'none';
                autoSizeGroup.style.display = e.target.value === 'auto' ? 'flex' : 'none';
                EventHandlers.updateCanvasSize(e.target.value);
            });
        }

        const exportWidthInput = document.getElementById('exportWidth');
        const exportHeightInput = document.getElementById('exportHeight');
        if (exportWidthInput && exportHeightInput) {
            exportWidthInput.addEventListener('change', function () {
                if (sizeSelect && sizeSelect.value === 'custom') {
                    EventHandlers.updateCanvasSize('custom');
                }
            });
            exportHeightInput.addEventListener('change', function () {
                if (sizeSelect && sizeSelect.value === 'custom') {
                    EventHandlers.updateCanvasSize('custom');
                }
            });
        }

        const autoMarginInput = document.getElementById('autoMargin');
        const autoSquareInput = document.getElementById('autoSquare');
        if (autoMarginInput && autoSquareInput) {
            autoMarginInput.addEventListener('change', function () {
                if (sizeSelect && sizeSelect.value === 'auto') {
                    EventHandlers.updateCanvasSize('auto');
                }
            });
            autoSquareInput.addEventListener('change', function () {
                if (sizeSelect && sizeSelect.value === 'auto') {
                    EventHandlers.updateCanvasSize('auto');
                }
            });
        }
    },

    calculateElementsBounds() {
        const objects = state.canvas.getObjects().filter(obj =>
            !obj.excludeFromExport &&
            !obj.isAlignmentLine &&
            !obj.isLabel &&
            obj.data &&
            (obj.data.type === 'opona' || obj.data.type === 'felga' || obj.data.type === 'custom' || obj.data.type === 'marka')
        );

        if (objects.length === 0) {
            return { minX: 0, minY: 0, maxX: 1000, maxY: 600 };
        }

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;

        objects.forEach(obj => {
            const bounds = obj.getBoundingRect();
            minX = Math.min(minX, bounds.left);
            minY = Math.min(minY, bounds.top);
            maxX = Math.max(maxX, bounds.left + bounds.width);
            maxY = Math.max(maxY, bounds.top + bounds.height);
        });

        return { minX, minY, maxX, maxY };
    },

    updateCanvasSize(selectedValue) {
        let exportWidth, exportHeight;

        if (selectedValue === '1000x600') {
            exportWidth = 1000;
            exportHeight = 600;
        } else if (selectedValue === 'custom') {
            const exportWidthInput = document.getElementById('exportWidth');
            const exportHeightInput = document.getElementById('exportHeight');
            exportWidth = parseInt(exportWidthInput?.value || '1000', 10);
            exportHeight = parseInt(exportHeightInput?.value || '600', 10);
        } else if (selectedValue === 'auto') {
            exportWidth = 1000;
            exportHeight = 600;
        } else {
            const side = parseInt(selectedValue || '1000', 10);
            exportWidth = side;
            exportHeight = side;
        }

        config.exportSize.width = exportWidth;
        config.exportSize.height = exportHeight;
        config.workspaceSize.width = exportWidth;
        config.workspaceSize.height = exportHeight;

        state.canvas.setDimensions({
            width: config.workspaceSize.width,
            height: config.workspaceSize.height
        });

        const canvasElement = document.getElementById('zestaw');
        if (canvasElement) {
            canvasElement.width = config.workspaceSize.width;
            canvasElement.height = config.workspaceSize.height;
        }

        if (state.exportBoundary) {
            state.canvas.remove(state.exportBoundary);
            state.exportBoundary = null;
        }

        if (state.gridOverlay) {
            state.canvas.remove(state.gridOverlay);
            state.gridOverlay = null;
        }

        const showExportBounds = document.getElementById('showExportBounds');
        if (showExportBounds && showExportBounds.checked) {
            GridAlignment.createExportBoundary();
        }

        const toggleGrid = document.getElementById('toggleGrid');
        if (toggleGrid && toggleGrid.checked) {
            GridAlignment.createGridOverlay();
        }

        const workspaceSizeInfo = document.querySelector('.workspace-size-info');
        if (workspaceSizeInfo) {
            if (selectedValue === 'auto') {
                workspaceSizeInfo.textContent = 'Obszar roboczy: 1000x600px';
            } else {
                workspaceSizeInfo.textContent = `Obszar roboczy: ${config.workspaceSize.width}x${config.workspaceSize.height}px`;
            }
        }

        state.canvas.renderAll();

        setTimeout(() => {
            ZoomPan.centerWorkspace();
        }, 100);
    },

    setupKeyboardEvents() {
        document.addEventListener('keydown', function (e) {
            if (e.target.tagName === 'INPUT' && e.target.type === 'number') {
                return;
            }

            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'c' && state.selectedElements.length > 0) {
                    e.preventDefault();
                    const validElements = state.selectedElements.filter(el => el.data && (el.data.type === 'opona' || el.data.type === 'felga' || el.data.type === 'custom' || el.data.type === 'marka'));
                    if (validElements.length > 0) {
                        ImageManager.copyElement(validElements);
                    }
                } else if (e.key === 'v') {
                    e.preventDefault();
                    if (state.lastCopiedType === 'opona' && state.copiedOpona) {
                        ImageManager.pasteElement('opona');
                    } else if (state.lastCopiedType === 'felga' && state.copiedFelga) {
                        ImageManager.pasteElement('felga');
                    } else if (state.lastCopiedType === 'custom' && state.copiedCustom) {
                        ImageManager.pasteElement('custom');
                    } else if (state.lastCopiedType === 'marka' && state.copiedMarka) {
                        ImageManager.pasteElement('marka');
                    } else if (state.lastCopiedType === 'group' && state.copiedGroup) {
                        ImageManager.pasteElement('group');
                    }
                } else if (e.key === 'z') {
                    e.preventDefault();
                    EventHandlers.undo();
                } else if (e.key === 'y') {
                    e.preventDefault();
                    EventHandlers.redo();
                }
            } else if (e.key === 'Delete') {
                e.preventDefault();
                ImageManager.deleteSelectedElement();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                ImageManager.moveSelectedElement(e.key);

                if (state.alignmentTimeout) {
                    clearTimeout(state.alignmentTimeout);
                }
                state.alignmentTimeout = setTimeout(() => {
                    GridAlignment.clearAlignmentLines();
                    state.alignmentTimeout = null;
                }, 1000);
            } else if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                ZoomPan.zoomCanvas(0.1);
            } else if (e.key === '-') {
                e.preventDefault();
                ZoomPan.zoomCanvas(-0.1);
            } else if (e.key === '0') {
                e.preventDefault();
                ZoomPan.resetZoom();
            }
        });
    },

    setupButtonEvents() {
        document.getElementById('zoomInBtn').addEventListener('click', function () {
            ZoomPan.zoomCanvas(0.1);
        });

        document.getElementById('zoomOutBtn').addEventListener('click', function () {
            ZoomPan.zoomCanvas(-0.1);
        });

        document.getElementById('zoomInput').addEventListener('change', function () {
            ZoomPan.setZoomFromInput(this.value);
        });

        document.getElementById('zoomInput').addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                ZoomPan.setZoomFromInput(this.value);
            }
        });

        document.getElementById('resetZoomBtn').addEventListener('click', function () {
            ZoomPan.resetZoom();
        });

        document.getElementById('centerBtn').addEventListener('click', function () {
            ZoomPan.centerWorkspace();
        });

        document.getElementById('snapToggleBtn').addEventListener('click', function (e) {
            e.preventDefault();
            GridAlignment.toggleSnapToGrid();
        });

        document.getElementById('spacingGuidesToggleBtn').addEventListener('click', function (e) {
            e.preventDefault();
            GridAlignment.toggleSpacingGuides();
        });

        document.querySelectorAll('[data-snap-mode]').forEach(item => {
            item.addEventListener('click', function (e) {
                e.preventDefault();
                const mode = this.getAttribute('data-snap-mode');
                GridAlignment.setSnapMode(mode);
            });
        });

        document.getElementById('saveBtn').addEventListener('click', function () {
            ExportImport.saveImage();
        });

        document.getElementById('saveTemplateBtn').addEventListener('click', function () {
            Templates.saveTemplate();
        });

        document.getElementById('autoLayoutBtn').addEventListener('click', function () {
            Templates.applyAutomaticLayout();
        });

        document.getElementById('templateSelect').addEventListener('change', function () {
            Templates.applySelectedTemplate();
        });

        document.getElementById('refreshTemplateBtn').addEventListener('click', function () {
            Templates.refreshCurrentTemplate();
        });

        document.getElementById('loadTemplateInput').addEventListener('change', function (e) {
            const file = e.target.files[0];
            Templates.loadTemplate(file);
        });
    },

    setupGlobalEvents() {
        document.addEventListener('mousemove', function (e) {
            ZoomPan.doPanning(e);
        });

        document.addEventListener('mouseup', function (e) {
            ZoomPan.stopPanning();
        });

        window.addEventListener('resize', function () {
            setTimeout(() => {
                ZoomPan.centerWorkspace();
            }, 100);
        });
    },

    initialize() {
        this.initializeDropdownStates();
        this.setupCanvasEvents();
        this.setupUI();
        this.setupKeyboardEvents();
        this.setupButtonEvents();
        this.setupGlobalEvents();
        ExportImport.setupFileInputHandlers();
        ElementManager.setupEventHandlers();

        this.saveToHistory();

        const workspaceSizeInfo = document.querySelector('.workspace-size-info');
        if (workspaceSizeInfo) {
            workspaceSizeInfo.textContent = 'Obszar roboczy: 1000x600px';
        }

        setTimeout(() => {
            ZoomPan.centerWorkspace();
        }, 100);
    }
};
