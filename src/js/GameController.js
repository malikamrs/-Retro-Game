import themes from './themes';
import { generateTeam, getPlayerPositions, getEnemyPositions, getRandomPosition } from './generators';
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
import AI from './AI';
import Team from './Team';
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
        this.ai = new AI(this.boardSize);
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
            this.gameState.userTeam = playerTeam;
            this.gameState.botTeam = enemyTeam;
            this.placeTeam(playerTeam, 'player');
            this.placeTeam(enemyTeam, 'enemy');
        } else {
            const survivors = this.positionedCharacters.filter(p => this.gameState.userTeam.has(p.character));
            this.gameState.userTeam = new Team(survivors.map(p => p.character));
            this.gameState.userTeam.levelUp();

            const enemyCount = this.gameState.userTeam.characters.length;
            const enemyLevel = this.gameState.level;
            const enemyTeam = generateTeam([Vampire, Undead, Daemon], enemyLevel, enemyCount);
            this.gameState.botTeam = enemyTeam;

            const playerPositions = getPlayerPositions(this.boardSize);
            const usedPositions = new Set();

            const players = this.positionedCharacters.filter(p => this.gameState.userTeam.has(p.character));
            players.forEach(p => {
                p.position = getRandomPosition(playerPositions, usedPositions);
            });
            this.positionedCharacters = players;
            this.placeTeam(enemyTeam, 'enemy', usedPositions);
        }

        this.gamePlay.redrawPositions(this.positionedCharacters);
        this.gameState.turn = 'player';
    }

    placeTeam(team, type, usedPositions = new Set()) {
        const positions = type === 'player' ? getPlayerPositions(this.boardSize) : getEnemyPositions(this.boardSize);
        for (const character of team.characters) {
            const position = getRandomPosition(positions, usedPositions);
            this.positionedCharacters.push(new PositionedCharacter(character, position));
        }
    }

    onCellClick(index) {
        if (this.gameState.turn !== 'player') return;

        const positionedChar = this.positionedCharacters.find(p => p.position === index);

        if (this.selectedCell !== null) {
            const currentPositionedChar = this.positionedCharacters.find(p => p.position === this.selectedCell);

            if (positionedChar) {
                const isPlayer = this.gameState.userTeam.has(positionedChar.character);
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
            const isPlayer = this.gameState.userTeam.has(positionedChar.character);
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
                const isPlayer = this.gameState.userTeam.has(positionedChar.character);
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
            const isPlayer = this.gameState.userTeam.has(positionedChar.character);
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
        if (this.selectedCell !== null) {
            this.gamePlay.deselectCell(this.selectedCell);
            this.selectedCell = null;
        }
        this.gamePlay.redrawPositions(this.positionedCharacters);

        const playersLeft = this.gameState.userTeam.characters.filter(c => c.health > 0).length;
        if (playersLeft === 0) {
            this.gameOver('Game Over!');
            return;
        }

        const enemyLeft = this.gameState.botTeam.characters.filter(c => c.health > 0).length;
        if (enemyLeft === 0) {
            this.gameState.score += this.gameState.userTeam.characters.reduce((sum, c) => sum + c.health, 0);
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
        if (this.selectedCell !== null) {
            this.gamePlay.deselectCell(this.selectedCell);
            this.selectedCell = null;
        }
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

        const action = this.ai.getBestAction(this.positionedCharacters, this.gameState.botTeam, this.gameState.userTeam);

        if (!action) {
            this.switchTurn();
            return;
        }

        if (action.type === 'attack') {
            await this.attack(action.attacker, action.target.position);
        } else if (action.type === 'move') {
            action.character.position = action.to;
            this.gamePlay.redrawPositions(this.positionedCharacters);
            this.switchTurn();
        }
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

                const playerClasses = [Bowman, Swordsman, Magician];
                const userChars = [];
                const botChars = [];

                this.positionedCharacters.forEach(p => {
                    if (playerClasses.some(c => p.character instanceof c)) {
                        userChars.push(p.character);
                    } else {
                        botChars.push(p.character);
                    }
                });

                this.gameState.userTeam = new Team(userChars);
                this.gameState.botTeam = new Team(botChars);

                this.gamePlay.redrawPositions(this.positionedCharacters);
            }
        } catch {
            GamePlay.showError('Не удалось загрузить игру!');
        }
    }
}