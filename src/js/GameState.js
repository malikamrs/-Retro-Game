import { canAttack, canMove, getDistance } from './utils';
import Bowman from './characters/Bowman';
import Swordsman from './characters/Swordsman';
import Magician from './characters/Magician';
import Vampire from './characters/Vampire';
import Undead from './characters/Undead';
import Daemon from './characters/Daemon';

export default class GameState {
    constructor() {
        this.turn = 'player';
        this.selectedCell = null;
        this.level = 1;
        this.score = 0;
        this.maxScore = 0;
        this.positionedCharacters = [];
    }

    static from(object) {
        if (typeof object === 'object' && object !== null) {
            const state = new GameState();
            Object.assign(state, object);
            return state;
        }
        return null;
    }
}

export class AI {
    constructor(boardSize) {
        this.boardSize = boardSize;
    }

    isPlayer(positionedChar) {
        return [Bowman, Swordsman, Magician].some(type => positionedChar.character instanceof type);
    }

    isEnemy(positionedChar) {
        return [Vampire, Undead, Daemon].some(type => positionedChar.character instanceof type);
    }

    getBestAction(positionedCharacters) {
        const enemies = positionedCharacters.filter(p => this.isEnemy(p));
        const players = positionedCharacters.filter(p => this.isPlayer(p));

        if (players.length === 0) return null;

        let bestAttack = null;
        for (const enemy of enemies) {
            for (const player of players) {
                if (canAttack(enemy.position, player.position, this.boardSize, enemy.character.attackRange)) {
                    if (!bestAttack || player.character.health < bestAttack.target.character.health) {
                        bestAttack = { type: 'attack', attacker: enemy, target: player };
                    }
                }
            }
        }

        if (bestAttack) return bestAttack;

        const enemyToMove = enemies[Math.floor(Math.random() * enemies.length)];
        const nearestPlayer = players.reduce((prev, curr) => {
            const distPrev = getDistance(enemyToMove.position, prev.position, this.boardSize);
            const distCurr = getDistance(enemyToMove.position, curr.position, this.boardSize);
            return distCurr < distPrev ? curr : prev;
        });

        const moveRange = enemyToMove.character.moveRange;
        const possibleMoves = [];
        for (let i = 0; i < this.boardSize ** 2; i++) {
            if (!positionedCharacters.find(p => p.position === i) && canMove(enemyToMove.position, i, this.boardSize, moveRange)) {
                possibleMoves.push(i);
            }
        }

        if (possibleMoves.length > 0) {
            const bestMove = possibleMoves.reduce((prev, curr) => {
                const distPrev = getDistance(prev, nearestPlayer.position, this.boardSize);
                const distCurr = getDistance(curr, nearestPlayer.position, this.boardSize);
                return distCurr < distPrev ? curr : prev;
            });
            return { type: 'move', character: enemyToMove, to: bestMove };
        }

        return null;
    }
}
