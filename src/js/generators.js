import Team from './Team';

/**
 * Формирует экземпляр персонажа из массива allowedTypes со
 * случайным уровнем от 1 до maxLevel
 *
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @returns генератор, который при каждом вызове
 * возвращает новый экземпляр класса персонажа
 *
 */
export function* characterGenerator(allowedTypes, maxLevel) {
    while (true) {
        const randomTypeIndex = Math.floor(Math.random() * allowedTypes.length);
        const randomLevel = Math.floor(Math.random() * maxLevel) + 1;
        const CharacterClass = allowedTypes[randomTypeIndex];
        yield new CharacterClass(randomLevel);
    }
}

/**
 * Формирует массив персонажей на основе characterGenerator
 * @param allowedTypes массив классов
 * @param maxLevel максимальный возможный уровень персонажа
 * @param characterCount количество персонажей, которое нужно сформировать
 * @returns экземпляр Team, хранящий экземпляры персонажей. Количество персонажей в команде - characterCount
 * */
export function generateTeam(allowedTypes, maxLevel, characterCount) {
    const generator = characterGenerator(allowedTypes, maxLevel);
    const characters = [];

    for (let i = 0; i < characterCount; i++) {
        characters.push(generator.next().value);
    }

    return new Team(characters);
}

export function getPlayerPositions(boardSize) {
    const positions = [];
    for (let row = 0; row < boardSize; row++) {
        positions.push(row * boardSize);
        positions.push(row * boardSize + 1);
    }
    return positions;
}

export function getEnemyPositions(boardSize) {
    const positions = [];
    for (let row = 0; row < boardSize; row++) {
        positions.push(row * boardSize + boardSize - 2);
        positions.push(row * boardSize + boardSize - 1);
    }
    return positions;
}

export function getRandomPosition(availablePositions, usedPositions) {
    const freePositions = availablePositions.filter(pos => !usedPositions.has(pos));
    const randomIndex = Math.floor(Math.random() * freePositions.length);
    const position = freePositions[randomIndex];
    usedPositions.add(position);
    return position;
}
