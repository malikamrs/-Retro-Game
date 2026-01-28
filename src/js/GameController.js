import themes from './themes';
import { generateTeam } from './generators';
import PositionedCharacter from './PositionedCharacter';
import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';
import GamePlay from './GamePlay';
import { formatCharacterInfo, canMove, canAttack } from './utils';
import GameState from './GameState';
import cursors from './cursors';

export default class GameController {
    constructor(gamePlay, stateService) {
        this.gamePlay = gamePlay;
        this.stateService = stateService;
        this.boardSize = 8;
        this.positionedCharacters = [];
        this.gameState = new GameState();
        this.selectedCell = null;
        this.themes = [themes.prairie, themes.desert, themes.arctic, themes.mountain];
        this.charClasses = {
            bowman: Bowman,
            swordsman: Swordsman,
            magician: Magician,
            vampire: Vampire,
            undead: Undead,
            daemon: Daemon,
        };
    }

    init() {
        this.gamePlay.addCellEnterListener(this.onCellEnter.bind(this));
        this.gamePlay.addCellLeaveListener(this.onCellLeave.bind(this));
        this.gamePlay.addCellClickListener(this.onCellClick.bind(this));
        this.gamePlay.addNewGameListener(this.onNewGame.bind(this));
        this.gamePlay.addSaveGameListener(this.onSaveGame.bind(this));
        this.gamePlay.addLoadGameListener(this.onLoadGame.bind(this));

        this.newGame();
    }

    newGame() {
        this.gameState = new GameState();
        this.gameState.maxScore = this.stateService.load()?.maxScore || 0;
        this.startLevel();
    }

    startLevel() {
        const theme = this.themes[(this.gameState.level - 1) % this.themes.length];
        this.gamePlay.drawUi(theme);

        if (this.gameState.level === 1) {
            this.positionedCharacters = [];
            const playerTeam = generateTeam([Bowman, Swordsman], 1, 2);
            const enemyTeam = generateTeam([Vampire, Undead, Daemon], 1, 2);
            this.placeTeam(playerTeam, 'player');
            this.placeTeam(enemyTeam, 'enemy');
        } else {
            this.positionedCharacters.forEach(p => {
                if ([Bowman, Swordsman, Magician].some(type => p.character instanceof type)) {
                    p.character.levelUp();
                }
            });

            const enemyCount = this.positionedCharacters.filter(p => [Bowman, Swordsman, Magician].some(type => p.character instanceof type)).length;
            const enemyLevel = this.gameState.level;
            const enemyTeam = generateTeam([Vampire, Undead, Daemon], enemyLevel, enemyCount);

            const playerPositions = this.getPlayerPositions();
            const usedPositions = new Set();

            const players = this.positionedCharacters.filter(p => [Bowman, Swordsman, Magician].some(type => p.character instanceof type));
            players.forEach(p => {
                p.position = this.getRandomPosition(playerPositions, usedPositions);
            });
            this.positionedCharacters = players;
            this.placeTeam(enemyTeam, 'enemy', usedPositions);
        }

        this.gamePlay.redrawPositions(this.positionedCharacters);
        this.gameState.turn = 'player';
    }

    placeTeam(team, type, usedPositions = new Set()) {
        const positions = type === 'player' ? this.getPlayerPositions() : this.getEnemyPositions();
        for (const character of team.characters) {
            const position = this.getRandomPosition(positions, usedPositions);
            this.positionedCharacters.push(new PositionedCharacter(character, position));
        }
    }

    getPlayerPositions() {
        const positions = [];
        for (let row = 0; row < this.boardSize; row++) {
            positions.push(row * this.boardSize); // столбец 0
            positions.push(row * this.boardSize + 1); // столбец 1
        }
        return positions;
    }

    getEnemyPositions() {
        const positions = [];
        for (let row = 0; row < this.boardSize; row++) {
            positions.push(row * this.boardSize + this.boardSize - 2); // столбец 6
            positions.push(row * this.boardSize + this.boardSize - 1); // столбец 7
        }
        return positions;
    }

    getRandomPosition(availablePositions, usedPositions) {
        const freePositions = availablePositions.filter(pos => !usedPositions.has(pos));
        const randomIndex = Math.floor(Math.random() * freePositions.length);
        const position = freePositions[randomIndex];
        usedPositions.add(position);
        return position;
    }

    onCellClick(index) {
        if (this.gameState.turn !== 'player') return;

        const positionedChar = this.positionedCharacters.find(p => p.position === index);

        if (this.selectedCell !== null) {
            const currentPositionedChar = this.positionedCharacters.find(p => p.position === this.selectedCell);

            if (positionedChar) {
                const isPlayer = [Bowman, Swordsman, Magician].some(type => positionedChar.character instanceof type);
                if (isPlayer) {
                    this.gamePlay.deselectCell(this.selectedCell);
                    this.selectedCell = index;
                    this.gamePlay.selectCell(index);
                } else if (canAttack(this.selectedCell, index, this.boardSize, currentPositionedChar.character.attackRange)) {
                    this.attack(currentPositionedChar, index);
                } else {
                    GamePlay.showError('Недопустимое действие!');
                }
            } else if (canMove(this.selectedCell, index, this.boardSize, currentPositionedChar.character.moveRange)) {
                currentPositionedChar.position = index;
                this.gamePlay.deselectCell(this.selectedCell);
                this.selectedCell = null;
                this.gamePlay.redrawPositions(this.positionedCharacters);
                this.switchTurn();
            } else {
                GamePlay.showError('Недопустимое действие!');
            }
        } else if (positionedChar) {
            const isPlayer = [Bowman, Swordsman, Magician].some(type => positionedChar.character instanceof type);
            if (isPlayer) {
                this.selectedCell = index;
                this.gamePlay.selectCell(index);
            } else {
                GamePlay.showError('Это не ваш персонаж!');
            }
        }
    }

    onCellEnter(index) {
        if (this.gameState.turn !== 'player') return;
        const positionedChar = this.positionedCharacters.find(p => p.position === index);
        if (positionedChar) {
            const message = formatCharacterInfo(positionedChar.character);
            this.gamePlay.showCellTooltip(message, index);
        }

        if (this.selectedCell !== null) {
            const currentPositionedChar = this.positionedCharacters.find(p => p.position === this.selectedCell);
            const { character } = currentPositionedChar;

            if (positionedChar) {
                const isPlayer = [Bowman, Swordsman, Magician].some(type => positionedChar.character instanceof type);
                if (isPlayer) {
                    this.gamePlay.setCursor(cursors.pointer);
                } else if (canAttack(this.selectedCell, index, this.boardSize, character.attackRange)) {
                    this.gamePlay.setCursor(cursors.crosshair);
                    this.gamePlay.selectCell(index, 'red');
                } else {
                    this.gamePlay.setCursor(cursors.notallowed);
                }
            } else if (canMove(this.selectedCell, index, this.boardSize, character.moveRange)) {
                this.gamePlay.setCursor(cursors.pointer);
                this.gamePlay.selectCell(index, 'green');
            } else {
                this.gamePlay.setCursor(cursors.notallowed);
            }
        } else if (positionedChar) {
            const isPlayer = [Bowman, Swordsman, Magician].some(type => positionedChar.character instanceof type);
            if (isPlayer) {
                this.gamePlay.setCursor(cursors.pointer);
            }
        }
    }

    onCellLeave(index) {
        this.gamePlay.hideCellTooltip(index);
        this.gamePlay.setCursor(cursors.auto);
        if (index !== this.selectedCell) {
            this.gamePlay.deselectCell(index);
        }
    }

    async attack(attacker, targetPosition) {
        const target = this.positionedCharacters.find(p => p.position === targetPosition);
        if (!target) return;

        const damage = Math.max(attacker.character.attack - target.character.defence, attacker.character.attack * 0.1);

        this.gameState.turn = 'none';

        await this.gamePlay.showDamage(targetPosition, damage.toFixed(1));

        target.character.health -= damage;
        if (target.character.health <= 0) {
            this.positionedCharacters = this.positionedCharacters.filter(p => p.position !== targetPosition);
        }
        this.gamePlay.deselectCell(this.selectedCell);
        this.selectedCell = null;
        this.gamePlay.redrawPositions(this.positionedCharacters);

        const enemyLeft = this.positionedCharacters.filter(p => [Vampire, Undead, Daemon].some(type => p.character instanceof type)).length;
        if (enemyLeft === 0) {
            this.gameState.score += this.positionedCharacters.reduce((sum, p) => sum + p.character.health, 0);
            this.gameState.level += 1;
            this.startLevel();
            return;
        }

        this.switchTurn();
    }

    gameOver(message) {
        GamePlay.showMessage(message);
        this.gameState.turn = 'gameover';
        if (this.gameState.score > this.gameState.maxScore) {
            this.gameState.maxScore = this.gameState.score;
        }
        this.stateService.save({ maxScore: this.gameState.maxScore });
        this.gamePlay.deselectCell(this.selectedCell);
        this.selectedCell = null;
    }

    switchTurn() {
        if (this.gameState.turn === 'player') {
            this.gameState.turn = 'computer';
            this.computerTurn();
        } else {
            this.gameState.turn = 'player';
        }
    }

    async computerTurn() {
        if (this.gameState.turn !== 'computer') return;

        const enemies = this.positionedCharacters.filter(p => [Vampire, Undead, Daemon].some(type => p.character instanceof type));
        const players = this.positionedCharacters.filter(p => [Bowman, Swordsman, Magician].some(type => p.character instanceof type));

        if (players.length === 0) {
            this.gameOver('Game Over!');
            return;
        }

        let bestAttack = null;
        for (const enemy of enemies) {
            for (const player of players) {
                if (canAttack(enemy.position, player.position, this.boardSize, enemy.character.attackRange)) {
                    if (!bestAttack || player.character.health < bestAttack.target.character.health) {
                        bestAttack = { attacker: enemy, target: player };
                    }
                }
            }
        }

        if (bestAttack) {
            // Атака
            const { attacker, target } = bestAttack;
            const damage = Math.max(attacker.character.attack - target.character.defence, attacker.character.attack * 0.1);
            await this.gamePlay.showDamage(target.position, damage.toFixed(1));
            target.character.health -= damage;
            if (target.character.health <= 0) {
                this.positionedCharacters = this.positionedCharacters.filter(p => p.position !== target.position);
            }
            this.gamePlay.redrawPositions(this.positionedCharacters);

            if (this.positionedCharacters.filter(p => [Bowman, Swordsman, Magician].some(type => p.character instanceof type)).length === 0) {
                this.gameOver('Game Over!');
                return;
            }
        } else {
            // Перемещение к ближайшему игроку
            const enemyToMove = enemies[Math.floor(Math.random() * enemies.length)];
            const nearestPlayer = players.reduce((prev, curr) => {
                const distPrev = this.getDistance(enemyToMove.position, prev.position);
                const distCurr = this.getDistance(enemyToMove.position, curr.position);
                return distCurr < distPrev ? curr : prev;
            });

            const moveRange = enemyToMove.character.moveRange;
            const possibleMoves = [];
            for (let i = 0; i < this.boardSize ** 2; i++) {
                if (!this.positionedCharacters.find(p => p.position === i) && canMove(enemyToMove.position, i, this.boardSize, moveRange)) {
                    possibleMoves.push(i);
                }
            }

            if (possibleMoves.length > 0) {
                const bestMove = possibleMoves.reduce((prev, curr) => {
                    const distPrev = this.getDistance(prev, nearestPlayer.position);
                    const distCurr = this.getDistance(curr, nearestPlayer.position);
                    return distCurr < distPrev ? curr : prev;
                });
                enemyToMove.position = bestMove;
                this.gamePlay.redrawPositions(this.positionedCharacters);
            }
        }

        this.switchTurn();
    }

    getDistance(pos1, pos2) {
        const x1 = pos1 % this.boardSize;
        const y1 = Math.floor(pos1 / this.boardSize);
        const x2 = pos2 % this.boardSize;
        const y2 = Math.floor(pos2 / this.boardSize);
        return Math.sqrt((x1 - x2) ** 2 + (y1 - y2) ** 2);
    }

    onNewGame() {
        this.newGame();
    }

    onSaveGame() {
        this.gameState.positionedCharacters = this.positionedCharacters;
        this.stateService.save(this.gameState);
    }

    onLoadGame() {
        try {
            const state = this.stateService.load();
            if (state) {
                this.gameState = GameState.from(state);
                this.gamePlay.drawUi(this.themes[(this.gameState.level - 1) % this.themes.length]);

                this.positionedCharacters = this.gameState.positionedCharacters.map(p => {
                    const CharClass = this.charClasses[p.character.type];
                    const char = new CharClass(p.character.level);
                    Object.assign(char, p.character);
                    return new PositionedCharacter(char, p.position);
                });

                this.gamePlay.redrawPositions(this.positionedCharacters);
            }
        } catch {
            GamePlay.showError('Не удалось загрузить игру!');
        }
    }
}