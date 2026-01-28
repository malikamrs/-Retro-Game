import Character from '../Character';

export default class Bowman extends Character {
    constructor(level) {
        super(level, 'bowman', 25, 25);
        this.moveRange = 2;
        this.attackRange = 2;
    }
}