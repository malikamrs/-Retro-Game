import { calcTileType, canMove, canAttack } from '../utils';

describe('calcTileType', () => {
    // Тесты для поля 8x8
    describe('boardSize = 8', () => {
        const boardSize = 8;

        // Угловые ячейки
        test('возвращает "top-left" для верхнего левого угла (index = 0)', () => {
            expect(calcTileType(0, boardSize)).toBe('top-left');
        });

        test('возвращает "top-right" для верхнего правого угла (index = 7)', () => {
            expect(calcTileType(7, boardSize)).toBe('top-right');
        });

        test('возвращает "bottom-left" для нижнего левого угла (index = 56)', () => {
            expect(calcTileType(56, boardSize)).toBe('bottom-left');
        });

        test('возвращает "bottom-right" для нижнего правого угла (index = 63)', () => {
            expect(calcTileType(63, boardSize)).toBe('bottom-right');
        });

        // Граничные ячейки (не углы)
        test('возвращает "top" для верхней границы (index = 1)', () => {
            expect(calcTileType(1, boardSize)).toBe('top');
        });

        test('возвращает "top" для верхней границы (index = 5)', () => {
            expect(calcTileType(5, boardSize)).toBe('top');
        });

        test('возвращает "bottom" для нижней границы (index = 58)', () => {
            expect(calcTileType(58, boardSize)).toBe('bottom');
        });

        test('возвращает "bottom" для нижней границы (index = 62)', () => {
            expect(calcTileType(62, boardSize)).toBe('bottom');
        });

        test('возвращает "left" для левой границы (index = 8)', () => {
            expect(calcTileType(8, boardSize)).toBe('left');
        });

        test('возвращает "left" для левой границы (index = 48)', () => {
            expect(calcTileType(48, boardSize)).toBe('left');
        });

        test('возвращает "right" для правой границы (index = 15)', () => {
            expect(calcTileType(15, boardSize)).toBe('right');
        });

        test('возвращает "right" для правой границы (index = 55)', () => {
            expect(calcTileType(55, boardSize)).toBe('right');
        });

        // Центральные ячейки
        test('возвращает "center" для центральной ячейки (index = 9)', () => {
            expect(calcTileType(9, boardSize)).toBe('center');
        });

        test('возвращает "center" для центральной ячейки (index = 27)', () => {
            expect(calcTileType(27, boardSize)).toBe('center');
        });

        test('возвращает "center" для центральной ячейки (index = 36)', () => {
            expect(calcTileType(36, boardSize)).toBe('center');
        });
    });

    // Тесты для поля другого размера (4x4)
    describe('boardSize = 4', () => {
        const boardSize = 4;

        test('возвращает "top-left" для верхнего левого угла (index = 0)', () => {
            expect(calcTileType(0, boardSize)).toBe('top-left');
        });

        test('возвращает "top-right" для верхнего правого угла (index = 3)', () => {
            expect(calcTileType(3, boardSize)).toBe('top-right');
        });

        test('возвращает "bottom-left" для нижнего левого угла (index = 12)', () => {
            expect(calcTileType(12, boardSize)).toBe('bottom-left');
        });

        test('возвращает "bottom-right" для нижнего правого угла (index = 15)', () => {
            expect(calcTileType(15, boardSize)).toBe('bottom-right');
        });

        test('возвращает "top" для верхней границы (index = 1)', () => {
            expect(calcTileType(1, boardSize)).toBe('top');
        });

        test('возвращает "bottom" для нижней границы (index = 14)', () => {
            expect(calcTileType(14, boardSize)).toBe('bottom');
        });

        test('возвращает "left" для левой границы (index = 4)', () => {
            expect(calcTileType(4, boardSize)).toBe('left');
        });

        test('возвращает "right" для правой границы (index = 7)', () => {
            expect(calcTileType(7, boardSize)).toBe('right');
        });

        test('возвращает "center" для центральной ячейки (index = 5)', () => {
            expect(calcTileType(5, boardSize)).toBe('center');
        });

        test('возвращает "center" для центральной ячейки (index = 10)', () => {
            expect(calcTileType(10, boardSize)).toBe('center');
        });
    });
});

describe('canMove', () => {
    const boardSize = 8;
    test('should allow valid horizontal move', () => {
        expect(canMove(0, 4, boardSize, 4)).toBe(true);
    });
    test('should allow valid vertical move', () => {
        expect(canMove(0, 32, boardSize, 4)).toBe(true);
    });
    test('should allow valid diagonal move', () => {
        expect(canMove(0, 9, boardSize, 2)).toBe(true);
    });
    test('should not allow move beyond range', () => {
        expect(canMove(0, 5, boardSize, 4)).toBe(false);
    });
    test('should not allow invalid knight-like move', () => {
        expect(canMove(0, 10, boardSize, 4)).toBe(false);
    });
});

describe('canAttack', () => {
    const boardSize = 8;
    test('should allow valid attack within range (range 1)', () => {
        expect(canAttack(0, 1, boardSize, 1)).toBe(true);
        expect(canAttack(0, 8, boardSize, 1)).toBe(true);
        expect(canAttack(0, 9, boardSize, 1)).toBe(true);
    });
    test('should allow valid attack within range (range 2)', () => {
        expect(canAttack(0, 2, boardSize, 2)).toBe(true);
        expect(canAttack(0, 18, boardSize, 2)).toBe(true);
    });
    test('should not allow attack beyond range', () => {
        expect(canAttack(0, 3, boardSize, 2)).toBe(false);
    });
});