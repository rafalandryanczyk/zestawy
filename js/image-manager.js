const ImageManager = {
    loadImage(file, callback) {
        if (!file) {
            console.error('Błąd: Nie wybrano pliku');
            return;
        }

        if (!file.type.startsWith('image/')) {
            alert('Błąd: Wybrany plik nie jest obrazem. Wybierz plik PNG, JPG lub GIF.');
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            alert('Błąd: Plik jest zbyt duży. Maksymalny rozmiar to 10MB.');
            return;
        }

        const reader = new FileReader();
        reader.onerror = function () {
            alert('Błąd podczas wczytywania pliku. Spróbuj ponownie.');
        };

        reader.onload = function (e) {
            try {
                fabric.Image.fromURL(e.target.result, function (img) {
                    if (!img) {
                        alert('Błąd: Nie udało się wczytać obrazu. Sprawdź czy plik nie jest uszkodzony.');
                        return;
                    }

                    img._originalElement = { src: e.target.result };
                    img.set({
                        backgroundColor: 'transparent',
                        fill: 'transparent'
                    });
                    callback(img);
                }, {
                    crossOrigin: 'anonymous'
                });
            } catch (error) {
                console.error('Błąd podczas przetwarzania obrazu:', error);
                alert('Błąd podczas przetwarzania obrazu. Spróbuj z innym plikiem.');
            }
        };
        reader.readAsDataURL(file);
    },

    updateArraysFromCanvas() {
        state.oponyImgs.fill(null);
        state.felgiImgs.fill(null);
        state.customImgs.fill(null);
        state.markaImg = null;

        state.canvas.getObjects().forEach(obj => {
            if (obj.data && !obj.isAlignmentLine && !obj.excludeFromExport && !obj.isLabel) {
                if (obj.data.type === 'opona' && obj.data.index >= 0 && obj.data.index < state.oponyImgs.length) {
                    state.oponyImgs[obj.data.index] = obj;
                } else if (obj.data.type === 'felga' && obj.data.index >= 0 && obj.data.index < state.felgiImgs.length) {
                    state.felgiImgs[obj.data.index] = obj;
                } else if (obj.data.type === 'custom' && obj.data.index >= 0 && obj.data.index < state.customImgs.length) {
                    state.customImgs[obj.data.index] = obj;
                } else if (obj.data.type === 'marka') {
                    state.markaImg = obj;
                }
            }
        });
    },

    copyElement(elements) {
        if (!elements || elements.length === 0) {
            console.log('Copy failed: no elements provided');
            return;
        }

        if (elements.length === 1) {
            const element = elements[0];
            if (!element || !element.data) {
                console.log('Copy failed: element or data missing', element);
                return;
            }

            const src = element._originalElement ? element._originalElement.src : element.getSrc();
            if (!src) {
                console.log('Copy failed: no src available', element);
                return;
            }

            const elementData = {
                type: element.data.type,
                index: element.data.index,
                left: element.left,
                top: element.top,
                scaleX: element.scaleX,
                scaleY: element.scaleY,
                angle: element.angle,
                src: src
            };

            if (element.data.type === 'opona') {
                state.copiedOpona = elementData;
                state.lastCopiedType = 'opona';
            } else if (element.data.type === 'felga') {
                state.copiedFelga = elementData;
                state.lastCopiedType = 'felga';
            } else if (element.data.type === 'custom') {
                state.copiedCustom = elementData;
                state.lastCopiedType = 'custom';
            } else if (element.data.type === 'marka') {
                state.copiedMarka = elementData;
                state.lastCopiedType = 'marka';
            }

            console.log('Element copied:', elementData);
            this.showCopyToast(element.data.type);
        } else {
            const groupData = {
                elements: [],
                bounds: this.getGroupBounds(elements)
            };

            elements.forEach(element => {
                if (!element || !element.data) return;

                const src = element._originalElement ? element._originalElement.src : element.getSrc();
                if (!src) return;

                const elementData = {
                    type: element.data.type,
                    index: element.data.index,
                    left: element.left,
                    top: element.top,
                    scaleX: element.scaleX,
                    scaleY: element.scaleY,
                    angle: element.angle,
                    src: src,
                    relativeLeft: element.left - groupData.bounds.left,
                    relativeTop: element.top - groupData.bounds.top
                };

                groupData.elements.push(elementData);
            });

            state.copiedGroup = groupData;
            state.lastCopiedType = 'group';

            console.log('Group copied:', groupData);
            this.showCopyToast('group');
        }
    },

    getGroupBounds(elements) {
        if (elements.length === 0) return { left: 0, top: 0, right: 0, bottom: 0 };

        let minLeft = Infinity, minTop = Infinity, maxRight = -Infinity, maxBottom = -Infinity;

        elements.forEach(element => {
            const bounds = element.getBoundingRect();
            minLeft = Math.min(minLeft, bounds.left);
            minTop = Math.min(minTop, bounds.top);
            maxRight = Math.max(maxRight, bounds.left + bounds.width);
            maxBottom = Math.max(maxBottom, bounds.top + bounds.height);
        });

        return {
            left: minLeft,
            top: minTop,
            right: maxRight,
            bottom: maxBottom,
            width: maxRight - minLeft,
            height: maxBottom - minTop
        };
    },

    showCopyToast(type) {
        const toastElement = document.getElementById('copyToast');
        const toastBody = toastElement.querySelector('.toast-body');

        let message = '';
        if (type === 'opona') {
            message = 'Opona została skopiowana do schowka';
        } else if (type === 'felga') {
            message = 'Felga została skopiowana do schowka';
        } else if (type === 'custom') {
            message = 'Dowolny obrazek został skopiowany do schowka';
        } else if (type === 'marka') {
            message = 'Marka została skopiowana do schowka';
        } else if (type === 'group') {
            message = 'Grupa elementów została skopiowana do schowka';
        }

        toastBody.textContent = message;

        const toast = new bootstrap.Toast(toastElement);
        toast.show();
    },

    pasteElement(type) {
        if (type === 'group' && state.copiedGroup) {
            this.pasteGroup();
        } else {
            let elementData;
            if (type === 'opona' && state.copiedOpona) {
                elementData = state.copiedOpona;
            } else if (type === 'felga' && state.copiedFelga) {
                elementData = state.copiedFelga;
            } else if (type === 'custom' && state.copiedCustom) {
                elementData = state.copiedCustom;
            } else if (type === 'marka' && state.copiedMarka) {
                elementData = state.copiedMarka;
            } else {
                return;
            }

            fabric.Image.fromURL(elementData.src, function (img) {
                if (type === 'marka') {
                    if (state.markaImg) {
                        const oldImg = state.markaImg;
                        state.canvas.remove(oldImg);
                        if (oldImg._originalElement && oldImg._originalElement.src && oldImg._originalElement.src.startsWith('blob:')) {
                            URL.revokeObjectURL(oldImg._originalElement.src);
                        }
                        oldImg.dispose && oldImg.dispose();
                    }
                } else {
                    const newIndex = ImageManager.findNextAvailableIndex(type);
                    if (newIndex === -1) {
                        let message;
                        if (type === 'opona') {
                            message = 'Nie można dodać więcej opon. Osiągnięto maksymalny limit.';
                        } else if (type === 'felga') {
                            message = 'Nie można dodać więcej felg. Osiągnięto maksymalny limit.';
                        } else if (type === 'custom') {
                            message = 'Nie można dodać więcej dowolnych obrazków. Osiągnięto maksymalny limit.';
                        }
                        alert(message);
                        return;
                    }
                }

                img._originalElement = { src: elementData.src };

                if (type === 'marka') {
                    img.set({
                        left: elementData.left + 20,
                        top: elementData.top + 20,
                        scaleX: elementData.scaleX,
                        scaleY: elementData.scaleY,
                        angle: elementData.angle,
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: type }
                    });

                    state.markaImg = img;
                    state.canvas.add(img);
                    state.canvas.bringToFront(img);
                    ElementManager.onElementAdded(type, null);
                    GridAlignment.constrainBrandToCanvas();
                } else {
                    const newIndex = ImageManager.findNextAvailableIndex(type);
                    img.set({
                        left: elementData.left + 20,
                        top: elementData.top + 20,
                        scaleX: elementData.scaleX,
                        scaleY: elementData.scaleY,
                        angle: elementData.angle,
                        selectable: true,
                        hasControls: true,
                        hasBorders: true,
                        data: { type: type, index: newIndex }
                    });

                    state.canvas.add(img);

                    if (type === 'opona') {
                        state.oponyImgs[newIndex] = img;
                        state.canvas.sendToBack(img);
                    } else if (type === 'felga') {
                        state.felgiImgs[newIndex] = img;
                        state.canvas.bringToFront(img);
                    } else if (type === 'custom') {
                        state.customImgs[newIndex] = img;
                        state.canvas.bringToFront(img);
                    }

                    ElementManager.onElementAdded(type, newIndex);
                }

                state.canvas.setActiveObject(img);
                GridAlignment.clearAlignmentLines();
                state.canvas.renderAll();
            });
        }
    },

    pasteGroup() {
        if (!state.copiedGroup || !state.copiedGroup.elements) return;

        const offsetX = 20;
        const offsetY = 20;
        const newElements = [];

        state.copiedGroup.elements.forEach((elementData, index) => {
            fabric.Image.fromURL(elementData.src, function (img) {
                const newIndex = ImageManager.findNextAvailableIndex(elementData.type);
                if (newIndex === -1) {
                    let message;
                    if (elementData.type === 'opona') {
                        message = 'opon';
                    } else if (elementData.type === 'felga') {
                        message = 'felg';
                    } else if (elementData.type === 'custom') {
                        message = 'dowolnych obrazków';
                    }
                    console.log(`Nie można dodać więcej ${message}. Osiągnięto maksymalny limit.`);
                    return;
                }

                img._originalElement = { src: elementData.src };
                img.set({
                    left: state.copiedGroup.bounds.left + elementData.relativeLeft + offsetX,
                    top: state.copiedGroup.bounds.top + elementData.relativeTop + offsetY,
                    scaleX: elementData.scaleX,
                    scaleY: elementData.scaleY,
                    angle: elementData.angle,
                    selectable: true,
                    hasControls: true,
                    hasBorders: true,
                    data: { type: elementData.type, index: newIndex }
                });

                state.canvas.add(img);
                newElements.push(img);

                if (elementData.type === 'opona') {
                    state.oponyImgs[newIndex] = img;
                    state.canvas.sendToBack(img);
                } else if (elementData.type === 'felga') {
                    state.felgiImgs[newIndex] = img;
                    state.canvas.bringToFront(img);
                } else if (elementData.type === 'custom') {
                    state.customImgs[newIndex] = img;
                    state.canvas.bringToFront(img);
                }

                ElementManager.onElementAdded(elementData.type, newIndex);

                if (newElements.length === state.copiedGroup.elements.length) {
                    state.canvas.discardActiveObject();
                    const selection = new fabric.ActiveSelection(newElements, {
                        canvas: state.canvas,
                    });
                    state.canvas.setActiveObject(selection);
                    GridAlignment.clearAlignmentLines();
                    state.canvas.renderAll();
                }
            });
        });
    },

    findNextAvailableIndex(type) {
        let array;
        if (type === 'opona') {
            array = state.oponyImgs;
        } else if (type === 'felga') {
            array = state.felgiImgs;
        } else if (type === 'custom') {
            array = state.customImgs;
        } else {
            return -1;
        }

        for (let i = 0; i < array.length; i++) {
            if (array[i] === null) {
                return i;
            }
        }
        return -1;
    },

    deleteSelectedElement() {
        if (state.selectedElements.length === 0) return;

        state.selectedElements.forEach(element => {
            const elementType = element.data ? element.data.type : 'element';
            const elementIndex = element.data ? element.data.index : null;

            state.canvas.remove(element);

            if (element._originalElement && element._originalElement.src) {
                if (element._originalElement.src.startsWith('blob:')) {
                    URL.revokeObjectURL(element._originalElement.src);
                }
            }

            if (elementType === 'opona' && elementIndex !== null) {
                state.oponyImgs[elementIndex] = null;
                state.tireSizes[elementIndex] = 300;
            } else if (elementType === 'felga' && elementIndex !== null) {
                state.felgiImgs[elementIndex] = null;
                state.rimSizes[elementIndex] = 200;
            } else if (elementType === 'custom' && elementIndex !== null) {
                state.customImgs[elementIndex] = null;
                state.customSizes[elementIndex] = 200;
            } else if (elementType === 'marka') {
                state.markaImg = null;
                state.brandSize = 100;
            }

            element.dispose && element.dispose();
        });

        state.selectedElements = [];
        ElementManager.updateTireItemVisibility();
        ElementManager.updateRimItemVisibility();
        ElementManager.updateCustomImageVisibility();
        ElementManager.updateBrandVisibility();
        GridAlignment.clearAlignmentLines();
        state.canvas.renderAll();
    },

    moveSelectedElement(direction) {
        const activeObject = state.canvas.getActiveObject();
        if (!activeObject) return;

        const moveDistance = 1;
        let deltaX = 0;
        let deltaY = 0;

        switch (direction) {
            case 'ArrowUp':
                deltaY = -moveDistance;
                break;
            case 'ArrowDown':
                deltaY = moveDistance;
                break;
            case 'ArrowLeft':
                deltaX = -moveDistance;
                break;
            case 'ArrowRight':
                deltaX = moveDistance;
                break;
        }

        if (activeObject.type === 'activeSelection') {
            const objects = activeObject.getObjects();

            const groupBounds = activeObject.getBoundingRect();
            const canvasWidth = state.canvas.width;
            const canvasHeight = state.canvas.height;

            let constrainedDeltaX = deltaX;
            let constrainedDeltaY = deltaY;

            if (groupBounds.left + deltaX < 0) {
                constrainedDeltaX = -groupBounds.left;
            }
            if (groupBounds.top + deltaY < 0) {
                constrainedDeltaY = -groupBounds.top;
            }
            if (groupBounds.left + groupBounds.width + deltaX > canvasWidth) {
                constrainedDeltaX = canvasWidth - (groupBounds.left + groupBounds.width);
            }
            if (groupBounds.top + groupBounds.height + deltaY > canvasHeight) {
                constrainedDeltaY = canvasHeight - (groupBounds.top + groupBounds.height);
            }

            activeObject.set({
                left: activeObject.left + constrainedDeltaX,
                top: activeObject.top + constrainedDeltaY
            });

            if (state.snapToGrid) {
                objects.forEach(element => {
                    GridAlignment.snapToGridPosition(element);
                });
            }

            activeObject.setCoords();

            if (objects.length > 0) {
                GridAlignment.showAlignmentLines(objects[0]);
            }
        } else {
            activeObject.set({
                left: activeObject.left + deltaX,
                top: activeObject.top + deltaY
            });

            GridAlignment.constrainObjectToCanvas(activeObject);

            if (state.snapToGrid) {
                GridAlignment.snapToGridPosition(activeObject);
            }

            activeObject.setCoords();
            GridAlignment.showAlignmentLines(activeObject);
        }

        state.canvas.renderAll();
    }
};
