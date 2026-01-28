import Character from '../Character';

export default class Vampire extends Character {
    constructor(level) {
        super(level, 'vampire', 25, 25);
        this.moveRange = 2;
        this.attackRange = 2;
    }
}