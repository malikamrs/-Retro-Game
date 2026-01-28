import { formatCharacterInfo } from '../utils';

describe('formatCharacterInfo', () => {
    test('should format character information correctly', () => {
        const character = {
            level: 1,
            attack: 10,
            defence: 40,
            health: 50
        };
        const expected = '\u{1F396}1 \u{2694}10 \u{1F6E1}40 \u{2764}50';
        expect(formatCharacterInfo(character)).toBe(expected);
    });

    test('should handle different character stats', () => {
        const character = {
            level: 2,
            attack: 25,
            defence: 25,
            health: 100
        };
        const expected = '\u{1F396}2 \u{2694}25 \u{1F6E1}25 \u{2764}100';
        expect(formatCharacterInfo(character)).toBe(expected);
    });
});
