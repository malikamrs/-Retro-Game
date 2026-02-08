import { canAttack, canMove, getDistance } from './utils';

export default class AI {
    constructor(boardSize) {
        this.boardSize = boardSize;
    }

    getBestAction(positionedCharacters, ownTeam, opponentTeam) {
        const enemies = positionedCharacters.filter(p => ownTeam.has(p.character));
        const players = positionedCharacters.filter(p => opponentTeam.has(p.character));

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
