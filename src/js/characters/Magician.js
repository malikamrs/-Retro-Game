import Character from '../Character';

export default class Magician extends Character {
    constructor(level) {
        super(level, 'magician', 10, 40);
        this.moveRange = 1;
        this.attackRange = 4;
    }
}