import { characterGenerator, generateTeam } from '../generators';
import Bowman from '../characters/Bowman';
import Swordsman from '../characters/Swordsman';
import Magician from '../characters/Magician';

describe('characterGenerator', () => {
    const allowedTypes = [Bowman, Swordsman, Magician];

    test('генерирует персонажей из allowedTypes', () => {
        const generator = characterGenerator(allowedTypes, 2);

        for (let i = 0; i < 10; i++) {
            const character = generator.next().value;
            const isAllowedType = allowedTypes.some(
                Type => character instanceof Type
            );
            expect(isAllowedType).toBe(true);
        }
    });

    test('генерирует персонажей бесконечно', () => {
        const generator = characterGenerator(allowedTypes, 2);

        // Проверяем, что можем получить много персонажей
        for (let i = 0; i < 100; i++) {
            const result = generator.next();
            expect(result.done).toBe(false);
            expect(result.value).toBeDefined();
        }
    });

    test('генерирует персонажей с уровнем от 1 до maxLevel', () => {
        const maxLevel = 4;
        const generator = characterGenerator(allowedTypes, maxLevel);

        for (let i = 0; i < 50; i++) {
            const character = generator.next().value;
            expect(character.level).toBeGreaterThanOrEqual(1);
            expect(character.level).toBeLessThanOrEqual(maxLevel);
        }
    });
});

describe('generateTeam', () => {
    const allowedTypes = [Bowman, Swordsman, Magician];

    test('создаёт команду с правильным количеством персонажей', () => {
        const characterCount = 5;
        const team = generateTeam(allowedTypes, 2, characterCount);

        expect(team.characters.length).toBe(characterCount);
    });

    test('персонажи в команде имеют уровни от 1 до maxLevel', () => {
        const maxLevel = 3;
        const team = generateTeam(allowedTypes, maxLevel, 10);

        for (const character of team.characters) {
            expect(character.level).toBeGreaterThanOrEqual(1);
            expect(character.level).toBeLessThanOrEqual(maxLevel);
        }
    });

    test('персонажи в команде принадлежат allowedTypes', () => {
        const team = generateTeam(allowedTypes, 2, 10);

        for (const character of team.characters) {
            const isAllowedType = allowedTypes.some(
                Type => character instanceof Type
            );
            expect(isAllowedType).toBe(true);
        }
    });

    test('возвращает экземпляр Team', () => {
        const team = generateTeam(allowedTypes, 2, 3);

        expect(team).toBeDefined();
        expect(team.characters).toBeDefined();
        expect(Array.isArray(team.characters)).toBe(true);
    });
});
