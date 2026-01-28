import Character from '../Character';

export default class Daemon extends Character {
    constructor(level) {
        super(level, 'daemon', 10, 10);
        this.moveRange = 1;
        this.attackRange = 4;
    }
}